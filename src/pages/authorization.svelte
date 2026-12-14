<script lang="ts">
	import type { CustomizationData, Session } from '@atproto/oauth-provider-api'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import Authenticate from '$lib/components/views/authenticate.svelte'
	import type { AuthorizeData } from '$lib/authorize-data'
	import { setCustomization } from '$lib/customization'
	import { SessionState } from '$lib/session.svelte'

	let {
		customization,
		authorizeData,
		sessions,
	}: { customization: CustomizationData; authorizeData: AuthorizeData; sessions: Session[] } = $props()

	// svelte-ignore state_referenced_locally
	setCustomization(customization)
	// svelte-ignore state_referenced_locally
	const auth = new SessionState(sessions, authorizeData.selectedDid, authorizeData.uiLocales?.split(' ')[0] ?? 'en')
	// svelte-ignore state_referenced_locally
	const loginHint = authorizeData.loginHint || undefined

	async function reject() {
		const { url } = await auth.api.reject()
		window.location.replace(url)
	}
</script>

{#if auth.fatal}
	<AuthShell title="An error occurred">
		<ErrorNotice error={auth.fatal} />
	</AuthShell>
{:else}
	<Authenticate
		state={auth}
		forcedIdentifier={loginHint}
		promptMode={authorizeData.promptMode}
		disableRemember={false}
		rememberDefault={false}
		onCancel={reject}
	>
		{#snippet children(session)}
			<AuthShell title="Authorize">
				<p class="text-muted-foreground text-center">Signed in as {session.account.handle ?? session.account.did}. This page is not built yet.</p>
			</AuthShell>
		{/snippet}
	</Authenticate>
{/if}
