<script lang="ts">
	import type { Snippet } from 'svelte'
	import { parseTags, t, type Values } from '$lib/i18n.svelte'
	import TransNodes from './trans-nodes.svelte'

	// Lingui's <Trans>. `message` is the English text with numbered tags, `<0>email</0>` or `<1/>`, and `components`
	// renders each tag: a snippet that takes the tag's contents. For example, with
	// message="Sent to <0>{email}</0>." and components={{ 0: bold }}, where {#snippet bold(children)}<b>{@render
	// children()}</b>{/snippet}.
	let {
		message,
		values,
		components = {},
	}: { message: string; values?: Values; components?: Record<number, Snippet<[Snippet]>> } = $props()

	const nodes = $derived(parseTags(t(message, values)))
</script>

<TransNodes {nodes} {components} />
