<script lang="ts">
	import type { Account, Session } from '@atproto/oauth-provider-api'
	import SignInView from '$lib/components/views/sign-in-view.svelte'
	import { getAccountApp } from '$lib/account-app.svelte'
	import { accountPath, getRouter } from '$lib/router.svelte'

	// The reference's /account/sign-in: a remembered session goes straight in, anything else confirms its password.
	const router = getRouter()
	const { auth, canSignUp, disableRemember, forcedIdentifier, leave } = getAccountApp()

	let pending = $state<Session | null>(null)

	const goToAccount = (account: Pick<Account, 'did' | 'handle'>) => router.navigate(accountPath(account), { replace: true })
</script>

<SignInView
	{disableRemember}
	rememberDefault={true}
	{forcedIdentifier}
	sessions={auth.sessions}
	session={pending}
	setSession={(next) => {
		if (next?.loginRequired) pending = next
		else if (next) goToAccount(next.account)
		else pending = null
	}}
	onSignIn={async (data) => {
		const { account } = await auth.api.signIn(data)
		goToAccount(account)
	}}
	onSignUp={canSignUp ? () => router.navigate('/account/sign-up') : undefined}
	onForgotPassword={(email) =>
		router.navigate(`/account/reset-password${email ? `?email=${encodeURIComponent(email)}` : ''}`)}
	onBack={pending ? undefined : leave}
/>
