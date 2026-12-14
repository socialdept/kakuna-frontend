<script lang="ts">
	import KeyRoundIcon from '@lucide/svelte/icons/key-round'
	import ListChecksIcon from '@lucide/svelte/icons/list-checks'
	import SmartphoneIcon from '@lucide/svelte/icons/smartphone'
	import { onMount } from 'svelte'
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
	import { Skeleton } from '$lib/components/ui/skeleton'
	import CodeSnippet from '$lib/components/utils/code-snippet.svelte'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { hydration } from '$lib/hydration'
	import {
		type ChangeInput,
		TwoFactorClient,
		type TwoFactorMethod,
		type TwoFactorState,
	} from '$lib/kakuna-two-factor'
	import { getNotifications } from '$lib/notifications.svelte'
	import ConfirmFields from './two-factor-confirm-fields.svelte'
	import SettingsRow from './settings-row.svelte'

	// kakuna's own second factors on the manage page: authenticator apps, YubiKeys and backup codes, through the
	// garden.kakuna.account.* methods. The row opens one dialog that lists them and walks through each change. Every
	// change asks for the password and, once there is a second factor, a current code.
	const session = getAuthenticatedSession()
	const { notify, notifyError } = getNotifications()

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

	type Step =
		| { name: 'list' }
		| { name: 'totp' }
		| { name: 'yubikey' }
		| { name: 'remove'; method: TwoFactorMethod }
		| { name: 'backup-new' }
		| { name: 'backup'; codes: string[] }

	let open = $state(false)
	let step = $state<Step>({ name: 'list' })
	let submitting = $state(false)

	$effect(() => {
		if (!open) step = { name: 'list' }
	})

	const totpSetup = new AsyncAction(async (signal) => {
		setup = await client.startTotp(signal)
	})
	let setup = $state<{ secret: string; uri: string; qrCode: string }>()

	const dateFormat = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
	const formatDate = (iso: string) => dateFormat.format(new Date(iso))

	const kindLabel = (kind: string) => (kind === 'yubikey' ? 'YubiKey' : 'Authenticator app')

	const summary = $derived.by(() => {
		if (!tf) return undefined
		if (tf.methods.length === 0) return 'None added'
		return tf.methods.map((m) => m.name).join(', ')
	})

	const change = (values: Record<string, FormDataEntryValue>): ChangeInput => ({
		password: String(values.password ?? ''),
		currentCode: values.currentCode ? String(values.currentCode) : undefined,
	})

	async function requestEmail() {
		try {
			await client.requestEmail()
			notify({ title: 'Code sent', description: 'Check your inbox for the code.' })
		} catch (err) {
			notifyError(err, { title: 'Failed to send code', description: 'Please try again in a moment.' })
			throw err
		}
	}

	/** After an added method: show the first backup codes when there are any, or go back to the list. */
	async function added(title: string, result: { backupCodes?: string[] }) {
		notify({ title, description: 'Signing in now needs a code from it in place of an emailed code.' })
		await load.run()
		step = result.backupCodes?.length ? { name: 'backup', codes: result.backupCodes } : { name: 'list' }
	}

	function startTotp() {
		setup = undefined
		step = { name: 'totp' }
		void totpSetup.run()
	}
</script>

