<script lang="ts">
	import { Tooltip as TooltipPrimitive } from 'bits-ui'
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		side = 'top',
		sideOffset = 4,
		children,
		...rest
	}: TooltipPrimitive.ContentProps & { children?: Snippet } = $props()
</script>

<TooltipPrimitive.Portal>
	<TooltipPrimitive.Content bind:ref data-slot="tooltip-content" {side} {sideOffset} class={cn("bg-foreground text-background data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 inline-flex w-fit max-w-xs origin-(--bits-tooltip-content-transform-origin) items-center gap-1.5 rounded-md px-3 py-1.5 text-xs", className)} {...rest}>
		{@render children?.()}
		<TooltipPrimitive.Arrow class="text-foreground" />
	</TooltipPrimitive.Content>
</TooltipPrimitive.Portal>
