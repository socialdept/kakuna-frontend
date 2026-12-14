<script lang="ts">
	import type { Snippet } from 'svelte'
	import { apiErrorParser } from '$lib/api-error-parser'
	import ErrorDetails from '$lib/components/feedback/error-details.svelte'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { type ErrorParser, type ParsedError, parseError } from '$lib/error-parser'
	import { t } from '$lib/i18n.svelte'

	// The reference's ErrorView, the error surface for the whole app. Shaped like every other auth screen: heading,
	// one line of copy, a stack of actions. The error code sits under the copy in small type, and clicking the copy
	// five times toggles the technical details, as ErrorNotice does.
	let {
		error,
		parser = apiErrorParser,
		retry,
		retryLabel,
		title,
		children,
	}: {
		error?: unknown
		parser?: ErrorParser
		retry?: () => void
		retryLabel?: string
		/** Defaults to "Something went wrong". */
		title?: string
		/** Replaces the default actions. */
		children?: Snippet
	} = $props()

	let clicks = $state(0)
	const showDetails = $derived(((clicks / 5) | 0) % 2 === 1)
	const parsed: ParsedError | null = $derived(error != null ? (parser?.(error) ?? parseError(error)) : null)

	$effect(() => {
		if (parsed) console.warn('Displayed error:', parsed)
		clicks = 0
	})

	// Without a retry from the caller the page can still be reloaded, since the standalone error page has no app
	// around it to recover into.
	const canGoBack = typeof window !== 'undefined' && window.history.length > 1
</script>

<AuthShell title={title ?? t('Something went wrong')}>
	{#snippet subtitle()}
		{#if parsed}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (a hidden debug toggle) -->
			<span role="alert" onclick={() => clicks++} class="text-balance"
				>{parsed.description ?? t('An unknown error occurred')}</span
			>
		{/if}
	{/snippet}
	<div class="flex flex-col gap-5">
		{#if parsed?.code && !showDetails}
			<p class="text-muted-foreground text-center font-mono text-xs">{t('Code', undefined, 'Error')}: {parsed.code}</p>
		{/if}

		{#if showDetails && parsed}
			<ErrorDetails
				name={parsed.name}
				code={parsed.code}
				message={parsed.message}
				payload={parsed.payload}
				stack={parsed.stack}
				class="mt-0"
			/>
		{/if}

		<div class="flex flex-col gap-2">
			{#if children}
				{@render children()}
			{:else}
				<ActionButton class="w-full" onclick={() => (retry ? retry() : window.location.reload())}
					>{retryLabel || t('Try again')}</ActionButton
				>
				{#if canGoBack}
					<ActionButton variant="secondary" class="w-full" onclick={() => window.history.back()}
						>{t('Go back')}</ActionButton
					>
				{/if}
			{/if}
		</div>
	</div>
</AuthShell>
