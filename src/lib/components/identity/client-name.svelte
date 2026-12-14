<script lang="ts">
	import type { OAuthClientMetadata } from '@atproto/oauth-types'
	import UrlViewer from '$lib/components/utils/url-viewer.svelte'
	import { isConventionalOAuthClientId } from '$lib/oauth-client'

	// The reference's ClientName: a trusted client's own name, otherwise what its client id says about it. A client
	// id that does not follow the metadata convention shows in full, since one host can serve many clients.
	let {
		clientId,
		clientMetadata,
		clientTrusted,
		class: className,
	}: { clientId: string; clientMetadata: OAuthClientMetadata; clientTrusted: boolean; class?: string } = $props()

	const url = $derived.by(() => {
		try {
			return new URL(clientId)
		} catch {
			return null
		}
	})
	const simplified = $derived(isConventionalOAuthClientId(clientId))
</script>

{#if clientTrusted && clientMetadata.client_name}
	<span class={className}>{clientMetadata.client_name}</span>
{:else if url?.protocol === 'http:'}
	<span class={className}>An application on your device</span>
{:else if url?.protocol === 'https:'}
	<UrlViewer class={className} {url} proto={!simplified} host={true} path={!simplified} query={!simplified} hash={false} />
{:else}
	<span class={className}>{clientId}</span>
{/if}
