<script lang="ts">
	import type { Account } from '@atproto/oauth-provider-api'
	import { t } from '$lib/i18n.svelte'
	import AccountIdentifier from './account-identifier.svelte'

	let { account, class: className }: { account: Account; class?: string } = $props()
</script>

{#if account.name}
	<span class={className} aria-label={t('Account name')}>{account.name}</span>
{:else}
	<AccountIdentifier {account} class={className} />
{/if}
