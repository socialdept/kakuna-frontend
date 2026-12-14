<script lang="ts">
	import type { Session } from '@atproto/oauth-provider-api'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { getCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'
	import SignInForm, { type SignInData } from './sign-in-form.svelte'
	import SignInPicker from './sign-in-picker.svelte'

	// The reference's SignInView: re-authentication for a picked session, a password for a forced account, the
	// account picker when the device has sessions, or the sign-in form.
	let {
		disableRemember = false,
		rememberDefault = false,
		forcedIdentifier,
		sessions,
		session,
		setSession,
		onSignIn,
		onSignUp,
		onForgotPassword,
		onBack,
		backLabel,
	}: {
		disableRemember?: boolean
		rememberDefault?: boolean
		forcedIdentifier?: string
		sessions: readonly Session[]
		session: Session | null
		setSession: (session: Session | null) => void
		onSignIn: (data: SignInData) => void | PromiseLike<void>
		onSignUp?: () => void
		onForgotPassword?: (hint?: string) => void
		onBack?: () => void
		backLabel?: string
	} = $props()

	const { availableUserDomains = [] } = getCustomization()
	// svelte-ignore state_referenced_locally
	let showForm = $state(sessions.length === 0)

	// Once an account is added, Back from the form shows the picker.
	$effect(() => {
		if (session) showForm = false
	})
</script>

{#if session}
	<AuthShell title={t('Sign in', undefined, 'AuthenticationPage')} subtitle={t('Confirm your password to continue')}>
		<SignInForm
			domains={availableUserDomains}
			{disableRemember}
			rememberDefault={true}
			handler={onSignIn}
			{onForgotPassword}
			onBack={() => setSession(null)}
			identifierDefault={session.account.handle || session.account.did}
			identifierReadonly
		/>
	</AuthShell>
{:else if forcedIdentifier}
	<AuthShell title={t('Sign in', undefined, 'AuthenticationPage')} subtitle={t('Enter your password')}>
		<SignInForm
			domains={availableUserDomains}
			{disableRemember}
			{rememberDefault}
			handler={onSignIn}
			{onForgotPassword}
			{onBack}
			{backLabel}
			identifierDefault={forcedIdentifier}
			identifierReadonly
		/>
	</AuthShell>
{:else if sessions.length === 0}
	<AuthShell title={t('Sign in', undefined, 'AuthenticationPage')}>
		<SignInForm domains={availableUserDomains} {disableRemember} {rememberDefault} handler={onSignIn} {onForgotPassword} {onBack} {backLabel} />
	</AuthShell>
{:else if showForm}
	<AuthShell title={t('Sign in', undefined, 'AuthenticationPage')}>
		<SignInForm
			domains={availableUserDomains}
			{disableRemember}
			{rememberDefault}
			handler={onSignIn}
			{onForgotPassword}
			onBack={() => (showForm = false)}
		/>
	</AuthShell>
{:else}
	<AuthShell title={t('Continue with\nan existing account', undefined, 'AuthenticationPage')} documentTitle={t('Sign in', undefined, 'AuthenticationPage')}>
		<SignInPicker {sessions} onSession={setSession} onOther={() => (showForm = true)} {onBack} {backLabel} {onSignUp} />
	</AuthShell>
{/if}
