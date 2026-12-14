<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { tv } from 'tailwind-variants'
	import { cn, type WithElementRef } from '$lib/utils'

	const emptyMediaVariants = tv({
		base: 'mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
		variants: {
			variant: {
				default: 'bg-transparent',
				icon: "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
			},
		},
		defaultVariants: { variant: 'default' },
	})

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		children,
		...rest
	}: WithElementRef<HTMLAttributes<HTMLDivElement>> & { variant?: 'default' | 'icon' } = $props()
</script>

<div bind:this={ref} data-slot="empty-icon" data-variant={variant} class={cn(emptyMediaVariants({ variant }), className)} {...rest}>
	{@render children?.()}
</div>
