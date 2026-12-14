<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLAttributes } from 'svelte/elements'
	import Trans from '$lib/components/i18n/trans.svelte'
	import { msg, t } from '$lib/i18n.svelte'

	// The reference's Lxm, Aud and Collection: a method, a service or a collection, in words where it has some and
	// as an NSID that breaks after its dots otherwise.
	let {
		kind,
		value,
		class: className = '',
		...attrs
	}: Omit<HTMLAttributes<HTMLElement>, 'children'> & { kind: 'lxm' | 'aud' | 'collection'; value: string } = $props()

	// English text, translated where it renders. A domain is shown in bold inside its message.
	const words = $derived.by((): { text: string; domain?: string; title?: string } | null => {
		if (kind === 'lxm') return value === '*' ? { text: msg('Any method') } : null
		if (kind === 'collection') return value === '*' ? { text: msg('Any collection') } : null
		if (value.startsWith('did:web:api.bsky.app#')) return { text: msg('Bluesky App services'), title: value }
		if (value.startsWith('did:web:api.bsky.chat#')) return { text: msg('Bluesky Chat services'), title: value }
		if (value.startsWith('did:web:') && value.includes('#'))
			return {
				text: msg('A service controlled by <0>{domain}</0>'),
				domain: value.slice(8, value.indexOf('#')),
				title: value,
			}
		if (value === '*') return { text: msg('Any service') }
		return null
	})
</script>

{#snippet bold(children: Snippet)}<b>{@render children()}</b>{/snippet}

{#if words}
	<em {...attrs} title={words.title} class="text-muted-foreground {className}"
		>{#if words.domain !== undefined}<Trans
				message={words.text}
				values={{ domain: words.domain }}
				components={{ 0: bold }}
			/>{:else}{t(words.text)}{/if}</em
	>
{:else if kind === 'aud'}
	<code {...attrs} title={value} class="text-muted-foreground {className}">{value}</code>
{:else}
	<code {...attrs} class="text-muted-foreground {className}"
		>{#each value.split('.') as part, i (i)}{#if i > 0}.<wbr />{/if}{part}{/each}</code
	>
{/if}
