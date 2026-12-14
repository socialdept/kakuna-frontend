<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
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

{#snippet strong(children: Snippet)}<strong class="break-words">{@render children()}</strong>{/snippet}

{#snippet chooseDescription()}
	{#if emailCurrent}
		<Trans
			message="Your account currently uses <0>{emailCurrent}</0>. Choose a new email address to associate with it."
			values={{ emailCurrent }}
			components={{ 0: strong }}
		/>
	{:else}
		{t('Choose a new email address to associate with your account.')}
	{/if}
{/snippet}

{#snippet verifyTitle()}
	<CheckIcon class="text-success mr-2 inline size-4" />{t('Email address successfully updated')}
{/snippet}

{#snippet verifyDescription()}
	<Trans
		message="Your email address has been successfully updated and needs to be verified. Please enter the verification code that was sent to <0>{email}</0>."
		values={{ email }}
		components={{ 0: strong }}
	/>
{/snippet}

<DialogShell
	bind:open
	{trigger}
	dismissable={!submitting}
	title={verifying ? verifyTitle : t('Update your email')}
	description={verifying ? verifyDescription : chooseDescription}
>
	{#if verifying}
		<FormShell
			cancelLabel={t('Later', undefined, 'verify email')}
			submitLabel={t('Verify now', undefined, 'verify email')}
			onCancel={close}
			onLoadingChange={(v) => (submitting = v)}
			handler={async (values) => {
				await onVerifyConfirm?.({ email: email!, token: String(values.token) })
				close()
			}}
		>
			<TokenField name="token" label={t('Verification code')} required autofocus onResend={onVerifyRequest} />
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
			<EmailField name="email" value={email ?? ''} label={t('New email address')} required autofocus />
			<Separator />
			<div>
				<h3 class="text-base font-semibold">{t('Security step required')}</h3>
				<p class="mt-1">{t('Please enter the security code that was sent to your email address.')}</p>
			</div>
			<TokenField
				name="token"
				label={t('Security code')}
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
			<EmailField name="email" value={email ?? ''} label={t('New email address')} required autofocus />
		</FormShell>
	{/if}
</DialogShell>
