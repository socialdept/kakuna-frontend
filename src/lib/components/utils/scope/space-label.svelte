<script lang="ts">
	import Trans from '$lib/components/i18n/trans.svelte'
	import { t } from '$lib/i18n.svelte'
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

{#snippet rowType()}{#if row}{@render typeLabel(row)}{/if}{/snippet}
{#snippet rowAuthority()}{#if row}{@render authorityName(row.authority, row.authorityHandle)}{/if}{/snippet}

{#if authorityOnly}
	{@render authorityName(authorityOnly.did, authorityOnly.handle)}
{:else if row}
	{#if hideAuthority}
		{#if row.type === '*'}{t('All spaces')}{:else}<Trans message="<0/> spaces" components={{ 0: rowType }} />{/if}
	{:else if row.authority === 'self'}
		{#if row.type === '*'}{t('All spaces you own')}{:else}<Trans
				message="<0/> spaces you own"
				components={{ 0: rowType }}
			/>{/if}
	{:else if row.authority === '*'}
		{#if row.type === '*'}{t('All spaces on the network')}{:else}<Trans
				message="All <0/> spaces"
				components={{ 0: rowType }}
			/>{/if}
	{:else if row.type === '*'}
		<Trans message="All spaces on <0/>" components={{ 0: rowAuthority }} />
	{:else}
		<Trans message="<0/> spaces on <1/>" components={{ 0: rowType, 1: rowAuthority }} />
	{/if}
{/if}
