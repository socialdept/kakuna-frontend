<script lang="ts" module>
	export type NoticeVariant = 'info' | 'warning' | 'error' | 'success'

	const roleVariant: Record<string, NoticeVariant> = { note: 'info', status: 'warning', warning: 'warning', alert: 'error' }

	// Opacity modifiers on the branded tokens, so a deployment's colors carry through. The error variant fills its
	// surface like the other three.
	const variantStyles: Record<NoticeVariant, string> = {
		info: 'border-info/40 bg-info/10 dark:border-info/30',
		success: 'border-success/40 bg-success/10 dark:border-success/30',
		warning: 'border-warning/50 bg-warning/10 dark:border-warning/30',
		error: 'border-destructive/50 bg-destructive/10 dark:border-destructive/40',
	}

	// `!` outranks the Alert's own `*:[svg]:text-current`.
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

	// The reference's Notice: an Alert in one of four branded colors, with an optional heading, body, extra content
	// below the body, and an action in its own column.
	let {
		role,
		variant: variantProp,
		title,
		action,
		append,
		class: className,
		children,
	}: {
		role: string
		variant?: NoticeVariant
		title?: string | Snippet
		action?: Snippet
		append?: Snippet
		class?: string
		children?: Snippet
	} = $props()

	const variant = $derived(variantProp ?? roleVariant[role] ?? 'info')
	const Icon = $derived(
		{ info: InfoIcon, success: CircleCheckIcon, warning: TriangleAlertIcon, error: CircleAlertIcon }[variant],
	)
</script>

<Alert
	{role}
	variant={variant === 'error' ? 'destructive' : 'default'}
	class={cn(
		variantStyles[variant],
		action && 'grid-cols-[auto_1fr_auto]!',
		action && !title && 'items-center *:[svg]:row-span-1! *:[svg]:translate-y-0!',
		className,
	)}
>
	<Icon class={iconStyles[variant]} aria-hidden="true" />

	{#if title}
		<h3 data-slot="alert-title" class="col-start-2 min-h-4 text-base leading-snug font-semibold tracking-tight">
			{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}
		</h3>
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
