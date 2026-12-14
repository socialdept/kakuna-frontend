<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<li bind:this={ref} data-slot="sidebar-menu-item" data-sidebar="menu-item" class={cn('group/menu-item relative', className)} {...rest}>{@render children?.()}</li>
