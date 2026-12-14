<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
	import {
		BlobPermission,
		type CollectionParam,
		RepoPermission,
		type ScopePermissionsTransition,
	} from '@atproto/oauth-scopes'
	import { t } from '$lib/i18n.svelte'
	import ScopeValue from './scope-value.svelte'

	// The reference's RepoTable: what an app may create, update and delete in the repository, and whether it may
	// upload files.
	let { permissions, class: className = '' }: { permissions: ScopePermissionsTransition; class?: string } = $props()

	const nsidActions = $derived.by(() => {
		const map = new Map<CollectionParam, { create: boolean; update: boolean; delete: boolean }>()
		for (const s of permissions.scopes) {
			const parsed = RepoPermission.fromString(s)
			if (!parsed) continue
			for (const coll of parsed.collection) {
				const actions = map.get(coll)
				if (actions) {
					for (const action of parsed.action) actions[action] = true
				} else {
					map.set(coll, {
						create: parsed.action.includes('create'),
						update: parsed.action.includes('update'),
						delete: parsed.action.includes('delete'),
					})
				}
			}
		}
		return map
	})

	const hasBlobs = $derived(
		permissions.hasTransitionGeneric || permissions.scopes.some((v) => BlobPermission.fromString(v) != null),
	)
	const starActions = $derived(nsidActions.get('*'))
	const entries = $derived(Array.from(nsidActions.entries()).sort(([a], [b]) => a.localeCompare(b)))
</script>

{#if nsidActions.size}
	<table class="w-full table-auto text-left {className}">
		<thead>
			<tr class="text-sm">
				<th class="font-normal">{t('Data')}</th>
				<th class="text-center font-normal">{t('Create')}</th>
				<th class="text-center font-normal">{t('Update')}</th>
				<th class="text-center font-normal">{t('Delete')}</th>
			</tr>
		</thead>
		<tbody>
			{#each entries as [coll, actions], i (coll)}
				<tr class="text-xs">
					<td class={i > 0 ? 'pt-1' : undefined}><ScopeValue kind="collection" value={coll} /></td>
					{#each ['create', 'update', 'delete'] as const as action (action)}
						<td class="text-center">
							{#if starActions?.[action] || actions[action]}<CheckIcon class="inline-block size-3" />{/if}
						</td>
					{/each}
				</tr>
			{/each}
			{#if hasBlobs}
				<tr>
					<td class="pt-2">{t('Blob storage')}</td>
					<td colspan={3} class="pt-2 text-center">{t('Upload files')}</td>
				</tr>
			{/if}
		</tbody>
	</table>
{/if}
