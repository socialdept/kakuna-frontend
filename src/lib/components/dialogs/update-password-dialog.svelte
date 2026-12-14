<script lang="ts">
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import RateLimitedForm from '$lib/components/forms/rate-limited-form.svelte'
	import NewPasswordField from '$lib/components/forms/fields/new-password-field.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import DialogShell from './dialog-shell.svelte'

	// The reference's UpdatePasswordDialog, on the reset-password endpoints: send a code, then enter it with the new
	// password. Both requests are rate limited, so each is a RateLimitedForm, and Back returns to the request in
	// place of an inline resend.
	let {
		currentUsername,
		onRequest,
		onConfirm,
		trigger,
	}: {
		currentUsername?: string
		onRequest: () => void | PromiseLike<void>
		onConfirm: (data: { token: string; password: string }) => void | PromiseLike<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
	} = $props()

	let open = $state(false)
	let confirming = $state(false)
	let submitting = $state(false)

	$effect(() => {
		if (!open) confirming = false
	})
</script>

<DialogShell
	bind:open
	{trigger}
	title={t('Change your password')}
	description={t('To change your password, you\'ll need to enter a security code sent to your email.')}
	dismissable={!submitting}
>
	{#if !confirming}
		<RateLimitedForm
			submitLabel={t('Send verification code')}
			onLoadingChange={(v) => (submitting = v)}
			handler={async () => {
				await onRequest()
				confirming = true
			}}
		>
			{#snippet actions()}
				<ActionButton type="button" variant="ghost" onclick={() => (confirming = true)}>{t('Already have a code?')}</ActionButton>
			{/snippet}
		</RateLimitedForm>
	{:else}
		<RateLimitedForm
			onLoadingChange={(v) => (submitting = v)}
			onBack={() => (confirming = false)}
			handler={async (values) => {
				await onConfirm({ token: String(values.token), password: String(values.password) })
				open = false
			}}
		>
			{#if currentUsername}
				<!-- A hidden username, so password managers file the new password under the account. -->
				<input type="text" autocomplete="username" value={currentUsername} readonly hidden />
			{/if}
			<TokenField name="token" label={t('Reset code')} enterkeyhint="next" required autofocus />
			<NewPasswordField name="password" label={t('New password')} enterkeyhint="done" required />
		</RateLimitedForm>
	{/if}
</DialogShell>
