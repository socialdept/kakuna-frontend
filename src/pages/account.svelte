<script lang="ts">
	import type { CustomizationData, Session } from '@atproto/oauth-provider-api'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import { actionRow } from '$lib/components/forms/form-shell.svelte'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import Authenticate from '$lib/components/views/authenticate.svelte'
	import { setCustomization } from '$lib/customization'
	import { SessionState } from '$lib/session.svelte'

	// The account pages: the same sign-in flow as the authorization page, then the account itself. Only sign-in is
	// built so far, so a signed-in session shows a placeholder.
	let {
		customization,
		sessions,
		forcedIdentifier,
	}: { customization: CustomizationData; sessions: Session[]; forcedIdentifier?: string } = $props()

	// svelte-ignore state_referenced_locally
	setCustomization(customization)
	// svelte-ignore state_referenced_locally
	const auth = new SessionState(sessions, sessions.length === 1 ? sessions[0].account.did : undefined)
</script>

{#if auth.fatal}
	<AuthShell title="An error occurred">
		<ErrorNotice error={auth.fatal} />
	</AuthShell>
{:else}
	<Authenticate state={auth} {forcedIdentifier} rememberDefault={true} syncStep={false}>
		{#snippet children(session)}
			<AuthShell title="My Atmosphere Account">
				<p class="text-muted-foreground text-center">
					Signed in as {session.account.handle ?? session.account.did}. This page is not built yet.
				</p>
				<div class={['mt-6', actionRow]}>
					<ActionButton variant="secondary" action={async () => { await auth.api.signOut({ did: session.account.did }) }}>Sign out</ActionButton>
					<ActionButton variant="secondary" onclick={() => auth.setSession(null)}>Switch account</ActionButton>
				</div>
			</AuthShell>
		{/snippet}
	</Authenticate>
{/if}
