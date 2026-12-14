<script lang="ts">
	import type { Account } from '@atproto/oauth-provider-api'
	import Handle from './handle.svelte'

	let { account, class: className }: { account: Account; class?: string } = $props()
</script>

{#if account.handle}
	<Handle handle={account.handle} class={className} />
{:else}
	<span class={className} aria-label="Account identifier">{account.did}</span>
{/if}
