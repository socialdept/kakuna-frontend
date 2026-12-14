<script lang="ts">
	import SendIcon from '@lucide/svelte/icons/send'
	import type { ComponentProps } from 'svelte'
	import { onDestroy } from 'svelte'
	import { Button } from '$lib/components/ui/button'
	import { t } from '$lib/i18n.svelte'
	import { RateLimitedAction } from '$lib/rate-limited-action.svelte'
	import { cn } from '$lib/utils'

	// The reference's RequestCodeButton: requests a one-time code, then holds a cooldown and shows the seconds left.
	let {
		action,
		cooldown,
		startWithCooldown,
		handler = $bindable(),
		disabled = false,
		variant = 'secondary',
		size = 'sm',
		class: className,
		children,
		...rest
	}: Omit<ComponentProps<typeof Button>, 'onclick'> & {
		action: () => void | PromiseLike<void>
		cooldown?: number
		startWithCooldown?: boolean
		handler?: RateLimitedAction
	} = $props()

	// svelte-ignore state_referenced_locally
	handler = new RateLimitedAction(() => action(), { cooldown, startWithCooldown })
	onDestroy(() => handler?.destroy())

	const seconds = $derived(Math.ceil(handler.remaining))
	const showRateLimit = $derived(!disabled && handler.isRateLimited)
</script>

<Button
	{...rest}
	type="button"
	{variant}
	{size}
	class={cn('relative', className)}
	disabled={disabled || handler.isRateLimited || handler.isPending}
	title={showRateLimit ? t('Retry in {remainingSeconds}s', { remainingSeconds: seconds }) : rest.title}
	aria-label={showRateLimit
		? t('Please wait {remainingSeconds, plural, one {# second} other {# seconds}} before trying again.', { remainingSeconds: seconds })
		: rest['aria-label']}
	aria-live={showRateLimit ? 'polite' : undefined}
	aria-atomic="true"
	onclick={() => void handler?.trigger()}
>
	{#if !showRateLimit}<SendIcon aria-hidden="true" />{/if}
	<span data-slot="request-code-label" class="truncate">
		{#if children}{@render children()}{:else}{t('Send verification code')}{/if}
	</span>
	{#if showRateLimit}<span class="tabular-nums">{t('Retry in {remainingSeconds}s', { remainingSeconds: seconds })}</span>{/if}
</Button>
