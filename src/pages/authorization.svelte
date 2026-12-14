<script lang="ts">
	import type { CustomizationData, Session } from '@atproto/oauth-provider-api'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { Toaster } from '$lib/components/ui/toast'
	import Authenticate from '$lib/components/views/authenticate.svelte'
	import ConsentView from '$lib/components/views/consent-view.svelte'
	import ReactivateAccountView from '$lib/components/views/reactivate-account-view.svelte'
	import RedirectingView from '$lib/components/views/redirecting-view.svelte'
	import type { AuthorizeData } from '$lib/authorize-data'
	import { setCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'
	import { Notifications, setNotifications } from '$lib/notifications.svelte'
	import { SessionState } from '$lib/session.svelte'
	import { sleep } from '$lib/util'

	// The reference's authorization page App: sign in, reactivate a deactivated account, consent, then redirect back
	// to the app. No router, so no step of it becomes a browser navigation.
	let {
		customization,
		authorizeData,
		sessions,
	}: { customization: CustomizationData; authorizeData: AuthorizeData; sessions: Session[] } = $props()

	// svelte-ignore state_referenced_locally
	setCustomization(customization)
	const notifications = setNotifications(new Notifications())
	// svelte-ignore state_referenced_locally
	const auth = new SessionState(sessions, authorizeData.selectedDid)
	// svelte-ignore state_referenced_locally
	const loginHint = authorizeData.loginHint || undefined

	let redirectUrl = $state<string>()
	let rejected = $state(false)

	// The client processes the response once, so the navigation is done with replace and a link only appears
	// afterwards, as a fallback. The short wait first avoids browsers blocking the redirect
	// (bluesky-social/atproto#5077).
	async function initiateRedirect(url: string, isRejected: boolean) {
		await sleep(500)
		window.location.replace(url)
		await sleep(100)
		redirectUrl = url
		rejected = isRejected
	}

	async function consentAndRedirect({ scope }: { scope?: string }) {
		try {
			const { url } = await auth.api.consent(auth.session!.account.did, scope)
			await initiateRedirect(url, false)
		} catch (err) {
			notifications.notifyError(err)
			throw err
		}
	}

	async function rejectAndRedirect() {
		try {
			const { url } = await auth.api.reject()
			await initiateRedirect(url, true)
		} catch (err) {
			notifications.notifyError(err)
			throw err
		}
	}

	async function reactivate(did: Session['account']['did']) {
		try {
			await auth.api.reactivateAccount({ did })
			notifications.notify({
				title: t('Account reactivated'),
				description: t('Your account has been successfully reactivated.'),
			})
		} catch (err) {
			notifications.notifyError(err)
		}
	}
</script>

{#if auth.fatal}
	<AuthShell title={t('An error occurred')}>
		<ErrorNotice error={auth.fatal} />
	</AuthShell>
{:else if redirectUrl}
	<RedirectingView title={rejected ? t('Sign-in canceled') : t('Sign-in complete')} {redirectUrl} redirectMode="replace" />
{:else}
	<Authenticate
		state={auth}
		forcedIdentifier={loginHint}
		promptMode={authorizeData.promptMode}
		disableRemember={false}
		rememberDefault={false}
		onCancel={rejectAndRedirect}
	>
		{#snippet children(session)}
			{#if session.account.deactivated}
				<!-- With a login hint, cancelling rejects the request. Otherwise it goes back to choosing an account. -->
				<ReactivateAccountView
					account={session.account}
					onCancel={loginHint ? rejectAndRedirect : () => auth.setSession(null)}
					onReactivate={() => reactivate(session.account.did)}
				/>
			{:else}
				<ConsentView
					clientId={authorizeData.clientId}
					clientMetadata={authorizeData.clientMetadata}
					clientTrusted={authorizeData.clientTrusted}
					clientFirstParty={authorizeData.clientFirstParty}
					permissionSets={authorizeData.permissionSets ?? {}}
					spaces={authorizeData.spaces ?? {}}
					spaceHandles={authorizeData.spaceHandles ?? {}}
					account={session.account}
					scope={authorizeData.scope}
					onConsent={consentAndRedirect}
					onReject={rejectAndRedirect}
					onBack={loginHint ? undefined : () => auth.setSession(null)}
				/>
			{/if}
		{/snippet}
	</Authenticate>
{/if}

<Toaster {notifications} />
