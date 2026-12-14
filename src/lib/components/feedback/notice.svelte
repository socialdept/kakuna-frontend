<script lang="ts" module>
	export type NoticeVariant = 'info' | 'warning' | 'error' | 'success'
</script>

<script lang="ts">
	import CircleAlertIcon from '@lucide/svelte/icons/circle-alert'
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check'
	import InfoIcon from '@lucide/svelte/icons/info'
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert'
	import type { Component, Snippet } from 'svelte'
	import { Alert, AlertDescription } from '$lib/components/ui/alert'
	import { cn } from '$lib/utils'

	// The reference's Notice: an Alert tinted with the branded colors, with an optional title, action and icon.
	// The action is a real column, so a wide button never overlaps the copy.
	let {
		role,
		variant,
		title,
		action,
		append,
		icon,
		class: className,
		children,
	}: {
		role: string
		variant?: NoticeVariant
		title?: string | Snippet
		action?: Snippet<[{ variant: 'destructive' | 'secondary' }]>
		append?: Snippet
		icon?: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
		class?: string
		children?: Snippet
	} = $props()

	const ROLE_VARIANT: Record<string, NoticeVariant> = { note: 'info', status: 'warning', warning: 'warning', alert: 'error' }
	const icons = { info: InfoIcon, success: CircleCheckIcon, warning: TriangleAlertIcon, error: CircleAlertIcon }
	const variantStyles: Record<NoticeVariant, string> = {
		info: 'border-info/40 bg-info/10 dark:border-info/30',
		success: 'border-success/40 bg-success/10 dark:border-success/30',
		warning: 'border-warning/50 bg-warning/10 dark:border-warning/30',
		error: 'border-destructive/50 bg-destructive/10 dark:border-destructive/40',
	}
	const iconStyles: Record<NoticeVariant, string> = { info: 'text-info!', success: 'text-success!', warning: 'text-warning!', error: '' }

	const v = $derived(variant ?? ROLE_VARIANT[role] ?? 'info')
	const Icon = $derived(icon ?? icons[v])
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
		<div data-slot="notice-action" class="col-start-3 row-start-1 self-center">
			{@render action({ variant: v === 'error' ? 'destructive' : 'secondary' })}
		</div>
	{/if}
</Alert>
