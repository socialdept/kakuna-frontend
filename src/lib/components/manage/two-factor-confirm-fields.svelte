<script lang="ts">
	import PasswordField from '$lib/components/forms/fields/password-field.svelte'
	import TextField from '$lib/components/forms/fields/text-field.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import RequestCodeButton from '$lib/components/forms/request-code-button.svelte'
	import type { TwoFactorState } from '$lib/kakuna-two-factor'

	// What every change to the sign-in methods asks for: the password, and once the account has a second factor, a
	// current code. An account with authenticator apps or YubiKeys gives a code from one of them or a backup code. An
	// account that signs in with emailed codes asks for one by email.
	let {
		twoFactor,
		onRequestEmail,
		autofocus = false,
	}: { twoFactor: TwoFactorState; onRequestEmail: () => void | PromiseLike<void>; autofocus?: boolean } = $props()
</script>

<PasswordField name="password" label="Password" autocomplete="current-password" required {autofocus} />

{#if twoFactor.methods.length > 0}
	<TextField
		name="currentCode"
		label="Current code"
		description="A code from one of your authenticator apps or YubiKeys, or a backup code."
		type="text"
		autocomplete="one-time-code"
		autocapitalize="off"
		autocorrect="off"
		spellcheck="false"
		maxlength={64}
		required
	/>
{:else if twoFactor.emailCodes}
	<TokenField name="currentCode" label="Email code" required>
		{#snippet description()}
			This account signs in with emailed codes. A code sent to its email address confirms the change.
			<RequestCodeButton
				action={onRequestEmail}
				variant="link"
				size="sm"
				class="text-foreground h-auto gap-1 px-1 py-0 text-sm underline-offset-2 disabled:opacity-100 [&_[data-slot=request-code-label]]:underline [&_svg]:hidden"
			>
				Send a code
			</RequestCodeButton>
		{/snippet}
	</TokenField>
{/if}
