<script lang="ts">
	import type { Account } from '@atproto/oauth-provider-api'
	import type { HTMLButtonAttributes } from 'svelte/elements'
	import { ItemDescription, ItemTitle } from '$lib/components/ui/item'
	import AccountAvatar from './account-avatar.svelte'
	import AccountIdentifier from './account-identifier.svelte'
	import AccountName from './account-name.svelte'
	import AccountRow from './account-row.svelte'

	let { account, ...rest }: HTMLButtonAttributes & { account: Account } = $props()
</script>

<AccountRow {...rest}>
	{#snippet media()}<AccountAvatar {account} size="xl" />{/snippet}
	{#if account.name}
		<ItemTitle class="w-full text-lg leading-tight">
			<AccountName {account} class="block min-w-0 truncate font-semibold" />
		</ItemTitle>
	{/if}
	<ItemDescription class="text-base leading-tight">
		<AccountIdentifier {account} class="block truncate" />
	</ItemDescription>
</AccountRow>
