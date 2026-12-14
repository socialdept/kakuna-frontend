<script lang="ts">
	import { DropdownMenu as MenuPrimitive } from 'bits-ui'
	import { cn } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		align = 'start',
		side = 'bottom',
		sideOffset = 4,
		...rest
	}: MenuPrimitive.ContentProps = $props()
</script>

<MenuPrimitive.Portal>
	<MenuPrimitive.Content bind:ref data-slot="dropdown-menu-content" {align} {side} {sideOffset} class={cn("bg-popover text-popover-foreground ring-foreground/10 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 max-h-(--bits-dropdown-menu-content-available-height) w-(--bits-dropdown-menu-anchor-width) min-w-32 origin-(--bits-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg p-1 shadow-md ring-1 duration-100 outline-none data-closed:overflow-hidden", className)} {...rest} />
</MenuPrimitive.Portal>
