<script lang="ts">
	import { type OAuthClientMetadata, isConventionalOAuthClientId } from '$lib/oauth-client'
	import { t } from '$lib/i18n.svelte'
	import UrlViewer from '$lib/components/utils/url-viewer.svelte'

	// The reference's ClientName. A trusted client goes by its own name. Others go by their client ID, shown as the
	// host alone when it follows the /oauth-client-metadata.json convention, since one host can serve many clients.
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
	<span class={className}>{t('An application on your device')}</span>
{:else if url?.protocol === 'https:'}
	<UrlViewer class={className} {url} proto={!simplified} host={true} path={!simplified} query={!simplified} hash={false} />
{:else}
	<span class={className}>{clientId}</span>
{/if}
