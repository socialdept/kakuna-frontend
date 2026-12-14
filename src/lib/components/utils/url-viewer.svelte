<script lang="ts" module>
	export type UrlPartRenderingOptions = { faded?: boolean; bold?: boolean }
</script>

<script lang="ts">
	// The reference's UrlViewer: a URL with each part shown, hidden, faded or bold.
	let {
		url,
		proto = false,
		host = true,
		path = false,
		query = false,
		hash = false,
		class: className,
	}: {
		url: string | URL
		proto?: boolean | UrlPartRenderingOptions
		host?: boolean | UrlPartRenderingOptions
		path?: boolean | UrlPartRenderingOptions
		query?: boolean | UrlPartRenderingOptions
		hash?: boolean | UrlPartRenderingOptions
		class?: string
	} = $props()

	const u = $derived(url instanceof URL ? url : new URL(url))
	const opts = (o: boolean | UrlPartRenderingOptions, dflt: UrlPartRenderingOptions = {}) =>
		o === true ? dflt : (o as UrlPartRenderingOptions)
	const parts = $derived(
		[
			proto && { value: `${u.protocol}//`, ...opts(proto) },
			host && { value: u.host, ...opts(host, { faded: false, bold: true }) },
			path && { value: u.pathname, ...opts(path) },
			query && { value: u.search, ...opts(query) },
			hash && { value: u.hash, ...opts(hash) },
		].filter(Boolean) as ({ value: string } & UrlPartRenderingOptions)[],
	)
</script>

<span class={className}
	>{#each parts as part, i (i)}{#if part.bold}<b class={(part.faded ?? true) ? 'opacity-50' : ''}>{part.value}</b
			>{:else}<span class={(part.faded ?? true) ? 'opacity-50' : ''}>{part.value}</span>{/if}{/each}</span
>
