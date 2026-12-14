<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right'
	import type { Snippet } from 'svelte'
	import type { HTMLButtonAttributes } from 'svelte/elements'
	import { Item, ItemActions, ItemContent, ItemMedia } from '$lib/components/ui/item'
	import { cn } from '$lib/utils'

	// The reference's AccountRow and AccountRowMedia: one selectable row in a list of accounts, as a button so the
	// whole row is keyboard focusable. disc draws the circle that stands in for an avatar.
	let {
		media,
		disc = false,
		append,
		class: className,
		children,
		...rest
	}: HTMLButtonAttributes & { media: Snippet; disc?: boolean; append?: Snippet } = $props()
</script>

<Item
	element="button"
	variant="outline"
	class={cn('bg-muted/30 hover:bg-accent hover:text-accent-foreground w-full gap-4 px-4 py-3 text-left', className)}
	{...rest}
>
	<ItemMedia
		class={cn(
			'group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center',
			disc && 'bg-muted text-muted-foreground size-12 rounded-full border',
		)}
	>
		{@render media()}
	</ItemMedia>
	<ItemContent class="min-w-0 gap-0.5">{@render children?.()}</ItemContent>
	<ItemActions>
		{#if append}{@render append()}{:else}<ChevronRightIcon aria-hidden="true" class="text-muted-foreground size-5 shrink-0" />{/if}
	</ItemActions>
</Item>
