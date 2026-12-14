<script lang="ts" module>
	import { AccountPermission, listSpacePermissions } from '@atproto/oauth-scopes'

	const isTransitionScope = (scope: string) => scope.startsWith('transition:')

	function isAccountEmailScope(scope: string): boolean {
		const parsed = AccountPermission.fromString(scope)
		return parsed ? parsed.matches({ attr: 'email', action: 'read' }) : false
	}

	function stripAccountEmailScope(scope?: string): string | undefined {
		return scope
			?.split(' ')
			.filter((s) => !isAccountEmailScope(s))
			.join(' ')
	}
</script>

<script lang="ts">
	import type { OAuthClientMetadata } from '@atproto/oauth-types'
	import { AsyncAction } from '$lib/async-action.svelte'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import ClientAvatar from '$lib/components/identity/client-avatar.svelte'
	import ClientName from '$lib/components/identity/client-name.svelte'
	import DescriptionCard from '$lib/components/utils/description-card.svelte'
	import ScopeDescription from '$lib/components/utils/scope/scope-description.svelte'
	import type { PermissionSets, SpaceHandles, Spaces } from '$lib/authorize-data'
	import { buildSpaceAccessRows, highestSpaceAccessLevel } from '$lib/space-access'

	// The reference's ConsentForm: who is asking, what for, and Authorize or Deny access. When the scope is granular
	// the user can leave out access to their email address.
	let {
		clientId,
		clientMetadata,
		clientTrusted,
		clientFirstParty,
		permissionSets,
		spaces,
		spaceHandles,
		userDid,
		scope,
		onConsent,
		onReject,
		onBack,
	}: {
		clientId: string
		clientMetadata: OAuthClientMetadata
		clientTrusted: boolean
		clientFirstParty: boolean
		permissionSets: PermissionSets
		spaces: Spaces
		spaceHandles: SpaceHandles
		userDid: string
		scope?: string
		onConsent: (data: { scope?: string }) => void | PromiseLike<void>
		onReject: () => void | PromiseLike<void>
		onBack?: () => void
	} = $props()

	const action = new AsyncAction(() => onReject())

	// The email scope can only be left out under the granular scope system.
	const canUnsetEmail = $derived(!scope?.split(' ').some(isTransitionScope))
	let allowEmail = $state(true)

	// Access to every space on the network turns the submit button destructive, on top of the warning.
	const universalSpaceAccess = $derived(
		scope ? highestSpaceAccessLevel(buildSpaceAccessRows(listSpacePermissions(scope))) === 'universal' : false,
	)
</script>

<FormShell
	{onBack}
	onValues={() => action.reset()}
	loading={action.loading}
	submitLabel="Authorize"
	submitVariant={universalSpaceAccess ? 'destructive' : 'default'}
	handler={() => onConsent({ scope: canUnsetEmail && !allowEmail ? stripAccountEmailScope(scope) : scope })}
>
	{#snippet actions()}
		<ActionButton
			type="button"
			variant="secondary"
			disabled={action.loading}
			onclick={(event) => {
				event.preventDefault()
				void action.run()
			}}>Deny access</ActionButton
		>
	{/snippet}

	<DescriptionCard
		titleText={clientMetadata.client_name || clientId}
		description={!scope || scope === 'atproto'
			? 'wants to uniquely identify you through your account'
			: 'wants to access your account'}
		hint="Technical details"
	>
		{#snippet image()}<ClientAvatar {clientId} {clientMetadata} {clientTrusted} />{/snippet}
		{#snippet title()}<ClientName {clientId} {clientMetadata} {clientTrusted} />{/snippet}
		<p>This application identifies itself as:</p>
		<pre class="bg-muted mt-2 overflow-x-auto rounded border p-2 text-sm break-all whitespace-pre-wrap">{clientId}</pre>
		{#if scope}
			<p class="mt-4">This application is requesting the following permissions (scopes) to access your account:</p>
			<pre class="bg-muted mt-2 overflow-x-auto rounded border p-2 text-sm break-all whitespace-pre-wrap">{scope}</pre>
		{/if}
	</DescriptionCard>

	<ScopeDescription
		consent
		{scope}
		{permissionSets}
		{spaces}
		{spaceHandles}
		{userDid}
		{clientTrusted}
		{clientFirstParty}
		allowEmail={canUnsetEmail ? allowEmail : true}
		onAllowEmail={canUnsetEmail ? (next: boolean) => (allowEmail = next) : undefined}
	/>

	<!-- One short line that carries the two links. Each is styled only when the client published a URL for it. -->
	<p class="text-muted-foreground text-sm leading-snug">
		Subject to the app's
		<!-- svelte-ignore a11y_no_redundant_roles (without a URL the anchor has no href, and still reads as a link) -->
		<a
			role="link"
			href={clientMetadata.tos_uri}
			rel="nofollow noopener"
			target="_blank"
			class={clientMetadata.tos_uri ? 'text-foreground underline' : undefined}>terms of service</a
		>
		and
		<!-- svelte-ignore a11y_no_redundant_roles -->
		<a
			role="link"
			href={clientMetadata.policy_uri}
			rel="nofollow noopener"
			target="_blank"
			class={clientMetadata.policy_uri ? 'text-foreground underline' : undefined}>privacy policy</a
		>.
	</p>
</FormShell>
