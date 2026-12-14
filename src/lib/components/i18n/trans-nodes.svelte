<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { TransNode } from '$lib/i18n.svelte'
	import Self from './trans-nodes.svelte'

	let { nodes, components }: { nodes: TransNode[]; components: Record<number, Snippet<[Snippet]>> } = $props()
</script>

{#each nodes as node, i (i)}
	{#if typeof node === 'string'}{node}{:else}
		{#snippet inner()}<Self nodes={node.children} {components} />{/snippet}
		{#if components[node.index]}{@render components[node.index](inner)}{:else}{@render inner()}{/if}
	{/if}
{/each}
