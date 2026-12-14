<script lang="ts">
	import CodeSnippet from '$lib/components/utils/code-snippet.svelte'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import InputRadioGroup from './input-radio-group.svelte'

	// The reference's InputHandleCustomInstructions: how to point a domain at the account, by DNS or HTTP, updated as
	// the domain is typed.
	let { handle, did, class: className }: { handle?: string; did: string; class?: string } = $props()

	type Method = 'dns' | 'http'
	let method = $state<Method>('dns')

	const placeholder = '<your-domain>'
	const methods = $derived([
		{
			method: 'dns' as const,
			label: 'DNS',
			description: "If you have access to your domain's DNS configuration panel (e.g. via your domain registrar)",
			message: "Add the following record to your domain's DNS configuration.",
			values: [
				{ label: 'Host', value: `_atproto.${handle ?? placeholder}`, copyable: handle != null },
				{ label: 'Type', value: 'TXT', copyable: true },
				{ label: 'Value', value: `did=${did}`, copyable: true },
			],
		},
		{
			method: 'http' as const,
			label: 'HTTP',
			description: "If you have access to your domain's web hosting configuration (e.g. via FTP)",
			message: 'Make a text file with the contents below available at the following URL.',
			values: [
				{ label: 'URL', value: `https://${handle ?? placeholder}/.well-known/atproto-did`, copyable: handle != null },
				{ label: 'File contents', value: did, copyable: true },
			],
		},
	])
	const current = $derived(methods.find((m) => m.method === method) ?? methods[0])

	const tutorialHref = 'https://bsky.social/about/blog/4-28-2023-domain-handle-tutorial'
	const troubleshootHref = $derived.by(() => {
		if (!handle) return undefined
		const url = new URL('https://bsky-debug.app/handle')
		url.searchParams.set('handle', handle)
		return url.toString()
	})
	const mailtoHref = $derived.by(() => {
		if (!handle) return undefined
		const steps = methods
			.map(({ label, message, values }) => `${label}: ${message}\n${values.map((v) => `${v.label}: ${v.value}`).join('\n')}`)
			.join('\n\n')
		const text = `Hello,

To associate the domain "${handle}" with my AT Protocol identity (${did}), one of the following configuration changes is required. Either method is sufficient, only one needs to be applied.

${steps}

The change can be verified by visiting the following URL: ${troubleshootHref}
A detailed tutorial can be found here: ${tutorialHref}

Thank you.`
		return `mailto:?body=${encodeURIComponent(text)}`
	})
</script>

<div class={className}>
	<fieldset>
		<legend class="text-muted-foreground mb-1.5 text-sm font-medium">Verification method</legend>
		<InputRadioGroup
			maxColumns={1}
			value={current.method}
			onChange={(m: Method) => (method = m)}
			options={methods.map(({ method, label, description }) => ({ value: method, label, description }))}
		/>
	</fieldset>

	<p class="my-2">{current.message}</p>

	{#each current.values as { label, value, copyable } (label)}
		<CodeSnippet {label} {value} {copyable} />
	{/each}

	<p class="my-2 flex flex-row flex-wrap gap-3">
		<LinkExternal href={tutorialHref} class="text-foreground hover:underline">Help</LinkExternal>
		<LinkExternal href={troubleshootHref} class="text-foreground hover:underline">Troubleshoot</LinkExternal>
		<LinkExternal href={mailtoHref} noUtm class="text-foreground hover:underline">Email these instructions</LinkExternal>
	</p>
</div>
