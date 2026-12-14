<script lang="ts">
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'

	// The reference's Avatar, AvatarImage and AvatarFallback in one: the image once it has loaded, the fallback
	// until then or when it fails.
	let {
		src,
		alt,
		size = 'default',
		class: className,
		fallback,
		badge,
	}: {
		src?: string
		alt: string
		size?: 'default' | 'sm' | 'lg'
		class?: string
		fallback?: Snippet
		badge?: Snippet
	} = $props()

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
	data-size={size}
	class={cn(
		'group/avatar after:border-border relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten',
		className,
	)}
>
	{#if src && loaded}
		<img data-slot="avatar-image" {src} {alt} class="aspect-square size-full rounded-full object-cover" />
	{:else}
		<span
			data-slot="avatar-fallback"
			class="bg-muted text-muted-foreground flex size-full items-center justify-center rounded-full text-sm group-data-[size=sm]/avatar:text-xs"
		>
			{@render fallback?.()}
		</span>
	{/if}
	{@render badge?.()}
</span>
