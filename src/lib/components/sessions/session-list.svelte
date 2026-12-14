<script lang="ts" module>
	import type { Snippet } from 'svelte'

	export type SessionListColumn<T> = {
		/** Column heading, shown in the table head and as the label of each pair on phones. */
		header: string | Snippet
		/** Cell contents for one row. */
		cell: Snippet<[T]>
		/** Width and alignment for both header and cells. */
		className?: string
		/** Type and color for the cells, so the headings stay uniform. */
		cellClassName?: string
		/** Hidden below `md`, where the stacked layout takes over. */
		hideOnMobile?: boolean
	}
</script>

<script lang="ts" generics="T">
	import SearchIcon from '@lucide/svelte/icons/search'
	import type { Component } from 'svelte'
	import { inputSize } from '$lib/components/forms/fields/text-field.svelte'
	import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from '$lib/components/ui/empty'
	import { Input } from '$lib/components/ui/input'
	import { Separator } from '$lib/components/ui/separator'
	import { Skeleton } from '$lib/components/ui/skeleton'
	import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '$lib/components/ui/table'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'

	// The reference's SessionList, for the apps and devices pages. Below `md` the table becomes one stacked row per
	// session, since a four-column table at 390px either scrolls sideways or crushes every column.
	let {
		items,
		columns,
		rowKey,
		searchText,
		action,
		mobileTitle,
		empty,
		emptyIcon: EmptyIcon,
		filterLabel,
		loading = false,
	}: {
		items: readonly T[]
		columns: ReadonlyArray<SessionListColumn<T>>
		rowKey: (item: T) => string
		searchText: (item: T) => string
		action: Snippet<[T]>
		mobileTitle: Snippet<[T]>
		empty: string
		emptyIcon: Component<{ 'aria-hidden'?: boolean | 'true' }>
		filterLabel: string
		loading?: boolean
	} = $props()

	const SKELETON_ROWS = 4

	let query = $state('')
	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase()
		if (!q) return items
		return items.filter((item) => searchText(item).toLowerCase().includes(q))
	})
</script>

{#snippet header(column: { header: string | Snippet })}
	{#if typeof column.header === 'string'}{column.header}{:else}{@render column.header()}{/if}
{/snippet}

{#if !loading && !items.length}
	<Empty>
		<EmptyHeader>
			<EmptyMedia variant="icon">
				<EmptyIcon aria-hidden="true" />
			</EmptyMedia>
			<EmptyDescription>{empty}</EmptyDescription>
		</EmptyHeader>
	</Empty>
{:else}
	<div class="flex flex-col gap-4">
		<div class="relative">
			<SearchIcon
				aria-hidden="true"
				class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
			/>
			<Input type="search" bind:value={query} placeholder={filterLabel} aria-label={filterLabel} class={cn(inputSize, 'pl-10')} />
		</div>

		<div class="hidden md:block">
			<Table>
				<TableHeader>
					<TableRow>
						{#each columns as column, index (index)}
							<TableHead class={column.className}>{@render header(column)}</TableHead>
						{/each}
						<TableHead class="w-0 text-right">
							<span class="sr-only">{t('Actions')}</span>
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{#if loading}
						{#each { length: SKELETON_ROWS }, row (row)}
							<TableRow>
								{#each columns as column, index (index)}
									<TableCell class={column.className}>
										<Skeleton class="h-4 w-full max-w-[12rem]" />
									</TableCell>
								{/each}
								<TableCell class="text-right">
									<Skeleton class="ml-auto h-8 w-20" />
								</TableCell>
							</TableRow>
						{/each}
					{:else}
						{#each filtered as item (rowKey(item))}
							<TableRow>
								{#each columns as column, index (index)}
									<TableCell class={cn(column.className, column.cellClassName)}>{@render column.cell(item)}</TableCell>
								{/each}
								<TableCell class="text-right">{@render action(item)}</TableCell>
							</TableRow>
						{/each}
					{/if}
				</TableBody>
			</Table>
		</div>

		<div class="flex flex-col md:hidden">
			{#if loading}
				{#each { length: SKELETON_ROWS }, row (row)}
					{#if row > 0}<Separator />{/if}
					<div class="flex flex-col gap-2 py-4">
						<div class="flex items-center justify-between gap-3">
							<Skeleton class="h-5 w-40" />
							<Skeleton class="h-8 w-20 shrink-0" />
						</div>
						<Skeleton class="h-4 w-full" />
						<Skeleton class="h-4 w-full" />
					</div>
				{/each}
			{:else}
				{#each filtered as item, index (rowKey(item))}
					{#if index > 0}<Separator />{/if}
					<div class="flex flex-col gap-2 py-4">
						<div class="flex items-center justify-between gap-3">
							<div class="min-w-0 flex-1 truncate text-base font-semibold">{@render mobileTitle(item)}</div>
							<div class="shrink-0">{@render action(item)}</div>
						</div>
						<dl class="text-muted-foreground flex flex-col gap-1 text-sm">
							{#each columns.filter((column) => !column.hideOnMobile) as column, i (i)}
								<div class="flex justify-between gap-4">
									<dt class="shrink-0">{@render header(column)}</dt>
									<dd class="min-w-0 truncate text-right">{@render column.cell(item)}</dd>
								</div>
							{/each}
						</dl>
					</div>
				{/each}
			{/if}
		</div>

		{#if !loading && !filtered.length}
			<p class="text-muted-foreground py-6 text-center text-sm">{t('No matches')}</p>
		{/if}
	</div>
{/if}
