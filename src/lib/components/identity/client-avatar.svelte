<script lang="ts">
	import InfoIcon from '@lucide/svelte/icons/info'
	import type { OAuthClientMetadata } from '@atproto/oauth-types'
	import { cn } from '$lib/utils'

	// The reference's ClientAvatar. A client's own logo shows only for clients the PDS trusts. The classes are the
	// reference's Avatar, AvatarImage and AvatarFallback with its overrides merged in.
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
		'-ml-1 size-8 rounded-none',
		className,
	)}
>
	{#if src && loaded}
		<img data-slot="avatar-image" {src} {alt} class="aspect-square size-full rounded-full object-contain" />
	{:else}
		<span
			data-slot="avatar-fallback"
			class="bg-primary text-primary-foreground flex size-full items-center justify-center rounded-full text-sm"
		>
			<InfoIcon class="size-4" />
		</span>
	{/if}
</span>
