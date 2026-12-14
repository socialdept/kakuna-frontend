<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<div bind:this={ref} data-slot="empty-header" class={cn('flex max-w-sm flex-col items-center gap-2', className)} {...rest}>{@render children?.()}</div>
