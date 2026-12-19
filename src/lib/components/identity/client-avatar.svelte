<script lang="ts">
	import AppWindowIcon from '@lucide/svelte/icons/app-window'
	import type { OAuthClientMetadata } from '$lib/oauth-client'
	import { cn } from '$lib/utils'

	// The reference's ClientAvatar. A client-supplied logo is only shown for clients the provider trusts.
	let {
		clientId,
		clientMetadata,
		clientTrusted,
		class: className,
	}: { clientId: string; clientMetadata: OAuthClientMetadata; clientTrusted: boolean; class?: string } = $props()

	const src = $derived(clientTrusted ? clientMetadata.logo_uri : undefined)
	const alt = $derived(clientMetadata.client_name || clientId)

	let loaded = $state(false)
	$effect(() => {
		loaded = false
		if (!src) return
		const img = new Image()
		img.onload = () => (loaded = true)
		img.src = src
		return () => (img.onload = null)
	})
</script>

<span
	data-slot="avatar"
	aria-hidden="true"
	class={cn(
		'group/avatar after:border-border relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:mix-blend-darken dark:after:mix-blend-lighten',
		'size-9 rounded-full',
		className,
	)}
>
	{#if src && loaded}
		<img data-slot="avatar-image" {src} {alt} class="aspect-square size-full rounded-full object-contain" />
	{:else}
		<!-- Neutral, like the disc of every permission row it heads: on the consent screen color means severity, and a
			filled info disc read as a notice. -->
		<span
			data-slot="avatar-fallback"
			class="text-foreground flex size-full items-center justify-center rounded-full bg-transparent text-sm"
		>
			<AppWindowIcon />
		</span>
	{/if}
</span>
