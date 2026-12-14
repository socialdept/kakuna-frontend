<script lang="ts">
	import type { CustomizationData, Session } from '@atproto/oauth-provider-api'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { Toaster } from '$lib/components/ui/toast'
	import { type AccountApp, setAccountApp } from '$lib/account-app.svelte'
	import { setCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'
	import { Notifications, setNotifications } from '$lib/notifications.svelte'
	import { Router, accountPath, setRouter } from '$lib/router.svelte'
	import { SessionState } from '$lib/session.svelte'
	import AccountIndex from '../routes/account/index.svelte'
	import ResetPassword from '../routes/account/reset-password.svelte'
	import SignIn from '../routes/account/sign-in.svelte'
	import SignUp from '../routes/account/sign-up.svelte'
	import About from '../routes/account/u/about.svelte'
	import Apps from '../routes/account/u/apps.svelte'
	import Devices from '../routes/account/u/devices.svelte'
	import Home from '../routes/account/u/home.svelte'
	import AccountLayout from '../routes/account/u/layout.svelte'
	import Manage from '../routes/account/u/manage.svelte'
	import NotFound from '../routes/not-found.svelte'

	// The reference's account-page entry and route tree: /account, /account/sign-in, /account/sign-up,
	// /account/reset-password and /account/u/:id with home, manage, devices, apps and about.
	let {
		customization,
		sessions,
		forcedIdentifier,
		isPopup = false,
		leave,
	}: {
		customization: CustomizationData
		sessions: Session[]
		forcedIdentifier?: string
		isPopup?: boolean
		leave?: () => void
	} = $props()

	// svelte-ignore state_referenced_locally
	setCustomization(customization)
	const router = setRouter(new Router())
	// svelte-ignore state_referenced_locally
	const initial = forcedIdentifier
		? sessions.find((s) => s.account.handle === forcedIdentifier || s.account.did === forcedIdentifier)
		: sessions.length === 1
			? sessions[0]
			: undefined
	// svelte-ignore state_referenced_locally
	const auth = new SessionState(sessions, initial?.account.did)
	// svelte-ignore state_referenced_locally
	const app: AccountApp = {
		auth,
		canSignUp: Boolean(customization.availableUserDomains?.length) && !forcedIdentifier,
		canSwitchAccounts: !forcedIdentifier,
		disableRemember: isPopup,
		forcedIdentifier,
		leave,
	}
	setAccountApp(app)
	const notifications = setNotifications(new Notifications())

	type Route =
		| { name: 'index' | 'sign-in' | 'sign-up' | 'reset-password' | 'not-found' }
		| { name: 'account'; id: string; sub: '' | 'manage' | 'devices' | 'apps' | 'about' }

	const route = $derived.by((): Route => {
		const path = router.path.replace(/\/+$/, '') || '/'
		if (path === '/account') return { name: 'index' }
		if (path === '/account/sign-in') return { name: 'sign-in' }
		if (path === '/account/sign-up') return { name: 'sign-up' }
		if (path === '/account/reset-password') return { name: 'reset-password' }
		const m = path.match(/^\/account\/u\/([^/]+)(?:\/(manage|devices|apps|about))?$/)
		if (m) return { name: 'account', id: decodeURIComponent(m[1]), sub: (m[2] ?? '') as '' }
		return { name: 'not-found' }
	})

	const visible = $derived(
		forcedIdentifier
			? auth.sessions.filter((s) => s.account.handle === forcedIdentifier || s.account.did === forcedIdentifier)
			: auth.sessions,
	)
	const accountSession = $derived(
		route.name === 'account'
			? visible.find((s) => s.account.handle === route.id || s.account.did === route.id)
			: undefined,
	)

	// The reference's beforeLoad guards.
	$effect(() => {
		if (route.name === 'index') {
			const current = auth.session
			if (current && !current.loginRequired) router.navigate(accountPath(current.account), { replace: true })
			else if (visible.length > 0 || !app.canSwitchAccounts || !app.canSignUp)
				router.navigate('/account/sign-in', { replace: true })
		} else if (route.name === 'sign-up' && !app.canSignUp) {
			router.navigate('/account/sign-in', { replace: true })
		} else if (route.name === 'account' && (!accountSession || accountSession.loginRequired)) {
			router.navigate('/account', { replace: true })
		}
	})

	// The open account is the selected session, so the API sends its token.
	$effect(() => {
		if (accountSession && !accountSession.loginRequired && auth.current !== accountSession.account.did)
			auth.setSession(accountSession)
	})
</script>

{#if auth.fatal}
	<AuthShell title={t('An error occurred')}>
		<ErrorNotice error={auth.fatal} />
	</AuthShell>
{:else if route.name === 'index'}
	<AccountIndex />
{:else if route.name === 'sign-in'}
	<SignIn />
{:else if route.name === 'sign-up'}
	<SignUp />
{:else if route.name === 'reset-password'}
	<ResetPassword />
{:else if route.name === 'account'}
	{#if accountSession && !accountSession.loginRequired}
		{#key accountSession.account.did}
			<AccountLayout session={accountSession}>
				{#if route.sub === ''}<Home />
				{:else if route.sub === 'manage'}<Manage />
				{:else if route.sub === 'devices'}<Devices />
				{:else if route.sub === 'apps'}<Apps />
				{:else}<About />{/if}
			</AccountLayout>
		{/key}
	{/if}
{:else}
	<NotFound />
{/if}

<Toaster {notifications} />