{#if !unavailable && (offersTotp || offersYubikey)}
	<DialogShell
		bind:open
		dismissable={!submitting}
		title={step.name === 'totp'
			? 'Add an authenticator app'
			: step.name === 'yubikey'
				? 'Add a YubiKey'
				: step.name === 'remove'
					? `Remove ${step.method.name}`
					: step.name === 'backup-new'
						? 'Create new backup codes'
						: step.name === 'backup'
							? 'Your backup codes'
							: 'Authenticator apps and YubiKeys'}
		description={step.name === 'totp'
			? 'Scan the QR code with your authenticator app, or enter the secret key in it. Then enter the code the app shows.'
			: step.name === 'yubikey'
				? 'Select the code field and touch your YubiKey. It types a code into the field.'
				: step.name === 'remove'
					? 'Signing in no longer accepts its codes. Removing the last authenticator app or YubiKey also removes the backup codes.'
					: step.name === 'backup-new'
						? 'New backup codes replace the current ones, which stop working.'
						: step.name === 'backup'
							? 'Each code signs in once, in place of a code from an authenticator app or YubiKey. They are shown only now.'
							: 'An authenticator app or YubiKey gives the code that signing in asks for, in place of an emailed code.'}
	>
		{#snippet trigger({ props })}
			<SettingsRow {...props} icon={KeyRoundIcon} disabled={!tf}>
				Authenticator apps and YubiKeys
				{#snippet value()}
					{#if summary}{summary}{:else}<Skeleton class="h-4 w-32" />{/if}
				{/snippet}
			</SettingsRow>
		{/snippet}

		{#if !tf}
			{#if load.error}<ErrorNotice error={load.error} />{/if}
		{:else if step.name === 'list'}
			{@const current = tf}
			<div class="flex flex-col gap-4">
				{#if current.methods.length === 0}
					<Notice role="note" class="text-sm">No authenticator app or YubiKey is added to this account.</Notice>
				{:else}
					<div role="list" data-slot="item-group" class="group/item-group flex w-full flex-col gap-2.5">
						{#each current.methods as method (method.methodId)}
							<Item variant="outline" size="sm" role="listitem">
								<ItemMedia>
									{#if method.kind === 'yubikey'}
										<KeyRoundIcon aria-hidden="true" class="text-muted-foreground size-5" />
									{:else}
										<SmartphoneIcon aria-hidden="true" class="text-muted-foreground size-5" />
									{/if}
								</ItemMedia>
								<ItemContent class="min-w-0">
									<ItemTitle class="w-full"><span class="block min-w-0 truncate">{method.name}</span></ItemTitle>
									<ItemDescription>
										{kindLabel(method.kind)}, added {formatDate(method.createdAt)}{#if method.lastUsedAt}, last used
											{formatDate(method.lastUsedAt)}{/if}
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button
										variant="ghost"
										size="sm"
										class="text-destructive hover:bg-destructive/10 hover:text-destructive"
										onclick={() => (step = { name: 'remove', method })}
									>
										Remove
									</Button>
								</ItemActions>
							</Item>
						{/each}
					</div>

					<Item variant="muted" size="sm">
						<ItemMedia><ListChecksIcon aria-hidden="true" class="text-muted-foreground size-5" /></ItemMedia>
						<ItemContent>
							<ItemTitle>Backup codes</ItemTitle>
							<ItemDescription>
								{current.backupCodesRemaining}
								{current.backupCodesRemaining === 1 ? 'code' : 'codes'} left
							</ItemDescription>
						</ItemContent>
						<ItemActions>
							<Button variant="secondary" size="sm" onclick={() => (step = { name: 'backup-new' })}>Create new codes</Button>
						</ItemActions>
					</Item>
				{/if}

				<div class={actionRow}>
					{#if offersTotp}
						<ActionButton onclick={startTotp}>Add authenticator app</ActionButton>
					{/if}
					{#if offersYubikey}
						<ActionButton variant="secondary" onclick={() => (step = { name: 'yubikey' })}>Add YubiKey</ActionButton>
					{/if}
				</div>
			</div>
		{:else if step.name === 'totp'}
			{@const current = tf}
			{#if !setup}
				{#if totpSetup.error}
					<ErrorNotice error={totpSetup.error} />
				{:else}
					<Skeleton class="mx-auto size-48 rounded-lg" />
				{/if}
			{:else}
				{@const secret = setup.secret}
				<div class="flex flex-col items-center gap-3">
					<img src={setup.qrCode} alt="QR code for the authenticator app" class="size-48 rounded-lg border bg-white p-2" />
					<CodeSnippet label="Secret key" value={secret} class="w-full" />
				</div>
				<FormShell
					submitLabel="Add authenticator app"
					onBack={() => (step = { name: 'list' })}
					onLoadingChange={(v) => (submitting = v)}
					handler={async (values) => {
						const result = await client.addTotp({
							...change(values),
							name: String(values.name ?? ''),
							secret,
							code: String(values.code ?? ''),
						})
						await added('Authenticator app added', result)
					}}
				>
					<TextField
						name="code"
						label="Code from the app"
						type="text"
						inputmode="numeric"
						autocomplete="one-time-code"
						pattern="[0-9]{'{'}6,8{'}'}"
						maxlength={8}
						required
						autofocus
					/>
					<TextField name="name" label="Name" placeholder="Authenticator app" maxlength={64} autocomplete="off" />
					<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} />
				</FormShell>
			{/if}
		{:else if step.name === 'yubikey'}
			{@const current = tf}
			<FormShell
				submitLabel="Add YubiKey"
				onBack={() => (step = { name: 'list' })}
				onLoadingChange={(v) => (submitting = v)}
				handler={async (values) => {
					const result = await client.addYubikey({
						...change(values),
						name: String(values.name ?? ''),
						otp: String(values.otp ?? ''),
						aesKey: String(values.aesKey ?? ''),
					})
					await added('YubiKey added', result)
				}}
			>
				<TextField
					name="otp"
					label="Code from the YubiKey"
					type="text"
					autocomplete="off"
					autocapitalize="off"
					autocorrect="off"
					spellcheck="false"
					maxlength={64}
					required
					autofocus
				/>
				<TextField name="name" label="Name" placeholder="YubiKey" maxlength={64} autocomplete="off" />
				<TextField
					name="aesKey"
					label={current.yubicoCloud ? 'Secret key (optional)' : 'Secret key'}
					description={current.yubicoCloud
						? "Only for a slot programmed with its own secret key, 32 hexadecimal characters. Without it, the code is checked with Yubico."
						: "The slot's secret key, 32 hexadecimal characters. This server checks YubiKey codes with the slot's key."}
					type="text"
					autocomplete="off"
					autocapitalize="off"
					autocorrect="off"
					spellcheck="false"
					pattern="[0-9a-fA-F]{'{'}32{'}'}"
					maxlength={32}
					required={!current.yubicoCloud}
				/>
				<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} />
			</FormShell>
		{:else if step.name === 'remove'}
			{@const current = tf}
			{@const method = step.method}
			<FormShell
				submitLabel="Remove"
				submitVariant="destructive"
				onBack={() => (step = { name: 'list' })}
				onLoadingChange={(v) => (submitting = v)}
				handler={async (values) => {
					await client.remove({ ...change(values), methodId: method.methodId })
					notify({ title: 'Sign-in method removed', description: `${method.name} no longer signs in to this account.` })
					await load.run()
					step = { name: 'list' }
				}}
			>
				<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} autofocus />
			</FormShell>
		{:else if step.name === 'backup-new'}
			{@const current = tf}
			<FormShell
				submitLabel="Create new codes"
				onBack={() => (step = { name: 'list' })}
				onLoadingChange={(v) => (submitting = v)}
				handler={async (values) => {
					const { backupCodes } = await client.createBackupCodes(change(values))
					notify({ title: 'Backup codes created', description: 'The previous backup codes no longer work.' })
					await load.run()
					step = { name: 'backup', codes: backupCodes }
				}}
			>
				<ConfirmFields twoFactor={current} onRequestEmail={requestEmail} autofocus />
			</FormShell>
		{:else if step.name === 'backup'}
			{@const codes = step.codes}
			<div class="flex flex-col gap-4">
				<Notice role="warning" class="text-sm">
					Store these codes somewhere safe. They cannot be shown again.
				</Notice>
				<div class="border-input bg-muted/40 relative rounded-md border p-3">
					<ul class="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-sm">
						{#each codes as code (code)}<li>{code}</li>{/each}
					</ul>
					<CopyButton value={codes.join('\n')} size="icon-sm" class="absolute top-2 right-2" />
				</div>
				<div class={actionRow}>
					<ActionButton onclick={() => (step = { name: 'list' })}>Done</ActionButton>
				</div>
			</div>
		{/if}
	</DialogShell>
{/if}
