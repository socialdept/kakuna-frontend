<script lang="ts">
	import type { Snippet } from 'svelte'
	import { apiErrorParser } from '$lib/api-error-parser'
	import { type ParsedError, parseError } from '$lib/error-parser'
	import ErrorCard from './error-card.svelte'

	// The reference's ErrorNotice: one line in the error color under a form. Clicking it five times toggles the
	// technical details.
	let { error, class: className, children }: { error: unknown; class?: string; children?: Snippet } = $props()

	let clicks = $state(0)
	const showDetails = $derived(((clicks / 5) | 0) % 2 === 1)
	const parsed: ParsedError = $derived(apiErrorParser(error) ?? parseError(error))

	$effect(() => {
		console.warn('Displayed error:', parsed)
		clicks = 0
	})
</script>

<ErrorCard class={className} onclick={() => clicks++}>
	<p>{parsed.description ?? 'An unknown error occurred'}</p>
	{@render children?.()}
	{#if showDetails}
		<dl class="text-foreground mt-0 grid gap-1 text-xs break-all">
			{#each [['Name', parsed.name], ['Code', parsed.code], ['Message', parsed.message], ['Payload', parsed.payload]] as [label, value] (label)}
				{#if value}<dt class="font-medium">{label}</dt><dd class="font-mono whitespace-pre-wrap">{value}</dd>{/if}
			{/each}
		</dl>
	{/if}
</ErrorCard>
