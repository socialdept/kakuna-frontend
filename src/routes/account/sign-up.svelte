<script lang="ts">
	import SignUpView from '$lib/components/views/sign-up-view.svelte'
	import { getAccountApp } from '$lib/account-app.svelte'
	import { accountPath, getRouter } from '$lib/router.svelte'

	// The reference's /account/sign-up: signing up starts a session, so it goes straight to the new account.
	const router = getRouter()
	const { auth } = getAccountApp()
</script>

<SignUpView
	rememberDefault={true}
	onValidateNewHandle={async (data) => {
		await auth.api.validateHandleAvailability(data as Parameters<typeof auth.api.validateHandleAvailability>[0])
	}}
	onBack={() => router.navigate('/account/sign-in')}
	onDone={async (data) => {
		const { account } = await auth.api.signUp(data)
		router.navigate(accountPath(account), { replace: true })
	}}
/>
