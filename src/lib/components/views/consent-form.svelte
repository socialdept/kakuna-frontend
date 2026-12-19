<script lang="ts" module>
	import { AccountPermission } from '@atproto/oauth-scopes'

	const acknowledgeFieldName = 'acknowledge'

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
	import type { Snippet } from 'svelte'
	import { AsyncAction } from '$lib/async-action.svelte'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import CheckboxField from '$lib/components/forms/fields/checkbox-field.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import ClientAvatar from '$lib/components/identity/client-avatar.svelte'
	import ClientName from '$lib/components/identity/client-name.svelte'
	import DescriptionCard from '$lib/components/utils/description-card.svelte'
	import ScopeDescription from '$lib/components/utils/scope/scope-description.svelte'
	import type { PermissionSets, SpaceHandles, Spaces } from '$lib/authorize-data'
	import { t } from '$lib/i18n.svelte'
	import { hasDangerousPermissions } from '$lib/permission-level'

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

	// Any access ScopeDescription marks as dangerous, whatever makes it so, is acknowledged once, with a box that
	// keeps Authorize disabled until it is ticked. Both rate the same inputs through permissionLevels.
	const needsAcknowledgment = $derived(
		scope ? hasDangerousPermissions(scope, { clientTrusted, clientFirstParty }, { spaces, spaceHandles, userDid }) : false,
	)
	let acknowledged = $state(false)
</script>

<FormShell
	{onBack}
	onValues={(values) => {
		// Clear a previous rejection error as soon as the user changes anything.
		action.reset()
		acknowledged = values[acknowledgeFieldName] != null
	}}
	loading={action.loading}
	submittable={!needsAcknowledgment || acknowledged}
	submitLabel={t('Authorize', undefined, 'OAuthConsent')}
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
			}}>{t('Deny access', undefined, 'OAuthConsent')}</ActionButton
		>
	{/snippet}

	<DescriptionCard
		titleText={clientMetadata.client_name || clientId}
		description={!scope || scope === 'atproto'
			? t('wants to uniquely identify you through your account')
			: t('wants to access your account')}
		hint={t('Technical details')}
	>
		{#snippet image()}<ClientAvatar {clientId} {clientMetadata} {clientTrusted} />{/snippet}
		{#snippet title()}<ClientName {clientId} {clientMetadata} {clientTrusted} />{/snippet}
		<p>{t('This application identifies itself as:')}</p>
		<pre class="bg-muted mt-2 overflow-x-auto rounded border p-2 text-sm break-all whitespace-pre-wrap">{clientId}</pre>
		{#if scope}
			<p class="mt-4">
				{t('This application is requesting the following permissions (scopes) to access your account:')}
			</p>
			<pre class="bg-muted mt-2 overflow-x-auto rounded border p-2 text-sm break-all whitespace-pre-wrap">{scope}</pre>
		{/if}
	</DescriptionCard>

	<ScopeDescription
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

	{#if needsAcknowledgment}
		<CheckboxField name={acknowledgeFieldName} label={t('I trust this app with sensitive access to my account')} />
	{/if}

	<!-- One short line that carries the two links. Each is styled only when the client published a URL for it. -->
	<p class="text-muted-foreground text-sm leading-snug">
		<Trans
			message="Subject to the app's <0>terms of service</0> and <1>privacy policy</1>."
			components={{ 0: tosLink, 1: policyLink }}
		/>
	</p>
</FormShell>

{#snippet tosLink(children: Snippet)}
	<!-- svelte-ignore a11y_no_redundant_roles (without a URL the anchor has no href, and still reads as a link) -->
	<a
		role="link"
		href={clientMetadata.tos_uri}
		rel="nofollow noopener"
		target="_blank"
		class={clientMetadata.tos_uri ? 'text-foreground underline' : undefined}>{@render children()}</a
	>
{/snippet}

{#snippet policyLink(children: Snippet)}
	<!-- svelte-ignore a11y_no_redundant_roles -->
	<a
		role="link"
		href={clientMetadata.policy_uri}
		rel="nofollow noopener"
		target="_blank"
		class={clientMetadata.policy_uri ? 'text-foreground underline' : undefined}>{@render children()}</a
	>
{/snippet}
