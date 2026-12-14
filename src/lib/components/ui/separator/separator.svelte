<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'

	let {
		orientation = 'horizontal',
		class: className,
		...rest
	}: HTMLAttributes<HTMLDivElement> & { orientation?: 'horizontal' | 'vertical' } = $props()
</script>

<div
	role="separator"
	aria-orientation={orientation}
	data-slot="separator"
	data-orientation={orientation}
	class={cn(
		'bg-border shrink-0 data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch',
		className,
	)}
	{...rest}
></div>
