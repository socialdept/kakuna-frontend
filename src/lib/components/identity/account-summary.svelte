<script lang="ts">
	import type { Account } from '@atproto/oauth-provider-api'
	import type { Snippet } from 'svelte'
	import { cn } from '$lib/utils'
	import AccountAvatar from './account-avatar.svelte'
	import AccountIdentifier from './account-identifier.svelte'
	import AccountName from './account-name.svelte'

	// The reference's AccountSummary: the large avatar, the name and the handle, centered.
	let { account, class: className, children }: { account: Account; class?: string; children?: Snippet } = $props()
</script>

<div class={cn('flex max-w-full flex-col items-center justify-start gap-2', className)}>
	<AccountAvatar {account} size="3xl" class="max-w-full" />
	{#if account.name}
		<AccountName {account} class="max-w-full truncate text-xl font-medium" />
	{/if}
	<AccountIdentifier {account} class="text-muted-foreground max-w-full truncate text-base" />
	{@render children?.()}
</div>
