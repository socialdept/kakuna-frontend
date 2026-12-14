<script lang="ts" module>
	import type { SignInInput } from '@atproto/oauth-provider-api'
	import type { KakunaSignInFactor, WithOptionalLocale } from '$lib/api'

	export type SignInData = WithOptionalLocale<SignInInput>

	const factorPhrases: Record<Exclude<KakunaSignInFactor, 'emailOtp'>, string> = {
		totp: 'the code from your authenticator app',
		yubikey: 'a code from your YubiKey',
		backupCode: 'one of your backup codes',
	}

	/** What to enter, for an account that signs in with an authenticator, a YubiKey or backup codes. */
	export function strongFactorHelp(factors: KakunaSignInFactor[]): string {
		const phrases = factors.filter((f) => f !== 'emailOtp').map((f) => factorPhrases[f as keyof typeof factorPhrases])
		if (phrases.length === 0) return 'Enter your two-factor code.'
		if (phrases.length === 1) return `Enter ${phrases[0]}.`
		return `Enter ${phrases.slice(0, -1).join(', ')} or ${phrases.at(-1)}.`
	}
</script>

<script lang="ts">
	import { InvalidCredentialsError, SecondAuthenticationFactorRequiredError } from '$lib/api'
	import CheckboxField from '$lib/components/forms/fields/checkbox-field.svelte'
	import IdentifierField from '$lib/components/forms/fields/identifier-field.svelte'
	import PasswordField from '$lib/components/forms/fields/password-field.svelte'
	import TextField from '$lib/components/forms/fields/text-field.svelte'
	import TokenField from '$lib/components/forms/fields/token-field.svelte'
	import RateLimitedForm from '$lib/components/forms/rate-limited-form.svelte'
	import { Button } from '$lib/components/ui/button'
	import { asNormalizedIdentifier } from '$lib/form-patterns'
	import { isValidDomain } from '$lib/handle'

	// The reference's SignInForm. kakuna adds the second factors Cocoon has: when the server names an authenticator,
	// a YubiKey or backup codes, the code field takes any of them in place of an emailed code.
	let {
		identifierDefault = '',
		identifierReadonly = false,
		rememberDefault = false,
		disableRemember = false,
		domains: availableDomains = [],
		onForgotPassword,
		handler,
		onBack,
		backLabel,
	}: {
		identifierDefault?: string
		identifierReadonly?: boolean
		rememberDefault?: boolean
		disableRemember?: boolean
		domains?: readonly string[]
		onForgotPassword?: (hint?: string) => void
		handler: (data: SignInData, signal: AbortSignal) => void | PromiseLike<void>
		onBack?: () => void
		backLabel?: string
	} = $props()

	type SignInValues = { identifier: string; password: string; remember?: 'on'; emailOtp?: string }

	const domains = $derived(availableDomains.filter(isValidDomain))

	let secondFactor = $state<SecondAuthenticationFactorRequiredError | null>(null)
	let code = $state('')
	let prev: { identifier?: string; password?: string } = {}

	function clearSecondFactor() {
		code = ''
		secondFactor = null
	}
</script>

<RateLimitedForm
	submitLabel={secondFactor ? 'Confirm' : 'Sign in'}
	submittable={!secondFactor || Boolean(code)}
	{onBack}
	{backLabel}
	onValues={(values) => {
		const next = values as Partial<SignInValues>
		if (next.password !== prev.password || next.identifier !== prev.identifier) clearSecondFactor()
		prev = { identifier: next.identifier, password: next.password }
	}}
	handler={async (formValues, signal) => {
		const values = formValues as SignInValues
		prev = { identifier: values.identifier, password: values.password }
		const identifier = asNormalizedIdentifier(values.identifier, domains)
		if (!identifier) throw new Error('Invalid identifier')

		const data: SignInData = { identifier, password: values.password }
		if (!disableRemember) data.remember = values.remember != null
		if (secondFactor && values.emailOtp) data[secondFactor.type] = values.emailOtp.trim()

		try {
			await handler(data, signal)
		} catch (err) {
			if (err instanceof SecondAuthenticationFactorRequiredError) {
				// The same request again means the code was wrong, which is shown. A new one is only a prompt.
				const repeated = secondFactor != null && secondFactor.hint === err.hint && secondFactor.type === err.type
				secondFactor = err
				if (!repeated) return
			} else if (err instanceof InvalidCredentialsError) {
				clearSecondFactor()
			}
			throw err
		}
	}}
>
	<IdentifierField
		name="identifier"
		{domains}
		value={identifierDefault}
		enterkeyhint="next"
		required
		readonly={identifierReadonly}
		autofocus={!identifierReadonly}
	/>

	<PasswordField
		name="password"
		label="Password"
		placeholder="Enter your password"
		enterkeyhint={secondFactor ? 'next' : 'done'}
		autofocus={identifierReadonly}
		required
	>
		{#snippet labelAction()}
			{#if onForgotPassword}
				<Button
					type="button"
					variant="link"
					class="text-foreground h-auto p-0 text-sm font-normal"
					aria-label="Reset your password"
					onclick={(event) => {
						const form = (event.currentTarget as HTMLButtonElement).form
						const hint = asNormalizedIdentifier(form ? new FormData(form).get('identifier') : null, domains)
						onForgotPassword(hint)
					}}>Forgot?</Button
				>
			{/if}
		{/snippet}
	</PasswordField>

	<p role="note" class="text-muted-foreground text-sm leading-snug">Only enter your password on sites you trust.</p>

	{#if !disableRemember}
		<CheckboxField name="remember" checked={rememberDefault} label="Remember this account on this device" />
	{/if}

	{#if secondFactor}
		<div>
			{#if secondFactor.strong}
				<TextField
					name="emailOtp"
					bind:value={code}
					label="2FA Confirmation"
					title="Confirmation code"
					type="text"
					inputmode={secondFactor.factors.length === 1 && secondFactor.factors[0] === 'totp' ? 'numeric' : 'text'}
					autocomplete="one-time-code"
					autocapitalize="none"
					autocorrect="off"
					spellcheck="false"
					maxlength={64}
					enterkeyhint="done"
					required
					autofocus
				/>
				<p class="text-muted-foreground mt-3 text-sm leading-snug">{strongFactorHelp(secondFactor.factors)}</p>
			{:else}
				<TokenField
					name="emailOtp"
					bind:value={code}
					label="2FA Confirmation"
					title="Confirmation code"
					enterkeyhint="done"
					required
					autofocus
					data-1p-ignore
				/>
				<p class="text-muted-foreground mt-3 text-sm leading-snug">
					Check your {secondFactor.hint} email for a login code and enter it here.
				</p>
			{/if}
		</div>
	{/if}
</RateLimitedForm>
