<script lang="ts" module>
	export type AuthView = 'welcome' | 'sign-in' | 'sign-up' | 'reset-password' | 'authenticated'
</script>

<script lang="ts">
	import type { Session } from '@atproto/oauth-provider-api'
	import type { Snippet } from 'svelte'
	import { getCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'
	import { type AuthStep, readLocationStep, syncLocationStep } from '$lib/location-step'
	import type { SessionState } from '$lib/session.svelte'
	import ResetPasswordView from './reset-password-view.svelte'
	import SignInView from './sign-in-view.svelte'
	import SignUpView from './sign-up-view.svelte'
	import WelcomeView from './welcome-view.svelte'

	// The reference's AuthenticationProvider: the views that lead to a signed-in session, then children with it. The
	// step is kept in the URL fragment so a refresh returns to it, through replaceState so no history is added.
	let {
		state: auth,
		disableRemember = false,
		rememberDefault = false,
		promptMode,
		forcedIdentifier,
		onCancel,
		syncStep = true,
		children,
	}: {
		state: SessionState
		disableRemember?: boolean
		rememberDefault?: boolean
		promptMode?: string
		forcedIdentifier?: string
		onCancel?: () => void
		/** Keeps the step in the URL fragment. The authorization page does, the account pages use their path. */
		syncStep?: boolean
		children: Snippet<[Session]>
	} = $props()

	const { availableUserDomains } = getCustomization()
	const canSignUp = Boolean(availableUserDomains?.length)

	// With a login hint, only the matching account can be used.
	const canSwitchAccounts = $derived(!forcedIdentifier)
	const sessions = $derived(
		forcedIdentifier
			? auth.sessions.filter((s) => s.account.did === forcedIdentifier || s.account.handle === forcedIdentifier)
			: auth.sessions,
	)
	const session = $derived(
		auth.session && sessions.some((s) => s.account.did === auth.session!.account.did) ? auth.session : null,
	)

	const homeView: AuthView = $derived(canSwitchAccounts && canSignUp && sessions.length === 0 ? 'welcome' : 'sign-in')

	// svelte-ignore state_referenced_locally
	const initialStep = syncStep ? readLocationStep() : undefined
	function viewFromStep(step: AuthStep | undefined): AuthView | undefined {
		if (step === 'reset-password-confirm') return 'reset-password'
		if (step === 'consent') return undefined
		return step
	}
	// svelte-ignore state_referenced_locally
	let view = $state<AuthView>(
		viewFromStep(initialStep) ?? (promptMode === 'create' && canSignUp ? 'sign-up' : homeView),
	)
	let resetPasswordConfirm = $state(initialStep === 'reset-password-confirm')
	let resetPasswordHint = $state<string>()

	$effect(() => {
		if (!syncStep) return
		syncLocationStep(
			view === 'reset-password' && resetPasswordConfirm ? 'reset-password-confirm' : view === 'authenticated' ? 'consent' : view,
		)
	})

	// Keeps the view consistent with the session, as the reference's fool-proofing effect does.
	$effect(() => {
		if (view === 'authenticated') {
			if (session && session.loginRequired) view = 'sign-in'
			else if (!session) view = homeView
		} else if (view === 'welcome') {
			if (homeView !== 'welcome') view = homeView
		} else if (view === 'sign-up') {
			if (!canSignUp) view = homeView
		} else if (view === 'sign-in') {
			if (session && !session.loginRequired) view = 'authenticated'
		}
	})

	const showHome = () => (view = homeView)
	const showSignIn = () => {
		resetPasswordConfirm = false
		view = 'sign-in'
	}
	const showSignUp = canSignUp ? () => (view = 'sign-up') : undefined
</script>

{#if session && !session.loginRequired}
	{@render children(session)}
{:else if view === 'welcome'}
	<WelcomeView onSignIn={showSignIn} onSignUp={showSignUp} {onCancel} />
{:else if view === 'sign-up'}
	<SignUpView
		{rememberDefault}
		onBack={showHome}
		onValidateNewHandle={async (data) => {
			await auth.api.validateHandleAvailability(data as Parameters<typeof auth.api.validateHandleAvailability>[0])
		}}
		onDone={async (data) => {
			await auth.api.signUp(data)
			showHome()
		}}
	/>
{:else if view === 'reset-password'}
	<ResetPasswordView
		hint={resetPasswordHint}
		domains={availableUserDomains}
		initialView={resetPasswordConfirm ? 'confirm' : 'request'}
		onViewChange={(v) => (resetPasswordConfirm = v === 'confirm')}
		onResetPasswordRequest={async (data) => {
			await auth.api.initiatePasswordReset(data)
		}}
		onResetPasswordConfirm={async (data) => {
			await auth.api.confirmResetPassword(data)
		}}
		onBack={showSignIn}
	/>
{:else}
	<SignInView
		{disableRemember}
		{rememberDefault}
		{forcedIdentifier}
		{sessions}
		{session}
		setSession={auth.setSession}
		onSignIn={async (data) => {
			await auth.api.signIn(data)
		}}
		onSignUp={showSignUp}
		onBack={homeView === 'sign-in' ? onCancel : showHome}
		backLabel={homeView === 'sign-in' ? t('Cancel') : undefined}
		onForgotPassword={(hint) => {
			resetPasswordConfirm = false
			view = 'reset-password'
			resetPasswordHint = hint
		}}
	/>
{/if}
