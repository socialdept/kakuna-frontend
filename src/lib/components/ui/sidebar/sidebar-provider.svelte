<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'
	import { SIDEBAR_KEYBOARD_SHORTCUT, SIDEBAR_WIDTH, SIDEBAR_WIDTH_ICON, SidebarState, setSidebar } from './context.svelte'

	let { defaultOpen = true, class: className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { defaultOpen?: boolean } = $props()

	// svelte-ignore state_referenced_locally
	const sidebar = setSidebar(new SidebarState(defaultOpen))
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
			event.preventDefault()
			sidebar.toggle()
		}
	}}
/>

<div
	data-slot="sidebar-wrapper"
	style:--sidebar-width={SIDEBAR_WIDTH}
	style:--sidebar-width-icon={SIDEBAR_WIDTH_ICON}
	class={cn('group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full', className)}
	{...rest}
>
	{@render children?.()}
</div>
