<script lang="ts">
	import type { Component, Snippet } from 'svelte'
	import type { HTMLButtonAttributes } from 'svelte/elements'
	import AccountRow from '$lib/components/identity/account-row.svelte'
	import { ItemDescription, ItemTitle } from '$lib/components/ui/item'
	import { cn } from '$lib/utils'

	// The reference's settings Row on the manage page: an AccountRow with an icon disc, a title and the current value.
	// Destructive rows tint the icon and label. A disabled row is for a setting that cannot be reached yet, faded with
	// .settings-row-disabled in app.css, since Lucide icons never get opacity.
	let {
		icon: Icon,
		value,
		variant = 'default',
		disabled = false,
		class: className,
		children,
		...rest
	}: Omit<HTMLButtonAttributes, 'value'> & {
		icon: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
		value?: string | Snippet
		variant?: 'default' | 'destructive'
		disabled?: boolean
		children: Snippet
	} = $props()

	const destructive = $derived(variant === 'destructive')
</script>

<AccountRow
	{...rest}
	{disabled}
	disc
	class={cn(
		destructive && 'text-destructive hover:bg-destructive/10',
		disabled && 'settings-row-disabled pointer-events-none',
		className,
	)}
>
	{#snippet media()}
		<span class={cn('flex', destructive && 'text-destructive')}><Icon aria-hidden="true" class="size-6" /></span>
	{/snippet}
	<ItemTitle class="w-full text-lg leading-tight">
		<span class="block min-w-0 truncate font-semibold">{@render children()}</span>
	</ItemTitle>
	{#if value != null}
		<ItemDescription class="text-base leading-tight">
			<span title={typeof value === 'string' ? value : undefined} class="block truncate">
				{#if typeof value === 'string'}{value}{:else}{@render value()}{/if}
			</span>
		</ItemDescription>
	{/if}
</AccountRow>
