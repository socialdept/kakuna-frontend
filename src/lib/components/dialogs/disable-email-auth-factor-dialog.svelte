<script lang="ts">
	import type { Snippet } from 'svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import FormShell, { actionRow } from '$lib/components/forms/form-shell.svelte'
	import RequestCodeButton from '$lib/components/forms/request-code-button.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import { Button } from '$lib/components/ui/button'
	import DialogShell from './dialog-shell.svelte'

	// The reference's DisableEmailAuthFactorDialog. Code entry only follows a request that sent a code. When the
	// factor was already off (a stale second tab), there is nothing to confirm and the dialog closes.
	let {
		email,
		onRequest,
		onConfirm,
		trigger,
	}: {
		email: string
		onRequest: () => PromiseLike<{ tokenRequired: boolean } | void>
		onConfirm: (data: { token: string }) => void | PromiseLike<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
	} = $props()

	let open = $state(false)
	let entering = $state(false)
	let submitting = $state(false)
	let requesting = $state(false)

	$effect(() => {
		if (!open) entering = false
	})

	const request = async () => {
		requesting = true
		try {
			const result = await onRequest()
			if (result?.tokenRequired === true) entering = true
			else open = false
		} finally {
			requesting = false
		}
	}
</script>

{#snippet description()}
	{#if !entering}
		To disable your email two-factor authentication, please verify your access to <strong>{email}</strong>
	{:else}
		Enter the security code we sent to <strong>{email}</strong> to disable email two-factor authentication.
	{/if}
{/snippet}

<DialogShell bind:open {trigger} title="Disable two-factor authentication" {description} dismissable={!requesting && !submitting}>
	{#if !entering}
		<div class="flex flex-col gap-4">
			<Notice role="warning" class="text-sm">Disabling two-factor authentication makes your account less secure.</Notice>
			<div class={actionRow}>
				<RequestCodeButton action={request} variant="default" size="default" class="w-full sm:w-auto">
					Send email to verify
				</RequestCodeButton>
				<Button variant="ghost" onclick={() => (entering = true)} class="w-full sm:w-auto">Already have a code?</Button>
			</div>
		</div>
	{:else}
		<FormShell
			submitVariant="destructive"
			submitLabel="Disable 2FA"
			onLoadingChange={(v) => (submitting = v)}
			handler={async (values) => {
				await onConfirm({ token: String(values.token) })
				open = false
			}}
		>
			<TokenField name="token" label="Verification code" enterkeyhint="done" required autofocus onResend={request} />
		</FormShell>
	{/if}
</DialogShell>
