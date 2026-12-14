<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		children,
		...rest
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props()
</script>

<div
	bind:this={ref}
	data-slot="card-footer"
	class={cn('bg-muted/50 flex items-center rounded-b-xl border-t p-(--card-spacing)', className)}
	{...rest}
>
	{@render children?.()}
</div>
