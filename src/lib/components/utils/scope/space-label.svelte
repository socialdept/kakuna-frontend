<script lang="ts">
	import { langProp } from '$lib/lang'
	import type { SpaceAccessRow } from '$lib/space-access'

	// The reference's SpaceLabel, SpaceTypeLabel and SpaceAuthority. With hideAuthority the authority is named around
	// it already, so only the space type is described. An authority that failed verification shows as handle.invalid,
	// and one whose handle was not looked up shows as its DID.
	let {
		row,
		hideAuthority = false,
		authorityOnly,
	}: {
		row?: SpaceAccessRow
		hideAuthority?: boolean
		/** Renders only an authority, by DID and handle. */
		authorityOnly?: { did: string; handle?: string | null }
	} = $props()
</script>

{#snippet authorityName(did: string, handle: string | null | undefined)}
	{#if handle === undefined}<code class="text-muted-foreground">{did}</code
		>{:else if handle === null}<b class="text-destructive" title={did}>handle.invalid</b
		>{:else}<b class="text-text" title={did}>{handle}</b>{/if}
{/snippet}

{#snippet typeLabel(r: SpaceAccessRow)}
	<b>{r.space ? langProp(r.space, 'title', r.type) : r.type}</b>
{/snippet}

{#if authorityOnly}
	{@render authorityName(authorityOnly.did, authorityOnly.handle)}
{:else if row}
	{#if hideAuthority}
		{#if row.type === '*'}All spaces{:else}{@render typeLabel(row)} spaces{/if}
	{:else if row.authority === 'self'}
		{#if row.type === '*'}All spaces you own{:else}{@render typeLabel(row)} spaces you own{/if}
	{:else if row.authority === '*'}
		{#if row.type === '*'}All spaces on the network{:else}All {@render typeLabel(row)} spaces{/if}
	{:else if row.type === '*'}
		All spaces on {@render authorityName(row.authority, row.authorityHandle)}
	{:else}
		{@render typeLabel(row)} spaces on {@render authorityName(row.authority, row.authorityHandle)}
	{/if}
{/if}
