<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
	import { Select as SelectPrimitive } from 'bits-ui'
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		children: content,
		...rest
	}: Omit<SelectPrimitive.ItemProps, 'children'> & { children?: Snippet } = $props()
</script>

<SelectPrimitive.Item
	bind:ref
	data-slot="select-item"
	class={cn(
		"focus:bg-accent focus:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
		className,
	)}
	{...rest}
>
	{#snippet children({ selected })}
		<span class="flex flex-1 shrink-0 gap-2 whitespace-nowrap">{@render content?.()}</span>
		{#if selected}
			<span class="pointer-events-none absolute right-2 flex size-4 items-center justify-center"><CheckIcon class="pointer-events-none" /></span>
		{/if}
	{/snippet}
</SelectPrimitive.Item>
