<script lang="ts">
	import { type AudParam, type LxmParam, RpcPermission, type ScopePermissionsTransition } from '@atproto/oauth-scopes'
	import { t } from '$lib/i18n.svelte'
	import ScopeValue from './scope-value.svelte'

	// The reference's RpcMethodsTable: the calls an app may make, grouped by the service they go to.
	let { permissions, class: className = '' }: { permissions: ScopePermissionsTransition; class?: string } = $props()

	const entries = $derived.by(() => {
		const map = new Map<AudParam, Set<LxmParam>>()
		for (const s of permissions.scopes) {
			const parsed = RpcPermission.fromString(s)
			if (!parsed) continue
			let set = map.get(parsed.aud)
			if (!set) map.set(parsed.aud, (set = new Set()))
			for (const lxm of parsed.lxm) set.add(lxm)
		}
		return Array.from(map.entries())
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([aud, lxms]) => [aud, lxms.has('*') ? ['*'] : Array.from(lxms).sort((a, b) => a.localeCompare(b))] as const)
	})
</script>

{#if entries.length}
	<table class="w-full table-auto {className}">
		<thead>
			<tr class="text-sm">
				<th class="text-left font-normal">{t('Call', undefined, 'RPC lxm')}</th>
				<th class="text-left font-normal">{t('Towards', undefined, 'RPC aud')}</th>
			</tr>
		</thead>
		<tbody>
			{#each entries as [aud, lxms] (aud)}
				{#each lxms as lxm, i (lxm)}
					<tr class="text-xs">
						<td class={i > 0 ? 'pt-1' : undefined}><ScopeValue kind="lxm" value={lxm} /></td>
						{#if i === 0}
							<td class="align-top" rowspan={lxms.length}><ScopeValue kind="aud" value={aud} /></td>
						{/if}
					</tr>
				{/each}
			{/each}
		</tbody>
	</table>
{/if}
