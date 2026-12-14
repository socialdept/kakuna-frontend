<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'

	// The reference's ErrorDetails: the technical side of an error, for support conversations.
	let {
		name,
		code,
		message,
		payload,
		stack,
		class: className,
		...rest
	}: HTMLAttributes<HTMLDListElement> & {
		name?: string
		code?: string
		message?: string
		payload?: string
		stack?: string
	} = $props()
</script>

<dl {...rest} class={cn('mt-2 grid max-w-full grid-cols-[auto_1fr] gap-x-2 text-sm', className)}>
	{#if name}<dt class="font-semibold">{t('Name', undefined, 'Error')}</dt><dd><code>{name}</code></dd>{/if}
	{#if code}<dt class="font-semibold">{t('Code', undefined, 'Error')}</dt><dd><code>{code}</code></dd>{/if}
	{#if message}<dt class="font-semibold">{t('Message', undefined, 'Error')}</dt><dd>{message}</dd>{/if}
	{#if payload}<dt class="font-semibold">{t('Payload', undefined, 'Error')}</dt><dd><code class="max-h-[200px] overflow-auto"><pre>{payload}</pre></code></dd>{/if}
	{#if stack}<dt class="font-semibold">{t('Stack', undefined, 'Error')}</dt><dd><code class="max-h-[200px] overflow-auto"><pre>{stack}</pre></code></dd>{/if}
</dl>
