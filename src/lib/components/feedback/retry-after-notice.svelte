<script lang="ts">
	import type { RateLimitExceededError } from '$lib/api'
	import ErrorNotice from './error-notice.svelte'

	let { error, remaining }: { error: RateLimitExceededError; remaining: number } = $props()
</script>

<ErrorNotice {error}>
	{#if error.retryAfter != null}
		<p>
			{#if remaining > 0}
				Please try again in {remaining} {remaining === 1 ? 'second' : 'seconds'}.
			{:else}
				You can try again now.
			{/if}
		</p>
	{/if}
</ErrorNotice>
