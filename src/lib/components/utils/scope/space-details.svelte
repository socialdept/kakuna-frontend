<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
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

{#if rows.length}
	<div class="flex flex-col gap-3 {className}">
		{#each rows as row (row.key)}
			{@const writeEntries = Array.from(row.writes.entries()).sort(([a], [b]) => a.localeCompare(b))}
			{@const starWrites = row.writes.get('*')}
			<div class="flex flex-col gap-1">
				<div class="text-sm"><SpaceLabel {row} {hideAuthority} /></div>

				{#if !hideAuthority && row.authority !== '*' && row.authority !== 'self'}
					<p class="text-muted-foreground text-xs break-all">DID: <code>{row.authority}</code></p>
				{/if}

				{#if row.manage.has('create')}<div class="text-muted-foreground text-xs"><b>Create</b> spaces.</div>{/if}
				{#if row.manage.has('update')}
					<div class="text-muted-foreground text-xs"><b>Update</b> spaces: change their settings and members.</div>
				{/if}
				{#if row.manage.has('delete')}<div class="text-muted-foreground text-xs"><b>Delete</b> spaces.</div>{/if}

				{#if !row.read && row.readSelf}<div class="text-muted-foreground text-xs">Read only your own data.</div>{/if}

				{#if writeEntries.length === 0}
					<div class="text-muted-foreground text-xs">
						{#if row.read}{#if !row.manage.size}Read-only access.{/if}{:else if !row.readSelf && !row.manage.size}No
							access.{/if}
					</div>
				{:else}
					<table class="w-full table-auto text-left">
						<thead>
							<tr class="text-xs">
								<th class="font-normal">Data</th>
								<th class="text-center font-normal">Create</th>
								<th class="text-center font-normal">Update</th>
								<th class="text-center font-normal">Delete</th>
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
