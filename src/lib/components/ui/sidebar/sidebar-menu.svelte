<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<ul bind:this={ref} data-slot="sidebar-menu" data-sidebar="menu" class={cn('flex w-full min-w-0 flex-col gap-0', className)} {...rest}>{@render children?.()}</ul>
