<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x'
	import { Dialog as DialogPrimitive } from 'bits-ui'
	import type { Snippet } from 'svelte'
	import { Button } from '$lib/components/ui/button'
	import { cn } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		showCloseButton = true,
		children,
		...rest
	}: DialogPrimitive.ContentProps & { showCloseButton?: boolean; children?: Snippet } = $props()
</script>

<DialogPrimitive.Portal>
	<DialogPrimitive.Overlay data-slot="dialog-overlay" class="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs" />
	<DialogPrimitive.Content
		bind:ref
		data-slot="dialog-content"
		class={cn(
			'bg-popover text-popover-foreground ring-foreground/10 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl p-4 text-sm ring-1 duration-100 outline-none sm:max-w-sm',
			className,
		)}
		{...rest}
	>
		{@render children?.()}
		{#if showCloseButton}
			<DialogPrimitive.Close data-slot="dialog-close">
				{#snippet child({ props })}
					<Button {...props} variant="ghost" class="absolute top-2 right-2" size="icon-sm">
						<XIcon />
						<span class="sr-only">Close</span>
					</Button>
				{/snippet}
			</DialogPrimitive.Close>
		{/if}
	</DialogPrimitive.Content>
</DialogPrimitive.Portal>
