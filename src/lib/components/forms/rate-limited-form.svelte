<script lang="ts" generics="TValues extends FormValues">
	import type { ComponentProps } from 'svelte'
	import { RateLimitExceededError } from '$lib/api'
	import RetryAfterNotice from '$lib/components/feedback/retry-after-notice.svelte'
	import FormShell, { type FormValues } from './form-shell.svelte'

	// The reference's RateLimitedForm, for endpoints behind the server's rate limits: a 429 shows with a countdown,
	// and the form cannot be sent again until it ends. kakuna has no captcha, so the reference's hCaptcha step is
	// left out.
	let {
		handler,
		submittable = true,
		ref = $bindable(null),
		children,
		extra: outerExtra,
		...rest
	}: ComponentProps<typeof FormShell<TValues>> = $props()

	let rateLimitError = $state<RateLimitExceededError>()
	let remaining = $state(0)

	$effect(() => {
		if (remaining <= 0) return
		const timer = setTimeout(() => (remaining -= 1), 1000)
		return () => clearTimeout(timer)
	})
</script>

<FormShell
	{...rest}
	bind:ref
	submittable={submittable && remaining === 0}
	handler={async (values, signal) => {
		rateLimitError = undefined
		try {
			await handler(values, signal)
		} catch (err) {
			if (!(err instanceof RateLimitExceededError)) throw err
			rateLimitError = err
			remaining = Math.max(0, Math.floor(err.retryAfter ?? 0))
		}
	}}
>
	{@render children?.()}
	{#snippet extra()}
		{@render outerExtra?.()}
		{#if rateLimitError && (!rateLimitError.retryAfter || remaining > 0)}
			<RetryAfterNotice error={rateLimitError} {remaining} />
		{/if}
	{/snippet}
</FormShell>
