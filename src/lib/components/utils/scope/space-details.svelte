<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
	import type { Snippet } from 'svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import { t } from '$lib/i18n.svelte'
	import type { SpaceAccessRow } from '$lib/space-access'
	import ScopeValue from './scope-value.svelte'
	import SpaceLabel from './space-label.svelte'

	// The reference's SpaceDetails and SpaceRow: each space, what may be managed, read and written in it.
	let {
		rows,
		hideAuthority = false,
		class: className = '',
	}: { rows: readonly SpaceAccessRow[]; hideAuthority?: boolean; class?: string } = $props()
</script>

{#snippet bold(children: Snippet)}<b>{@render children()}</b>{/snippet}
{#snippet code(children: Snippet)}<code>{@render children()}</code>{/snippet}

{#if rows.length}
	<div class="flex flex-col gap-3 {className}">
		{#each rows as row (row.key)}
			{@const writeEntries = Array.from(row.writes.entries()).sort(([a], [b]) => a.localeCompare(b))}
			{@const starWrites = row.writes.get('*')}
			<div class="flex flex-col gap-1">
				<div class="text-sm"><SpaceLabel {row} {hideAuthority} /></div>

				{#if !hideAuthority && row.authority !== '*' && row.authority !== 'self'}
					<p class="text-muted-foreground text-xs break-all">
						<Trans message={'DID: <0>{authority}</0>'} values={{ authority: row.authority }} components={{ 0: code }} />
					</p>
				{/if}

				{#if row.manage.has('create')}
					<div class="text-muted-foreground text-xs"><Trans message="<0>Create</0> spaces." components={{ 0: bold }} /></div>
				{/if}
				{#if row.manage.has('update')}
					<div class="text-muted-foreground text-xs">
						<Trans message="<0>Update</0> spaces: change their settings and members." components={{ 0: bold }} />
					</div>
				{/if}
				{#if row.manage.has('delete')}
					<div class="text-muted-foreground text-xs"><Trans message="<0>Delete</0> spaces." components={{ 0: bold }} /></div>
				{/if}

				{#if !row.read && row.readSelf}<div class="text-muted-foreground text-xs">{t('Read only your own data.')}</div>{/if}

				{#if writeEntries.length === 0}
					<div class="text-muted-foreground text-xs">
						{#if row.read}{#if !row.manage.size}{t('Read-only access.')}{/if}{:else if !row.readSelf && !row.manage.size}{t('No access.')}{/if}
					</div>
				{:else}
					<table class="w-full table-auto text-left">
						<thead>
							<tr class="text-xs">
								<th class="font-normal">{t('Data')}</th>
								<th class="text-center font-normal">{t('Create')}</th>
								<th class="text-center font-normal">{t('Update')}</th>
								<th class="text-center font-normal">{t('Delete')}</th>
							</tr>
						</thead>
						<tbody>
							{#each writeEntries as [coll, actions] (coll)}
								<tr class="text-xs">
									<td><ScopeValue kind="collection" value={coll} /></td>
									{#each ['create', 'update', 'delete'] as const as action (action)}
										<td class="text-center">
											{#if starWrites?.[action] || actions[action]}<CheckIcon class="inline-block size-3" />{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				{/if}
			</div>
		{/each}
	</div>
{/if}
