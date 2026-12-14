<script lang="ts">
	import type { ConfirmResetPasswordInput, InitiatePasswordResetInput } from '@atproto/oauth-provider-api'
	import { UnknownAtprotoAccountError, type WithOptionalLocale } from '$lib/api'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import IdentifierField from '$lib/components/forms/fields/identifier-field.svelte'
	import NewPasswordField from '$lib/components/forms/fields/new-password-field.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import RateLimitedForm from '$lib/components/forms/rate-limited-form.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { Button } from '$lib/components/ui/button'
	import { asNormalizedIdentifier } from '$lib/form-patterns'

	// The reference's ResetPasswordView with its request and confirm forms: ask for a code, enter it with a new
	// password, then a confirmation that sends the user back.
	let {
		hint,
		domains,
		initialView,
		onViewChange,
		onResetPasswordRequest,
		onResetPasswordConfirm,
		onBack,
	}: {
		hint?: string
		domains?: readonly string[]
		/** The step to start on, so a refresh after the code was sent returns to it. */
		initialView?: 'request' | 'confirm'
		/** Reports step changes. The confirmation screen is reported as 'request'. */
		onViewChange?: (view: 'request' | 'confirm') => void
		onResetPasswordRequest: (data: WithOptionalLocale<InitiatePasswordResetInput>) => void | PromiseLike<void>
		onResetPasswordConfirm: (data: WithOptionalLocale<ConfirmResetPasswordInput>) => void | PromiseLike<void>
		onBack?: () => void
	} = $props()

	type View = 'request' | 'confirm' | 'updated'
	// svelte-ignore state_referenced_locally
	let view = $state<View>(initialView === 'confirm' ? 'confirm' : 'request')
	// svelte-ignore state_referenced_locally
	let currentHint = $state(hint)
	// svelte-ignore state_referenced_locally
	let requestSubmittable = $state(Boolean(hint))
	let requestForm = $state<HTMLFormElement | null>(null)

	function setView(next: View) {
		view = next
		onViewChange?.(next === 'confirm' ? 'confirm' : 'request')
	}
</script>

{#if view === 'request'}
	<AuthShell title="Forgot Password" subtitle="Enter your account's identifier and we'll send you a reset code.">
		<RateLimitedForm
			bind:ref={requestForm}
			submitLabel="Next"
			submittable={requestSubmittable}
			{onBack}
			onValues={(values) => {
				requestSubmittable = Boolean(asNormalizedIdentifier(values.identifier, domains))
				requestForm?.reset()
			}}
			handler={async (values) => {
				const identifier = asNormalizedIdentifier(values.identifier, domains)
				if (!identifier) throw new Error('Invalid identifier')
				await onResetPasswordRequest({ identifier } as WithOptionalLocale<InitiatePasswordResetInput>)
				currentHint = identifier
				setView('confirm')
			}}
		>
			<IdentifierField name="identifier" required value={currentHint ?? ''} autofocus {domains} />
			{#snippet renderError(error)}
				<ErrorNotice {error}>
					{#if error instanceof UnknownAtprotoAccountError && error.issuer != null}
						<p>
							Visit <a href={error.issuer} rel="noopener noreferrer" class="text-primary cursor-pointer underline"
								>{error.issuer}</a
							> to manage this account.
						</p>
					{/if}
				</ErrorNotice>
			{/snippet}
		</RateLimitedForm>

		<p class="pt-4 text-center">
			<Button
				variant="link"
				class="text-muted-foreground hover:text-foreground h-auto p-0 text-sm font-normal underline underline-offset-4"
				onclick={() => setView('confirm')}>Already have a code?</Button
			>
		</p>
	</AuthShell>
{:else if view === 'confirm'}
	<AuthShell title="Reset Password" subtitle="Enter the code you received by email to reset your password.">
		<RateLimitedForm
			submitLabel="Next"
			onBack={() => setView('request')}
			handler={async (values) => {
				await onResetPasswordConfirm({
					token: String(values.token),
					password: String(values.password),
				} as WithOptionalLocale<ConfirmResetPasswordInput>)
				setView('updated')
			}}
		>
			{#if currentHint}
				<!-- A hidden username lets password managers file the new password under the right account. -->
				<input type="text" autocomplete="username" value={currentHint} readonly hidden />
			{/if}
			<TokenField name="token" label="Reset code" enterkeyhint="next" required autofocus />
			<NewPasswordField name="password" label="New password" enterkeyhint="done" required />
		</RateLimitedForm>
	</AuthShell>
{:else}
	<AuthShell title="Password Updated" subtitle="You can now sign in with your new password.">
		<div class="text-center">
			{#if onBack}<Button onclick={() => onBack()}>Okay</Button>{/if}
		</div>
	</AuthShell>
{/if}
