<script lang="ts">
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import FormShell, { actionRow } from '$lib/components/forms/form-shell.svelte'
	import RequestCodeButton from '$lib/components/forms/request-code-button.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import { Button } from '$lib/components/ui/button'
	import DialogShell from './dialog-shell.svelte'

	// The reference's VerifyEmailDialog: send a code, then enter it. "Already have a code?" goes straight to the code.
	let {
		email,
		onRequest,
		onConfirm,
		trigger,
	}: {
		email: string
		onRequest: () => void | PromiseLike<void>
		onConfirm: (data: { token: string }) => void | PromiseLike<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
	} = $props()

	let open = $state(false)
	let confirming = $state(false)
	let submitting = $state(false)
	let requesting = $state(false)

	$effect(() => {
		if (!open) confirming = false
	})
</script>

{#snippet strong(children: Snippet)}<strong class="break-words">{@render children()}</strong>{/snippet}

{#snippet description()}
	<Trans
		message="To verify your email, you'll need to enter a security code sent to <0>{email}</0>."
		values={{ email }}
		components={{ 0: strong }}
	/>
{/snippet}

<DialogShell bind:open {trigger} title={t('Verify your email')} {description} dismissable={!requesting && !submitting}>
	{#if !confirming}
		<div class={actionRow}>
			<RequestCodeButton
				action={async () => {
					requesting = true
					try {
						await onRequest()
						confirming = true
					} finally {
						requesting = false
					}
				}}
				variant="default"
				size="default"
				class="w-full sm:w-auto"
			/>
			<Button variant="ghost" onclick={() => (confirming = true)} class="w-full sm:w-auto">{t('Already have a code?')}</Button>
		</div>
	{:else}
		<FormShell
			onLoadingChange={(v) => (submitting = v)}
			handler={async (values) => {
				await onConfirm({ token: String(values.token) })
				open = false
			}}
		>
			<TokenField name="token" label={t('Verification code')} enterkeyhint="done" required autofocus onResend={onRequest} />
		</FormShell>
	{/if}
</DialogShell>
