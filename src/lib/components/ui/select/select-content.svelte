<script lang="ts">
	import { Select as SelectPrimitive } from 'bits-ui'
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		side = 'bottom',
		sideOffset = 4,
		align = 'center',
		children,
		...rest
	}: SelectPrimitive.ContentProps & { children?: Snippet } = $props()
</script>

<SelectPrimitive.Portal>
	<SelectPrimitive.Content
		bind:ref
		{side}
		{sideOffset}
		{align}
		data-slot="select-content"
		class={cn(
			'bg-popover text-popover-foreground ring-foreground/10 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 relative isolate z-50 max-h-(--bits-select-content-available-height) w-(--bits-select-anchor-width) min-w-36 origin-(--bits-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg shadow-md ring-1 duration-100',
			className,
		)}
		{...rest}
	>
		<SelectPrimitive.Viewport class="scroll-my-1 p-1">{@render children?.()}</SelectPrimitive.Viewport>
	</SelectPrimitive.Content>
</SelectPrimitive.Portal>
