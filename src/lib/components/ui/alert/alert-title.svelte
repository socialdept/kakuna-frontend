<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLAttributes<HTMLElement>> = $props()
</script>

<div bind:this={ref} data-slot="alert-title" class={cn('[&_a]:hover:text-foreground font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3', className)} {...rest}>{@render children?.()}</div>
