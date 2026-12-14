<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check'
	import InfoIcon from '@lucide/svelte/icons/info'
	import OctagonXIcon from '@lucide/svelte/icons/octagon-x'
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert'
	import XIcon from '@lucide/svelte/icons/x'
	import { Button } from '$lib/components/ui/button'
	import type { Notifications } from '$lib/notifications.svelte'

	// The reference's Toaster, with its toast card. Base UI stacks toasts with swipe gestures, this lists them, newest
	// at the bottom.
	let { notifications }: { notifications: Notifications } = $props()
</script>

<div
	data-slot="toast-viewport"
	class="pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto flex w-auto max-w-sm flex-col gap-3 outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full"
	role="region"
	aria-live="polite"
>
	{#each notifications.toasts as toast (toast.id)}
		<div
			data-slot="toast"
			class="group/toast bg-popover text-popover-foreground animate-in fade-in-0 slide-in-from-bottom-4 pointer-events-auto w-full rounded-2xl border shadow-lg duration-300 outline-none select-none"
			role={toast.variant === 'error' ? 'alert' : 'status'}
		>
			<div data-slot="toast-content" class="flex h-full items-center gap-3 overflow-hidden p-4">
				<span data-slot="toast-icon" class="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4">
					{#if toast.variant === 'success'}<CircleCheckIcon aria-hidden="true" />
					{:else if toast.variant === 'info'}<InfoIcon aria-hidden="true" />
					{:else if toast.variant === 'warning'}<TriangleAlertIcon aria-hidden="true" />
					{:else}<OctagonXIcon class="text-destructive" aria-hidden="true" />{/if}
				</span>
				<div class="flex min-w-0 flex-1 flex-col gap-1">
					<div data-slot="toast-title" class="text-sm font-medium">{toast.title}</div>
					{#if toast.description}
						<div data-slot="toast-description" class="text-muted-foreground text-sm">{toast.description}</div>
					{/if}
				</div>
				<Button
					variant="ghost"
					size="icon-sm"
					data-slot="toast-close"
					class="text-muted-foreground hover:text-foreground relative shrink-0 after:absolute after:-inset-2 after:content-['']"
					onclick={() => notifications.close(toast.id)}
				>
					<XIcon aria-hidden="true" />
					<span class="sr-only">Close</span>
				</Button>
			</div>
		</div>
	{/each}
</div>
