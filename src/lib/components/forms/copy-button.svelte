<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check'
	import CopyIcon from '@lucide/svelte/icons/copy'
	import type { ComponentProps } from 'svelte'
	import { Button } from '$lib/components/ui/button'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'

	// The reference's CopyButton: copies `value` and shows a tick for two seconds.
	let {
		value,
		variant = 'ghost',
		size = 'icon',
		class: className,
		...rest
	}: Omit<ComponentProps<typeof Button>, 'value' | 'children'> & { value?: string } = $props()

	let copied = $state(false)
	$effect(() => {
		if (!copied) return
		const timer = setTimeout(() => (copied = false), 2000)
		return () => clearTimeout(timer)
	})
</script>

{#if value !== undefined}
	<Button
		{...rest}
		type="button"
		{variant}
		{size}
		class={cn('shrink-0', className)}
		aria-label={copied ? undefined : t('Copy to clipboard')}
		onclick={async () => {
			try {
				await navigator.clipboard.writeText(value)
				copied = true
			} catch {
				// Clipboard access can be denied.
			}
		}}
	>
		{#if copied}
			<CheckIcon aria-hidden="true" class="size-4" /><span class="sr-only">{t('Copied')}</span>
		{:else}
			<CopyIcon aria-hidden="true" class="size-4" />
		{/if}
	</Button>
{/if}
