<script lang="ts">
	import CopyButton from '$lib/components/forms/copy-button.svelte'
	import { cn } from '$lib/utils'

	// The reference's CodeSnippet: a read-only value (a DNS record, a URL, a secret) with a label and a copy button.
	let {
		label,
		value,
		copyable = true,
		class: className,
	}: { label?: string; value: string; copyable?: boolean; class?: string } = $props()
</script>

<div class={cn('flex flex-col gap-1', className)}>
	{#if label}<span class="text-muted-foreground text-xs font-medium">{label}</span>{/if}
	<div class="border-input bg-muted/40 flex items-stretch gap-1 rounded-md border">
		<code class="flex flex-1 items-center px-2.5 py-1.5 font-mono text-sm break-all">{value}</code>
		<CopyButton value={copyable ? value : undefined} size="icon-sm" class="my-1 mr-1 self-center" />
	</div>
</div>
