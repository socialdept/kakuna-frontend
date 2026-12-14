<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '$lib/components/ui/sheet'
	import { cn } from '$lib/utils'
	import { useSidebar } from './context.svelte'

	// The CSP refuses style attributes, so the phone width (SIDEBAR_WIDTH_MOBILE) is set by a class.

	let {
		side = 'left',
		variant = 'sidebar',
		collapsible = 'offcanvas',
		class: className,
		children,
		...rest
	}: HTMLAttributes<HTMLDivElement> & {
		side?: 'left' | 'right'
		variant?: 'sidebar' | 'floating' | 'inset'
		collapsible?: 'offcanvas' | 'icon' | 'none'
	} = $props()

	const sidebar = useSidebar()
</script>

{#if collapsible === 'none'}
	<div data-slot="sidebar" class={cn('bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col', className)} {...rest}>
		{@render children?.()}
	</div>
{:else if sidebar.isMobile}
	<Sheet bind:open={() => sidebar.openMobile, sidebar.setOpenMobile}>
		<SheetContent
			data-sidebar="sidebar"
			data-slot="sidebar"
			data-mobile="true"
			class="bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [--sidebar-width:18rem] [&>button]:hidden"
			{side}
			showCloseButton={false}
		>
			<SheetHeader class="sr-only">
				<SheetTitle>Sidebar</SheetTitle>
				<SheetDescription>Displays the mobile sidebar.</SheetDescription>
			</SheetHeader>
			<div class="flex h-full w-full flex-col">{@render children?.()}</div>
		</SheetContent>
	</Sheet>
{:else}
	<div
		class="text-sidebar-foreground group peer hidden md:block"
		data-state={sidebar.state}
		data-collapsible={sidebar.state === 'collapsed' ? collapsible : ''}
		data-variant={variant}
		data-side={side}
		data-slot="sidebar"
	>
		<div
			data-slot="sidebar-gap"
			class={cn(
				'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
				'group-data-[collapsible=offcanvas]:w-0',
				'group-data-[side=right]:rotate-180',
				variant === 'floating' || variant === 'inset'
					? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
					: 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
			)}
		></div>
		<div
			data-slot="sidebar-container"
			data-side={side}
			class={cn(
				'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex',
				variant === 'floating' || variant === 'inset'
					? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'
					: 'group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l',
				className,
			)}
			{...rest}
		>
			<div
				data-sidebar="sidebar"
				data-slot="sidebar-inner"
				class="bg-sidebar group-data-[variant=floating]:ring-sidebar-border flex size-full flex-col group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1"
			>
				{@render children?.()}
			</div>
		</div>
	</div>
{/if}
