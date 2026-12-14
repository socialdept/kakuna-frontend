<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
	import type { Snippet } from 'svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import EmailField from '$lib/components/forms/fields/email-field.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import { Separator } from '$lib/components/ui/separator'
	import DialogShell from './dialog-shell.svelte'

	// The reference's UpdateEmailDialog. When the current address is verified, the change is confirmed with a code
	// sent to it. When it is not, the new address is set at once. Either way the new address is then verified.
	let {
		email: emailCurrent,
		onUpdateRequest,
		onUpdateConfirm,
		onVerifyRequest,
		onVerifyConfirm,
		trigger,
		intro,
	}: {
		email?: string
		onUpdateRequest: () => Promise<{ tokenRequired: boolean }>
		onUpdateConfirm: (data: { email: string; token?: string }) => Promise<void>
		onVerifyRequest?: () => Promise<void>
		onVerifyConfirm?: (data: { email: string; token: string }) => Promise<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
		intro?: Snippet
	} = $props()

	type Step = 'init' | 'token' | 'verify'
	let open = $state(false)
	let step = $state<Step>('init')
	let email = $state<string>()
	let submitting = $state(false)

	$effect(() => {
		void open
		step = 'init'
		email = undefined
	})

	const close = () => (open = false)
	const verifying = $derived(step === 'verify' && email && onVerifyConfirm)
</script>

{#snippet chooseDescription()}
	{#if emailCurrent}
		Your account currently uses <strong class="break-words">{emailCurrent}</strong>. Choose a new email address to
		associate with it.
	{:else}
		Choose a new email address to associate with your account.
	{/if}
{/snippet}

{#snippet verifyTitle()}
	<CheckIcon class="text-success mr-2 inline size-4" />Email address successfully updated
{/snippet}

{#snippet verifyDescription()}
	Your email address has been successfully updated and needs to be verified. Please enter the verification code that
	was sent to <strong class="break-words">{email}</strong>.
{/snippet}

<DialogShell
	bind:open
	{trigger}
	dismissable={!submitting}
	title={verifying ? verifyTitle : 'Update your email'}
	description={verifying ? verifyDescription : chooseDescription}
>
	{#if verifying}
		<FormShell
			cancelLabel="Later"
			submitLabel="Verify now"
			onCancel={close}
			onLoadingChange={(v) => (submitting = v)}
			handler={async (values) => {
				await onVerifyConfirm?.({ email: email!, token: String(values.token) })
				close()
			}}
		>
			<TokenField name="token" label="Verification code" required autofocus onResend={onVerifyRequest} />
		</FormShell>
	{:else if step === 'token'}
		<FormShell
			onCancel={close}
			onLoadingChange={(v) => (submitting = v)}
			handler={async (values) => {
				const data = { email: String(values.email), token: String(values.token) }
				await onUpdateConfirm(data)
				email = data.email
				if (onVerifyConfirm) step = 'verify'
				else close()
			}}
		>
			{#if emailCurrent}
				<!-- The current address as a hidden username, so password managers file the change under it. -->
				<input type="password" autocomplete="current-password" hidden />
				<input type="email" autocomplete="username" value={emailCurrent} readonly hidden />
			{/if}
			<EmailField name="email" value={email ?? ''} label="New email address" required autofocus />
			<Separator />
			<div>
				<h3 class="text-base font-semibold">Security step required</h3>
				<p class="mt-1">Please enter the security code that was sent to your email address.</p>
			</div>
			<TokenField
				name="token"
				label="Security code"
				required
				onResend={async () => {
					await onUpdateRequest()
				}}
			/>
		</FormShell>
	{:else}
		<FormShell
			onCancel={close}
			onLoadingChange={(v) => (submitting = v)}
			handler={async (values) => {
				const data = { email: String(values.email) }
				const { tokenRequired } = await onUpdateRequest()
				email = data.email
				// An unverified current address needs no code to prove it, so the change is confirmed at once.
				if (tokenRequired) step = 'token'
				else {
					await onUpdateConfirm(data)
					if (onVerifyConfirm) step = 'verify'
					else close()
				}
			}}
		>
			{@render intro?.()}
			<EmailField name="email" value={email ?? ''} label="New email address" required autofocus />
		</FormShell>
	{/if}
</DialogShell>
