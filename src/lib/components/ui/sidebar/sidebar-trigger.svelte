<script lang="ts">
	import PanelLeftIcon from '@lucide/svelte/icons/panel-left'
	import type { ComponentProps } from 'svelte'
	import { Button } from '$lib/components/ui/button'
	import { cn } from '$lib/utils'
	import { useSidebar } from './context.svelte'

	let { class: className, onclick, ...rest }: ComponentProps<typeof Button> = $props()
	const sidebar = useSidebar()
</script>

<Button
	data-sidebar="trigger"
	data-slot="sidebar-trigger"
	variant="ghost"
	size="icon-sm"
	class={cn(className)}
	onclick={(event) => {
		onclick?.(event as never)
		sidebar.toggle()
	}}
	{...rest}
>
	<PanelLeftIcon />
	<span class="sr-only">Toggle Sidebar</span>
</Button>
