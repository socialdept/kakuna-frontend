<script lang="ts">
	import WelcomeView from '$lib/components/views/welcome-view.svelte'
	import { getAccountApp } from '$lib/account-app.svelte'
	import { getRouter } from '$lib/router.svelte'

	// The reference's /account: pages/account.svelte sends a signed-in device to its account and a device with nothing
	// to choose to sign-in, so this only renders when signing up is the other option.
	const router = getRouter()
	const { leave } = getAccountApp()
</script>

<WelcomeView
	onSignIn={() => router.navigate('/account/sign-in')}
	onSignUp={() => router.navigate('/account/sign-up')}
	onCancel={leave}
/>
