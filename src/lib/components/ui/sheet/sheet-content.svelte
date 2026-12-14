<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x'
	import { Dialog as SheetPrimitive } from 'bits-ui'
	import type { Snippet } from 'svelte'
	import { Button } from '$lib/components/ui/button'
	import { cn } from '$lib/utils'

	// The reference's Sheet. Base UI animates it with starting and ending styles, bits-ui with data-state, so the
	// entrance is tw-animate's slide and fade, and it closes without one.
	let {
		ref = $bindable(null),
		class: className,
		side = 'right',
		showCloseButton = true,
		children,
		...rest
	}: SheetPrimitive.ContentProps & {
		side?: 'top' | 'right' | 'bottom' | 'left'
		showCloseButton?: boolean
		children?: Snippet
	} = $props()
</script>

<SheetPrimitive.Portal>
	<SheetPrimitive.Overlay
		data-slot="sheet-overlay"
		class="data-open:animate-in data-open:fade-in-0 fixed inset-0 z-50 bg-black/10 duration-150 supports-backdrop-filter:backdrop-blur-xs"
	/>
	<SheetPrimitive.Content bind:ref data-slot="sheet-content" data-side={side} class={cn("bg-popover text-popover-foreground fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 ease-in-out data-open:animate-in data-open:fade-in-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", className)} {...rest}>
		{@render children?.()}
		{#if showCloseButton}
			<SheetPrimitive.Close data-slot="sheet-close">
				{#snippet child({ props })}
					<Button {...props} variant="ghost" class="absolute top-3 right-3" size="icon-sm">
						<XIcon />
						<span class="sr-only">Close</span>
					</Button>
				{/snippet}
			</SheetPrimitive.Close>
		{/if}
	</SheetPrimitive.Content>
</SheetPrimitive.Portal>
