<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<div bind:this={ref} data-slot="sidebar-group-content" data-sidebar="group-content" class={cn('w-full text-sm', className)} {...rest}>{@render children?.()}</div>
