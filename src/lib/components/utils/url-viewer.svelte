<script lang="ts" module>
	export type UrlPartRenderingOptions = { faded?: boolean; bold?: boolean }
</script>

<script lang="ts">
	// The reference's UrlViewer: a URL split into its parts, each shown, faded or bold as asked.
	type Part = boolean | UrlPartRenderingOptions
	let {
		url,
		proto = false,
		host = true,
		path = false,
		query = false,
		hash = false,
		class: className,
	}: { url: string | URL; proto?: Part; host?: Part; path?: Part; query?: Part; hash?: Part; class?: string } = $props()

	const u = $derived(url instanceof URL ? url : new URL(url))

	const parts = $derived(
		(
			[
				[proto, `${u.protocol}//`, null],
				[host, u.host, { faded: false, bold: true }],
				[path, u.pathname, null],
				[query, u.search, null],
				[hash, u.hash, null],
			] as const
		)
			.filter(([on]) => on)
			.map(([on, value, defaults]) => {
				const opts = on === true ? (defaults ?? {}) : (on as UrlPartRenderingOptions)
				return { value, faded: opts.faded ?? true, bold: opts.bold ?? false }
			}),
	)
</script>

<span class={className}>
	{#each parts as part, i (i)}
		{#if part.bold}<b class={part.faded ? 'opacity-50' : ''}>{part.value}</b>{:else}<span
				class={part.faded ? 'opacity-50' : ''}>{part.value}</span
			>{/if}
	{/each}
</span>
