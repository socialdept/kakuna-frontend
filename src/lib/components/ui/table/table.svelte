<script lang="ts">
	import type { HTMLTableAttributes } from 'svelte/elements'
	import { cn, type WithElementRef } from '$lib/utils'

	let { ref = $bindable(null), class: className, children, ...rest }: WithElementRef<HTMLTableAttributes> = $props()
</script>

<div data-slot="table-container" class="relative w-full overflow-x-auto">
	<table bind:this={ref} data-slot="table" class={cn('w-full caption-bottom text-sm', className)} {...rest}>
		{@render children?.()}
	</table>
</div>
