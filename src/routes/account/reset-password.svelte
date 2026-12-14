<script lang="ts">
	import ResetPasswordView from '$lib/components/views/reset-password-view.svelte'
	import { getAccountApp } from '$lib/account-app.svelte'
	import { getCustomization } from '$lib/customization'
	import { getRouter } from '$lib/router.svelte'

	// The reference's /account/reset-password. It is reached from the sign-in form, which passes the typed address as
	// ?email=, and by direct link, so Back returns to the previous page, or to /account when there is none.
	const router = getRouter()
	const { auth } = getAccountApp()
	const { availableUserDomains } = getCustomization()
	const email = router.search.get('email') ?? undefined
</script>

<ResetPasswordView
	hint={email}
	domains={availableUserDomains}
	onResetPasswordRequest={async (data) => {
		await auth.api.initiatePasswordReset(data)
	}}
	onResetPasswordConfirm={async (data) => {
		await auth.api.confirmResetPassword(data)
	}}
	onBack={() => {
		if (window.history.length > 1) window.history.back()
		else router.navigate('/account', { replace: true })
	}}
/>
