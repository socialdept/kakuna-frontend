<script lang="ts">
	import type { Account } from '@atproto/oauth-provider-api'
	import type { OAuthClientMetadata } from '@atproto/oauth-types'
	import AccountIdentifier from '$lib/components/identity/account-identifier.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import type { PermissionSets, SpaceHandles, Spaces } from '$lib/authorize-data'
	import { t } from '$lib/i18n.svelte'
	import ConsentForm from './consent-form.svelte'

	// The reference's ConsentView. Two rem wider than the other auth cards: the scope rows carry a description and a
	// trailing control, and at 26rem the terms line wraps.
	let {
		account,
		...rest
	}: {
		clientId: string
		clientMetadata: OAuthClientMetadata
		clientTrusted: boolean
		clientFirstParty: boolean
		permissionSets: PermissionSets
		spaces: Spaces
		spaceHandles: SpaceHandles
		account: Account
		scope?: string
		onConsent: (data: { scope?: string }) => void | PromiseLike<void>
		onReject: () => void | PromiseLike<void>
		onBack?: () => void
	} = $props()
</script>

<AuthShell class="max-w-[28rem]" title={t('Authorize', undefined, 'OAuthConsent')}>
	{#snippet subtitle()}
		{t('Grant access to your account:')}
		<AccountIdentifier {account} class="text-foreground mt-1 block font-medium" />
	{/snippet}
	<ConsentForm {...rest} userDid={account.did} />
</AuthShell>
