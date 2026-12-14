<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'

	let { class: className, children, ...rest }: HTMLAttributes<HTMLDivElement> = $props()
</script>

<div data-slot="item-content" class={cn('flex flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none', className)} {...rest}>
	{@render children?.()}
</div>
