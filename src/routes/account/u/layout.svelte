<script lang="ts">
	import type { Session } from '@atproto/oauth-provider-api'
	import type { Snippet } from 'svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { getAccountApp, setAuthenticatedSession } from '$lib/account-app.svelte'
	import { accountPath } from '$lib/router.svelte'

	// The reference's /account/u/:id frame. pages/account.svelte guards it, so `session` is always a usable session.
	// Placeholder frame until the account shell is ported.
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
</script>

<AuthShell title="My Atmosphere Account">
	<nav class="mb-6 flex flex-wrap justify-center gap-3 text-sm underline underline-offset-4">
		<a href={accountPath(session.account)}>Home</a>
		<a href={accountPath(session.account, 'manage')}>Account</a>
		<a href={accountPath(session.account, 'devices')}>Devices</a>
		<a href={accountPath(session.account, 'apps')}>Apps</a>
		<a href={accountPath(session.account, 'about')}>About</a>
	</nav>
	{@render children()}
</AuthShell>
