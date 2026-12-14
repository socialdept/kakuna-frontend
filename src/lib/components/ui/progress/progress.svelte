<script lang="ts">
	import { Progress as ProgressPrimitive } from 'bits-ui'
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'

	// The reference's Progress: a label row (children) above a 4px track.
	let {
		value = 0,
		max = 100,
		class: className,
		children,
		...rest
	}: { value?: number; max?: number; class?: string; children?: Snippet; [key: string]: unknown } = $props()
</script>

<div data-slot="progress" class={cn('flex flex-wrap gap-3', className)} {...rest}>
	{@render children?.()}
	<ProgressPrimitive.Root
		{value}
		{max}
		data-slot="progress-track"
		class="bg-muted relative flex h-1 w-full items-center overflow-x-hidden rounded-full"
	>
		<div data-slot="progress-indicator" class="bg-primary h-full transition-all" style:width={`${(100 * value) / max}%`}></div>
	</ProgressPrimitive.Root>
</div>
