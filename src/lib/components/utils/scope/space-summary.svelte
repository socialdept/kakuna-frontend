<script lang="ts" module>
	// Beyond this many lines, the summary leaves the rest to the details dialog.
	const SPACE_SUMMARY_MAX_LINES = 3

	// The Badge has no warning variant, so broad access tints an outline badge with the branded warning color.
	const badgeProps = {
		authority: { variant: 'secondary', class: undefined },
		broad: { variant: 'outline', class: 'border-warning/50 bg-warning/15' },
		universal: { variant: 'destructive', class: undefined },
	} as const
</script>

<script lang="ts">
	import { Badge } from '$lib/components/ui/badge'
	import { t } from '$lib/i18n.svelte'
	import type { SpaceAccessRow } from '$lib/space-access'
	import SpaceLabel from './space-label.svelte'

	// The reference's SpaceSummary and SpaceAccessBadges: one line per space with its access as badges. Phrasing
	// content only, since it renders inside the card's description paragraph.
	let { rows, hideAuthority = false }: { rows: readonly SpaceAccessRow[]; hideAuthority?: boolean } = $props()

	const shown = $derived(rows.length > SPACE_SUMMARY_MAX_LINES ? rows.slice(0, SPACE_SUMMARY_MAX_LINES - 1) : rows)
	const more = $derived(rows.length - shown.length)
</script>

{#each shown as row (row.key)}
	{@const props = badgeProps[row.level]}
	<span class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
		<span class="text-foreground"><SpaceLabel {row} {hideAuthority} /></span>
		<span class="inline-flex flex-wrap gap-1">
			{#if row.read}<Badge variant={props.variant} class={props.class}>{t('Read', undefined, 'SpaceAccess')}</Badge
				>{:else if row.readSelf}<Badge variant={props.variant} class={props.class}>{t('Read own data', undefined, 'SpaceAccess')}</Badge>{/if}
			{#if row.writes.size > 0}<Badge variant={props.variant} class={props.class}>{t('Write', undefined, 'SpaceAccess')}</Badge>{/if}
			{#if row.manage.size > 0}<Badge variant={props.variant} class={props.class}>{t('Manage', undefined, 'SpaceAccess')}</Badge>{/if}
			{#if !row.read && !row.readSelf && !row.writes.size && !row.manage.size}<Badge variant="outline">{t('No access', undefined, 'SpaceAccess')}</Badge
				>{/if}
		</span>
	</span>
{/each}
{#if more > 0}<span class="mt-1 block">{t('+{more} more', { more })}</span>{/if}
