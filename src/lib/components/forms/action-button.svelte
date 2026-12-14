<script lang="ts">
	import Loader2Icon from '@lucide/svelte/icons/loader-2'
	import type { ComponentProps } from 'svelte'
	import { AsyncAction } from '$lib/async-action.svelte'
	import { Button } from '$lib/components/ui/button'
	import { cn } from '$lib/utils'

	// The reference's ActionButton: a touch taller than the stock button, so the primary action is an easy tap on a
	// phone. With an action it is the reference's AsyncButton, disabled with a spinner while the action runs.
	let {
		action,
		class: className,
		disabled,
		children,
		...rest
	}: ComponentProps<typeof Button> & { action?: () => void | PromiseLike<void> } = $props()

	const runner = new AsyncAction(() => action?.())
</script>

{#if action}
	<Button {...rest} type="button" class={cn('text-action h-10', className)} disabled={disabled || runner.loading} onclick={() => void runner.run()}>
		{#if runner.loading}<Loader2Icon class="animate-spin" aria-hidden="true" />{/if}
		{@render children?.()}
	</Button>
{:else}
	<Button {...rest} {disabled} class={cn('text-action h-10', className)}>{@render children?.()}</Button>
{/if}
