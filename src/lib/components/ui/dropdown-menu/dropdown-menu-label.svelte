<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<div bind:this={ref} data-slot="dropdown-menu-label" class={cn('text-muted-foreground px-1.5 py-1 text-xs font-medium data-inset:pl-7', className)} {...rest}>{@render children?.()}</div>
