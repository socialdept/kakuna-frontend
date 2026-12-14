<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<div bind:this={ref} data-slot="skeleton" class={cn('bg-muted animate-pulse rounded-md', className)} {...rest}>{@render children?.()}</div>
