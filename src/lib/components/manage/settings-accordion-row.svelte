<script lang="ts">
	import { Accordion } from 'bits-ui'
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down'
	import type { Component, Snippet } from 'svelte'
	import { ItemDescription, ItemTitle } from '$lib/components/ui/item'

	// A SettingsRow that opens in place: the same disc, title and value, with a chevron that turns when open. The panel
	// sits inside the same bordered box, under a divider. Goes inside an Accordion.Root.
	let {
		id,
		icon: Icon,
		title,
		value,
		children,
	}: {
		id: string
		icon: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
		title: string
		value?: string | Snippet
		children: Snippet
	} = $props()
</script>

<Accordion.Item value={id} data-slot="settings-accordion-row" class="bg-muted/30 group/acc rounded-lg border">
	<Accordion.Header>
		<Accordion.Trigger
			class="hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full items-center gap-4 rounded-lg px-4 py-3 text-left text-sm outline-none focus-visible:ring-[3px] data-[state=open]:rounded-b-none"
		>
			<span class="bg-muted text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-full border">
				<Icon aria-hidden="true" class="size-6" />
			</span>
			<span class="flex min-w-0 flex-1 flex-col gap-0.5">
				<ItemTitle class="w-full text-lg leading-tight"><span class="block min-w-0 truncate font-semibold">{title}</span></ItemTitle>
				{#if value != null}
					<ItemDescription class="text-base leading-tight">
						<span class="block truncate">{#if typeof value === 'string'}{value}{:else}{@render value()}{/if}</span>
					</ItemDescription>
				{/if}
			</span>
			<ChevronDownIcon
				aria-hidden="true"
				class="text-muted-foreground size-5 shrink-0 transition-transform duration-200 group-data-[state=open]/acc:rotate-180"
			/>
		</Accordion.Trigger>
	</Accordion.Header>
	<Accordion.Content class="data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up overflow-hidden">
		<div class="border-t px-4 py-1">{@render children()}</div>
	</Accordion.Content>
</Accordion.Item>
