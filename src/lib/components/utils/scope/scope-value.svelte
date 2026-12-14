<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'

	// The reference's Lxm, Aud and Collection: a method, a service or a collection, in words where it has some and
	// as an NSID that breaks after its dots otherwise.
	let {
		kind,
		value,
		class: className = '',
		...attrs
	}: Omit<HTMLAttributes<HTMLElement>, 'children'> & { kind: 'lxm' | 'aud' | 'collection'; value: string } = $props()

	const words = $derived.by((): { text: string; bold?: string; title?: string } | null => {
		if (kind === 'lxm') return value === '*' ? { text: 'Any method' } : null
		if (kind === 'collection') return value === '*' ? { text: 'Any collection' } : null
		if (value.startsWith('did:web:api.bsky.app#')) return { text: 'Bluesky App services', title: value }
		if (value.startsWith('did:web:api.bsky.chat#')) return { text: 'Bluesky Chat services', title: value }
		if (value.startsWith('did:web:') && value.includes('#'))
			return { text: 'A service controlled by ', bold: value.slice(8, value.indexOf('#')), title: value }
		if (value === '*') return { text: 'Any service' }
		return null
	})
</script>

{#if words}
	<em {...attrs} title={words.title} class="text-muted-foreground {className}"
		>{words.text}{#if words.bold}<b>{words.bold}</b>{/if}</em
	>
{:else if kind === 'aud'}
	<code {...attrs} title={value} class="text-muted-foreground {className}">{value}</code>
{:else}
	<code {...attrs} class="text-muted-foreground {className}"
		>{#each value.split('.') as part, i (i)}{#if i > 0}.<wbr />{/if}{part}{/each}</code
	>
{/if}
