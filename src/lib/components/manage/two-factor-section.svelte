<script lang="ts">
	import { Accordion } from 'bits-ui'
	import KeyRoundIcon from '@lucide/svelte/icons/key-round'
	import ListChecksIcon from '@lucide/svelte/icons/list-checks'
	import MailIcon from '@lucide/svelte/icons/mail'
	import ShieldCheckIcon from '@lucide/svelte/icons/shield-check'
	import SmartphoneIcon from '@lucide/svelte/icons/smartphone'
	import { type Snippet, onMount } from 'svelte'
	import { AsyncAction } from '$lib/async-action.svelte'
	import DialogShell from '$lib/components/dialogs/dialog-shell.svelte'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import CopyButton from '$lib/components/forms/copy-button.svelte'
	import FormShell, { actionRow } from '$lib/components/forms/form-shell.svelte'
	import TextField from '$lib/components/forms/fields/text-field.svelte'
	import { Button } from '$lib/components/ui/button'
	import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '$lib/components/ui/item'
	import { Progress } from '$lib/components/ui/progress'
	import { Skeleton } from '$lib/components/ui/skeleton'
	import CodeSnippet from '$lib/components/utils/code-snippet.svelte'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { hydration } from '$lib/hydration'
	import { formatDate, getLocale, t } from '$lib/i18n.svelte'
	import {
		type ChangeInput,
		TwoFactorClient,
		TwoFactorError,
		type TwoFactorMethod,
		type TwoFactorState,
	} from '$lib/kakuna-two-factor'
	import { getNotifications } from '$lib/notifications.svelte'
	import ConfirmFields from './two-factor-confirm-fields.svelte'
	import SettingsAccordionRow from './settings-accordion-row.svelte'
	import TwoFactorLine from './two-factor-line.svelte'

	// The manage page's 2FA row. It opens in place to one line per kind of second factor: the reference's emailed
	// codes, and kakuna's authenticator apps, YubiKeys and backup codes through the garden.kakuna.account.* methods.
	// The email line's action is the reference's enable or disable dialog, passed in by the page. Every other action
	// opens one dialog at its step. Each change asks for the password and, once there is a second factor, a current code.
	let { emailAction }: { emailAction?: Snippet } = $props()

	const session = getAuthenticatedSession()
	const { notify, notifyError } = getNotifications()
	const account = $derived(session.account)

	const client = new TwoFactorClient(
		session.account.did,
		(): Record<string, string> => {
			const token = (session.session as { ephemeralToken?: string }).ephemeralToken
			return token ? { Authorization: `Bearer ${token}` } : {}
		},
	)

	// A server that lists its sign-in factors hides the kinds it does not offer.
	const factors = hydration.__kakunaFeatures?.factors
	const offersTotp = !factors || factors.includes('totp')
	const offersYubikey = !factors || factors.includes('yubikey')

	let tf = $state<TwoFactorState>()
	let unavailable = $state(false)
	const load = new AsyncAction(async (signal) => {
		tf = await client.get(signal)
	})

	onMount(() => {
		load.run().then(() => {
			if (load.error) unavailable = true
		})
	})

	const showsKakuna = $derived(!unavailable && (offersTotp || offersYubikey))
	const apps = $derived(tf?.methods.filter((m) => m.kind !== 'yubikey') ?? [])
	const keys = $derived(tf?.methods.filter((m) => m.kind === 'yubikey') ?? [])

	type Step =
		| { name: 'totp' }
		| { name: 'yubikey' }
		| { name: 'remove'; method: TwoFactorMethod }
		| { name: 'backup-new' }
		| { name: 'backup'; codes: string[] }

	let step = $state<Step>()
	// The last step stays drawn while the dialog closes.
	let shown = $state<Step>()
	$effect(() => {
		if (step) shown = step
	})
	let submitting = $state(false)
	const close = () => (step = undefined)

	const totpSetup = new AsyncAction(async (signal) => {
		setup = await client.startTotp(signal)
	})
	let setup = $state<{ secret: string; uri: string; qrCode: string }>()

	const shortDate = (iso: string) => formatDate(iso, { year: 'numeric', month: 'short', day: 'numeric' })

	const count = (list: TwoFactorMethod[]) =>
		list.length === 0
			? t('None added')
			: list.length === 1
				? list[0].name
				: t('{count, plural, one {# added} other {# added}}', { count: list.length })

	const emailValue = $derived.by(() => {
		if (!account.email) return t('Needs an email address')
		if (!account.emailVerified) return t('Verify email to turn on')
		if (!account.emailAuthFactor) return t('Off')
		return tf?.methods.length ? t('On, not asked while an app or key is added') : t('On')
	})

	const summary = $derived.by(() => {
		const parts: string[] = []
		if (account.emailAuthFactor) parts.push(t('Email codes'))
		if (apps.length) parts.push(t('{count, plural, one {Authenticator app} other {# authenticator apps}}', { count: apps.length }))
		if (keys.length) parts.push(t('{count, plural, one {YubiKey} other {# YubiKeys}}', { count: keys.length }))
		// The unit list joins with commas and no "and", in English "Email codes, 2 authenticator apps, YubiKey".
		return parts.length ? new Intl.ListFormat(getLocale(), { type: 'unit', style: 'short' }).format(parts) : t('Off')
	})

	const backupValue = $derived(
		!tf
			? ''
			: t('{count, plural, =0 {None left} one {# code left} other {# codes left}}', { count: tf.backupCodesRemaining }),
	)

	const change = (values: Record<string, FormDataEntryValue>): ChangeInput => ({
		password: String(values.password ?? ''),
		currentCode: values.currentCode ? String(values.currentCode) : undefined,
	})

	async function requestEmail() {
		try {
			await client.requestEmail()
			notify({ title: t('Code sent'), description: t('Check your inbox for the code.') })
		} catch (err) {
			notifyError(err, { title: t('Failed to send code'), description: t('Please try again in a moment.') })
			throw err
		}
	}

	/** After an added method: show the first backup codes when there are any, or close. */
	async function added(title: string, result: { backupCodes?: string[] }) {
		notify({ title, description: t('Signing in now needs a code from it in place of an emailed code.') })
		await load.run()
		step = result.backupCodes?.length ? { name: 'backup', codes: result.backupCodes } : undefined
	}

	// Adding an app or key takes three pages: set it up, confirm it is you, then the code it gives. The code comes last
	// so an authenticator code is fresh when it is sent. A refused password or current code goes back to page 2.
	const PAGES = 3
	let page = $state(1)
	let saved = $state({ name: '', aesKey: '', password: '', currentCode: '' })
	let confirmError = $state<unknown>()
	const CONFIRM_ERRORS = ['InvalidPassword', 'CodeRequired', 'InvalidCode', 'ExpiredCode']

	function startAdding(next: Step) {
		page = 1
		saved = { name: '', aesKey: '', password: '', currentCode: '' }
		confirmError = undefined
		step = next
	}

	function startTotp() {
		setup = undefined
		startAdding({ name: 'totp' })
		void totpSetup.run()
	}

	/** Sends the add call. A refused password or current code returns to the page that asked for it. */
	async function submitAdd(call: () => Promise<{ backupCodes?: string[] }>, title: string) {
		try {
			await added(title, await call())
		} catch (err) {
			if (err instanceof TwoFactorError && CONFIRM_ERRORS.includes(err.error)) {
				confirmError = err
				page = 2
				return
			}
			throw err
		}
	}

	const confirm = $derived({ password: saved.password, currentCode: saved.currentCode || undefined })
