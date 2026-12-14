<script lang="ts">
	import type { RateLimitExceededError } from '$lib/api'
	import { t } from '$lib/i18n.svelte'
	import ErrorNotice from './error-notice.svelte'

	let { error, remaining }: { error: RateLimitExceededError; remaining: number } = $props()
</script>

<ErrorNotice {error}>
	{#if error.retryAfter != null}
		<p>
			{#if remaining > 0}
				{t('{remaining, plural, one {Please try again in # second.} other {Please try again in # seconds.}}', { remaining })}
			{:else}
				{t('You can try again now.')}
			{/if}
		</p>
	{/if}
</ErrorNotice>
