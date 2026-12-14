<script lang="ts">
	import CircleQuestionMarkIcon from '@lucide/svelte/icons/circle-question-mark'
	import GlobeIcon from '@lucide/svelte/icons/globe'
	import HouseIcon from '@lucide/svelte/icons/house'
	import MonitorSmartphoneIcon from '@lucide/svelte/icons/monitor-smartphone'
	import UserIcon from '@lucide/svelte/icons/user'
	import type { Session } from '@atproto/oauth-provider-api'
	import type { Snippet } from 'svelte'
	import AccountShell from '$lib/components/layouts/account-shell.svelte'
	import type { AccountShellLink } from '$lib/components/layouts/account-shell-links'
	import { getAccountApp, setAuthenticatedSession } from '$lib/account-app.svelte'
	import { t } from '$lib/i18n.svelte'
	import { accountPath } from '$lib/router.svelte'

	// The reference's /account/u/:id frame: the session the URL names and the shell every sub-page renders into.
	// pages/account.svelte guards it, so `session` is always a usable session.
	let { session, children }: { session: Session; children: Snippet } = $props()

	const app = getAccountApp()
	setAuthenticatedSession({
		get session() {
			return session
		},
		get account() {
			return session.account
		},
		get sessions() {
			return app.auth.sessions
		},
		get api() {
			return app.auth.api
		},
		get canSwitchAccounts() {
			return app.canSwitchAccounts
		},
	})

	// links[0] is the account home.
	const links = $derived<AccountShellLink[]>([
		{ href: accountPath(session.account), Icon: HouseIcon, title: t('Home') },
		{
			href: accountPath(session.account, 'manage'),
			Icon: UserIcon,
			title: t('Account'),
			description: t('Manage your account'),
		},
		{
			href: accountPath(session.account, 'devices'),
			Icon: MonitorSmartphoneIcon,
			title: t('Devices'),
			description: t('Manage your active sessions'),
		},
		{
			href: accountPath(session.account, 'apps'),
			Icon: GlobeIcon,
			title: t('Apps'),
			description: t('Manage applications that have access to your account'),
		},
		{
			href: accountPath(session.account, 'about'),
			Icon: CircleQuestionMarkIcon,
			title: t('About'),
			description: t('What is an Atmosphere Account?'),
		},
	])
</script>

<AccountShell title={t('My Atmosphere Account')} base={links[0]} {links}>
	{@render children()}
</AccountShell>
