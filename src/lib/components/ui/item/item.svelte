<script lang="ts" module>
	import { type VariantProps, tv } from 'tailwind-variants'

	export const itemVariants = tv({
		base: 'group/item flex w-full flex-wrap items-center rounded-lg border text-sm transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors [a]:hover:bg-muted',
		variants: {
			variant: { default: 'border-transparent', outline: 'border-border', muted: 'border-transparent bg-muted/50' },
			size: {
				default: 'gap-2.5 px-3 py-2.5',
				sm: 'gap-2.5 px-3 py-2.5',
				xs: 'gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0',
			},
		},
		defaultVariants: { variant: 'default', size: 'default' },
	})

	export type ItemVariant = VariantProps<typeof itemVariants>['variant']
	export type ItemSize = VariantProps<typeof itemVariants>['size']
</script>

<script lang="ts">
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'

	// The reference renders Item as a <button> for a choice row, which keeps the whole row keyboard focusable.
	let {
		element = 'div',
		variant = 'default',
		size = 'default',
		class: className,
		children,
		...rest
	}: {
		element?: 'div' | 'button' | 'a'
		variant?: ItemVariant
		size?: ItemSize
		class?: string
		children?: Snippet
		// The attributes of whichever element it renders as.
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		[attribute: string]: any
	} = $props()
</script>

<svelte:element
	this={element}
	data-slot="item"
	data-variant={variant}
	data-size={size}
	type={element === 'button' ? (rest.type ?? 'button') : undefined}
	class={cn(itemVariants({ variant, size }), className)}
	{...rest}
>
	{@render children?.()}
</svelte:element>
