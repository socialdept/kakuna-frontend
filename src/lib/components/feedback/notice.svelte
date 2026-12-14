<script lang="ts" module>
	export type NoticeVariant = 'info' | 'warning' | 'error' | 'success'

	const roleVariant: Record<string, NoticeVariant> = { note: 'info', status: 'warning', warning: 'warning', alert: 'error' }

	// Opacity on the branded tokens, so a deployment's colors carry through. The error notice fills its surface like
	// the other three.
	const variantStyles: Record<NoticeVariant, string> = {
		info: 'border-info/40 bg-info/10 dark:border-info/30',
		success: 'border-success/40 bg-success/10 dark:border-success/30',
		warning: 'border-warning/50 bg-warning/10 dark:border-warning/30',
		error: 'border-destructive/50 bg-destructive/10 dark:border-destructive/40',
	}

	// The "!" outranks the Alert's own *:[svg]:text-current.
	const iconStyles: Record<NoticeVariant, string> = {
		info: 'text-info!',
		success: 'text-success!',
		warning: 'text-warning!',
		error: '',
	}
</script>

<script lang="ts">
	import CircleAlertIcon from '@lucide/svelte/icons/circle-alert'
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check'
	import InfoIcon from '@lucide/svelte/icons/info'
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert'
	import type { Snippet } from 'svelte'
	import { Alert, AlertDescription } from '$lib/components/ui/alert'
	import { cn } from '$lib/utils'

	// Ported from @atproto/oauth-provider-ui (MIT): components/feedback/notice.tsx. The role sets the variant unless
	// one is given.
	let {
		role,
		variant,
		title,
		action,
		append,
		class: className,
		children,
	}: {
		role: string
		variant?: NoticeVariant
		title?: string
		action?: Snippet
		append?: Snippet
		class?: string
		children?: Snippet
	} = $props()

	const v = $derived(variant ?? roleVariant[role] ?? 'info')
	const icons = { info: InfoIcon, success: CircleCheckIcon, warning: TriangleAlertIcon, error: CircleAlertIcon }
	const Icon = $derived(icons[v])
</script>

<Alert
	{role}
	variant={v === 'error' ? 'destructive' : 'default'}
	class={cn(
		variantStyles[v],
		action && 'grid-cols-[auto_1fr_auto]!',
		action && !title && 'items-center *:[svg]:row-span-1! *:[svg]:translate-y-0!',
		className,
	)}
>
	<Icon class={iconStyles[v]} aria-hidden="true" />
	{#if title}
		<h3 data-slot="alert-title" class="col-start-2 min-h-4 text-base leading-snug font-semibold tracking-tight">{title}</h3>
	{/if}
	{#if children || append}
		<AlertDescription class="text-wrap md:text-wrap">
			{#if children}<p>{@render children()}</p>{/if}
			{@render append?.()}
		</AlertDescription>
	{/if}
	{#if action}
		<div data-slot="notice-action" class="col-start-3 row-start-1 self-center">{@render action()}</div>
	{/if}
</Alert>