</script>

{#snippet methodList(methods: TwoFactorMethod[])}
	<div role="list" class="bg-background flex w-full flex-col rounded-lg border">
		{#each methods as method (method.methodId)}
			<Item size="xs" role="listitem" class="border-border rounded-none border-0 not-first:border-t">
				<ItemMedia>
					{#if method.kind === 'yubikey'}
						<KeyRoundIcon aria-hidden="true" class="text-muted-foreground size-4" />
					{:else}
						<SmartphoneIcon aria-hidden="true" class="text-muted-foreground size-4" />
					{/if}
				</ItemMedia>
				<ItemContent class="min-w-0">
					<ItemTitle class="w-full"><span class="block min-w-0 truncate">{method.name}</span></ItemTitle>
					<ItemDescription class="text-xs">
						{#if method.lastUsedAt}
							{t('Added {added}, last used {lastUsed}', { added: shortDate(method.createdAt), lastUsed: shortDate(method.lastUsedAt) })}
						{:else}
							{t('Added {added}', { added: shortDate(method.createdAt) })}
						{/if}
					</ItemDescription>
				</ItemContent>
				<ItemActions>
					<Button
						variant="ghost"
						size="xs"
						class="text-destructive hover:bg-destructive/10 hover:text-destructive"
						onclick={() => (step = { name: 'remove', method })}
					>
						{t('Remove')}
					</Button>
				</ItemActions>
			</Item>
		{/each}
	</div>
{/snippet}

<Accordion.Root type="single">
	<SettingsAccordionRow id="two-factor" icon={ShieldCheckIcon} title={t('Two-factor authentication (2FA)')}>
		{#snippet value()}
			{#if showsKakuna && !tf}<Skeleton class="h-4 w-32" />{:else}{summary}{/if}
		{/snippet}
		<div class="flex flex-col divide-y">
			<TwoFactorLine icon={MailIcon} title={t('Email codes')} value={emailValue} action={emailAction} />
			{#if showsKakuna}
				{#if !tf}
					<div class="flex flex-col gap-2 py-2.5">
						{#if load.error}<ErrorNotice error={load.error} />{:else}<Skeleton class="h-9 w-full" /><Skeleton class="h-9 w-full" />{/if}
					</div>
				{:else}
					{#if offersTotp || apps.length}
						<TwoFactorLine icon={SmartphoneIcon} title={t('Authenticator apps')} value={count(apps)}>
							{#snippet action()}
								{#if offersTotp}<Button variant="secondary" size="xs" onclick={startTotp}>{t('Add')}</Button>{/if}
							{/snippet}
							{#if apps.length}{@render methodList(apps)}{/if}
						</TwoFactorLine>
					{/if}
					{#if offersYubikey || keys.length}
						<TwoFactorLine icon={KeyRoundIcon} title={t('YubiKeys')} value={count(keys)}>
							{#snippet action()}
								{#if offersYubikey}
									<Button variant="secondary" size="xs" onclick={() => (step = { name: 'yubikey' })}>{t('Add')}</Button>
								{/if}
							{/snippet}
							{#if keys.length}{@render methodList(keys)}{/if}
						</TwoFactorLine>
					{/if}
					{#if tf.methods.length}
						<TwoFactorLine icon={ListChecksIcon} title={t('Backup codes')} value={backupValue}>
							{#snippet action()}
								<Button variant="secondary" size="xs" onclick={() => (step = { name: 'backup-new' })}>{t('Create new codes')}</Button>
							{/snippet}
						</TwoFactorLine>
					{/if}
				{/if}
			{/if}
		</div>
	</SettingsAccordionRow>
</Accordion.Root>

{#if showsKakuna && tf}
	{@const current = tf}
	<DialogShell
		bind:open={() => step !== undefined, (next) => {
			if (!next) close()
		}}
		dismissable={!submitting}
		title={shown?.name === 'totp'
			? t('Add an authenticator app')
			: shown?.name === 'yubikey'
				? t('Add a YubiKey')
				: shown?.name === 'remove'
					? t('Remove {name}', { name: shown.method.name })
					: shown?.name === 'backup-new'
						? t('Create new backup codes')
						: t('Your backup codes')}
		description={shown?.name === 'totp'
			? page === 1
				? t('Scan the QR code with your authenticator app, or enter the secret key in it.')
				: page === 2
					? t('Name the app and confirm the change.')
					: t('Enter the code the app shows now.')
			: shown?.name === 'yubikey'
				? page === 1
					? t('Name the YubiKey and give the secret key of its slot when it has one.')
					: page === 2
						? t('Confirm the change.')
						: t('Select the code field and touch your YubiKey. It types a code into the field.')
				: shown?.name === 'remove'
					? t('Signing in no longer accepts its codes. Removing your last app or key also removes the backup codes.')
					: shown?.name === 'backup-new'
						? t('New backup codes replace the current ones, which stop working.')
						: t('Each code signs in once, in place of your 2FA code. They are shown only now.')}
	>
		{#if shown?.name === 'totp' || shown?.name === 'yubikey'}
			{@const totp = shown.name === 'totp'}
			<div class="flex flex-col gap-2">
				<p class="text-muted-foreground text-sm">{t('Step {page} of {pages}', { page, pages: PAGES })}</p>
				<Progress value={(page / PAGES) * 100} class="h-1" />
			</div>
			{#if page === 1 && totp}
				{#if !setup}
					{#if totpSetup.error}
						<ErrorNotice error={totpSetup.error} />
					{:else}
						<Skeleton class="mx-auto size-48 rounded-lg" />
					{/if}
				{:else}
					<div class="flex flex-col items-center gap-3">
						<img src={setup.qrCode} alt={t('QR code for the authenticator app')} class="size-48 rounded-lg border bg-white p-2" />
						<CodeSnippet label={t('Secret key')} value={setup.secret} class="w-full" />
					</div>
					<FormShell submitLabel={t('Next')} onCancel={close} handler={() => { page = 2 }} />
				{/if}
			{:else if page === 1}
				<FormShell submitLabel={t('Next')} onCancel={close} handler={() => { page = 2 }}>
					<TextField name="name" label={t('Name')} placeholder="YubiKey" maxlength={64} autocomplete="off" bind:value={saved.name} autofocus />
					<TextField
						name="aesKey"
						label={current.yubicoCloud ? t('Secret key (optional)') : t('Secret key')}
						description={current.yubicoCloud
							? t('Only for a slot programmed with its own secret key, 32 hexadecimal characters. Without it, the code is checked with Yubico.')
							: t('The slot\'s secret key, 32 hexadecimal characters. This server checks YubiKey codes with the slot\'s key.')}
						type="text"
						autocomplete="off"
						autocapitalize="off"
						autocorrect="off"
						spellcheck="false"
						pattern="[0-9a-fA-F]{'{'}32{'}'}"
						maxlength={32}
						required={!current.yubicoCloud}
						bind:value={saved.aesKey}
					/>
				</FormShell>
			{:else if page === 2}
				<FormShell
					submitLabel={t('Next')}
					onBack={() => (page = 1)}
					handler={(values) => {
						saved.password = String(values.password ?? '')
						saved.currentCode = values.currentCode ? String(values.currentCode) : ''
						confirmError = undefined
						page = 3
					}}
				>
					{#if totp}
						<TextField name="name" label={t('Name')} placeholder={t('Authenticator app')} maxlength={64} autocomplete="off" bind:value={saved.name} />
					{/if}
					<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} autofocus={!totp} />
					{#snippet extra()}{#if confirmError}<ErrorNotice error={confirmError} />{/if}{/snippet}
				</FormShell>
			{:else if totp && setup}
				{@const secret = setup.secret}
				<FormShell
					submitLabel={t('Add authenticator app')}
					onBack={() => (page = 2)}
					onLoadingChange={(v) => (submitting = v)}
					handler={(values) =>
						submitAdd(
							() => client.addTotp({ ...confirm, name: saved.name, secret, code: String(values.code ?? '') }),
							t('Authenticator app added'),
						)}
				>
					<TextField
						name="code"
						label={t('Code from the app')}
						type="text"
						inputmode="numeric"
						autocomplete="one-time-code"
						pattern="[0-9]{'{'}6,8{'}'}"
						maxlength={8}
						required
						autofocus
					/>
				</FormShell>
			{:else}
				<FormShell
					submitLabel={t('Add YubiKey')}
					onBack={() => (page = 2)}
					onLoadingChange={(v) => (submitting = v)}
					handler={(values) =>
						submitAdd(
							() => client.addYubikey({ ...confirm, name: saved.name, aesKey: saved.aesKey, otp: String(values.otp ?? '') }),
							t('YubiKey added'),
						)}
				>
					<TextField
						name="otp"
						label={t('Code from the YubiKey')}
						type="text"
						autocomplete="off"
						autocapitalize="off"
						autocorrect="off"
						spellcheck="false"
						maxlength={64}
						required
						autofocus
					/>
				</FormShell>
			{/if}
		{:else if shown?.name === 'remove'}
			{@const method = shown.method}
			<FormShell
				submitLabel={t('Remove')}
				submitVariant="destructive"
				onCancel={close}
				onLoadingChange={(v) => (submitting = v)}
				handler={async (values) => {
					await client.remove({ ...change(values), methodId: method.methodId })
					notify({ title: t('Sign-in method removed'), description: t('{name} no longer signs in to this account.', { name: method.name }) })
					await load.run()
					close()
				}}
			>
				<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} autofocus />
			</FormShell>
		{:else if shown?.name === 'backup-new'}
			<FormShell
				submitLabel={t('Create new codes')}
				onCancel={close}
				onLoadingChange={(v) => (submitting = v)}
				handler={async (values) => {
					const { backupCodes } = await client.createBackupCodes(change(values))
					notify({ title: t('Backup codes created'), description: t('The previous backup codes no longer work.') })
					await load.run()
					step = { name: 'backup', codes: backupCodes }
				}}
			>
				<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} autofocus />
			</FormShell>
		{:else if shown?.name === 'backup'}
			{@const codes = shown.codes}
			<div class="flex flex-col gap-4">
				<Notice role="warning" class="text-sm">
					{t('Store these codes somewhere safe. They cannot be shown again.')}
				</Notice>
				<div class="border-input bg-muted/40 relative rounded-md border p-3">
					<ul class="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-sm">
						{#each codes as code (code)}<li>{code}</li>{/each}
					</ul>
					<CopyButton value={codes.join('\n')} size="icon-sm" class="absolute top-2 right-2" />
				</div>
				<div class={actionRow}>
					<ActionButton onclick={close}>{t('Done')}</ActionButton>
				</div>
			</div>
		{/if}
	</DialogShell>
{/if}
