<script lang="ts" module>
	import { tv, type VariantProps } from 'tailwind-variants'

	export const sidebarMenuButtonVariants = tv({
		base: 'peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm ring-sidebar-ring outline-hidden transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate',
		variants: {
			variant: {
				default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
				outline:
					'bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]',
			},
			size: {
				default: 'h-8 text-sm',
				sm: 'h-7 text-xs',
				lg: 'h-12 text-sm group-data-[collapsible=icon]:p-0!',
			},
		},
		defaultVariants: { variant: 'default', size: 'default' },
	})
	export type SidebarMenuButtonVariant = VariantProps<typeof sidebarMenuButtonVariants>
</script>

<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'

	type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
		element?: 'a' | 'button' | 'div'
		href?: string
		isActive?: boolean
		variant?: SidebarMenuButtonVariant['variant']
		size?: SidebarMenuButtonVariant['size']
		class?: string
		child?: Snippet<[{ props: Record<string, unknown> }]>
		children?: Snippet
	}

	// The reference's SidebarMenuButton. Base UI's render prop becomes `element` (a, button or div), or `child` to
	// hand the props to another component, such as a menu trigger. The tooltip only shows on a collapsed icon rail,
	// which the account shell's offcanvas sidebar never has, so it is left out.
	let {
		element = 'button',
		isActive = false,
		variant = 'default',
		size = 'default',
		class: className,
		child,
		children,
		...rest
	}: Props = $props()

	const attrs = $derived({
		'data-slot': 'sidebar-menu-button',
		'data-sidebar': 'menu-button',
		'data-size': size,
		'data-active': isActive ? '' : undefined,
		class: cn(sidebarMenuButtonVariants({ variant, size }), className),
		...rest,
	})
</script>

{#if child}
	{@render child({ props: attrs })}
{:else}
	<svelte:element this={element} {...attrs} type={element === 'button' ? 'button' : undefined}>
		{@render children?.()}
	</svelte:element>
{/if}
