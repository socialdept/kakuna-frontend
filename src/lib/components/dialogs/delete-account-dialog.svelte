<script lang="ts">
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import { AsyncAction } from '$lib/async-action.svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import FormShell, { actionRow } from '$lib/components/forms/form-shell.svelte'
	import RequestCodeButton from '$lib/components/forms/request-code-button.svelte'
	import PasswordField from '$lib/components/forms/fields/password-field.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import Handle from '$lib/components/identity/handle.svelte'
	import { Button } from '$lib/components/ui/button'
	import DialogShell from './dialog-shell.svelte'

	// The reference's DeleteAccountDialog: send a code, enter it with the password, then confirm once more. A failed
	// final confirmation returns to the code step.
	let {
		handle,
		email,
		onRequest,
		onConfirm,
		trigger,
	}: {
		handle?: string
		email?: string
		onRequest: () => void | PromiseLike<void>
		onConfirm: (data: { token: string; password: string }) => void | PromiseLike<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
	} = $props()

	type Step = 'request' | 'confirm' | 'final'
	let open = $state(false)
	let step = $state<Step>('request')
	let submitting = $state(false)
	let credentials = $state<{ token: string; password: string }>()

	const finalConfirm = new AsyncAction(
		async () => {
			if (!credentials) return
			try {
				await onConfirm(credentials)
				open = false
			} catch (err) {
				credentials = undefined
				step = 'confirm'
				throw err
			}
		},
		(v) => (submitting = v),
	)

	$effect(() => {
		if (!open) {
			step = 'request'
			credentials = undefined
			finalConfirm.reset()
		}
	})
</script>

{#snippet strong(children: Snippet)}<strong class="break-words">{@render children()}</strong>{/snippet}

{#snippet title()}
	{#if handle}
		{#snippet handleTag(_: Snippet)}<Handle handle={handle ?? ''} />{/snippet}
		<Trans message="Delete account <0/>" components={{ 0: handleTag }} />
	{:else}{t('Delete account')}{/if}
{/snippet}

{#snippet finalDescription()}
	{#if handle}
		{#snippet handleTag(_: Snippet)}<Handle handle={handle ?? ''} class="font-bold" />{/snippet}
		<Trans
			message="This will irreversibly delete your Bluesky account <0/> and all associated data. Note that this will affect any other Atmosphere services you use with this account."
			components={{ 0: handleTag }}
		/>
	{:else}
		{t('This will irreversibly delete your Bluesky account and all associated data. Note that this will affect any other Atmosphere services you use with this account.')}
	{/if}
{/snippet}

{#snippet confirmDescription()}
	{#if email}
		<Trans message="Check <0>{email}</0> for an email with the confirmation code to enter below:" values={{ email }} components={{ 0: strong }} />
	{:else}
		{t('Check your email for the confirmation code to enter below:')}
	{/if}
{/snippet}

{#snippet requestDescription()}
	{#if email}
		<Trans
			message="For security reasons, we'll need to send a confirmation code to your email address <0>{email}</0>."
			values={{ email }}
			components={{ 0: strong }}
		/>
	{:else}
		{t('For security reasons, we\'ll need to send a confirmation code to your email address.')}
	{/if}
{/snippet}

<DialogShell
	bind:open
	{trigger}
	dismissable={!submitting}
	title={step === 'final' ? t('Are you really, really sure?') : title}
	description={step === 'final' ? finalDescription : step === 'confirm' ? confirmDescription : requestDescription}
>
	{#if step === 'final'}
		<div class={actionRow}>
			<Button
				variant="destructive"
				disabled={finalConfirm.loading}
				onclick={() => void finalConfirm.run()}
				class="w-full sm:w-auto"
			>
				{t('Yes, delete my account')}
			</Button>
			<Button variant="secondary" onclick={() => (open = false)} disabled={finalConfirm.loading} class="w-full sm:w-auto">
				{t('Cancel')}
			</Button>
		</div>
	{:else if step === 'confirm'}
		<FormShell
			submitVariant="destructive"
			submitLabel={t('Delete my account')}
			onCancel={() => (open = false)}
			handler={async (values) => {
				credentials = { token: String(values.token), password: String(values.password) }
				step = 'final'
			}}
		>
			{#if email}
				<!-- A hidden username, so password managers offer the account's password. -->
				<input type="text" autocomplete="username" value={email} readonly hidden />
			{/if}
			<TokenField name="token" label={t('Confirmation code')} enterkeyhint="next" required autofocus onResend={onRequest} />
			<PasswordField name="password" label={t('Password')} autocomplete="current-password" enterkeyhint="done" required />
		</FormShell>
	{:else}
		<div class="align-stretch flex flex-col gap-4">
			<Notice role="note" class="text-sm">
				{t('You can also temporarily deactivate your account instead. Your profile, posts, feeds, and lists will no longer be visible to other Bluesky users. You can reactivate your account at any time by logging in.')}
			</Notice>
			<div class={actionRow}>
				<RequestCodeButton
					action={async () => {
						await onRequest()
						step = 'confirm'
					}}
					variant="default"
					size="default"
					class="w-full sm:w-auto"
				>
					{t('Send email')}
				</RequestCodeButton>
				<Button variant="secondary" onclick={() => (open = false)} class="w-full sm:w-auto">{t('Cancel')}</Button>
			</div>
		</div>
	{/if}
</DialogShell>
