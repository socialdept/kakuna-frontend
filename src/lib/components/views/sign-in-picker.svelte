<script lang="ts">
	import type { Session } from '@atproto/oauth-provider-api'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AccountCard from '$lib/components/identity/account-card.svelte'
	import { stringifyHandle } from '$lib/components/identity/handle.svelte'
	import OtherAccountCard from '$lib/components/identity/other-account-card.svelte'

	let {
		sessions,
		onSession,
		onOther,
		onBack,
		onSignUp,
		backLabel,
	}: {
		sessions: readonly Session[]
		onSession: (session: Session) => void
		onOther?: () => void
		onBack?: () => void
		onSignUp?: () => void
		backLabel?: string
	} = $props()
</script>

<div class="flex flex-col gap-4">
	{#each sessions as session (session.account.did)}
		<AccountCard
			account={session.account}
			onclick={() => onSession(session)}
			aria-label={`Sign in as ${session.account.name ?? stringifyHandle(session.account.handle) ?? session.account.did}`}
		/>
	{/each}

	{#if onOther}
		<OtherAccountCard onclick={onOther} aria-label="Sign in to an account that is not listed" />
	{/if}

	<div class="flex flex-col gap-2 pt-2">
		{#if onSignUp}
			<p class="text-muted-foreground pb-1 text-center text-base">Need an account?</p>
			<ActionButton class="w-full" onclick={onSignUp}>Sign up</ActionButton>
		{/if}
		{#if onBack}
			<ActionButton variant="secondary" class="w-full" onclick={onBack}>{backLabel || 'Back'}</ActionButton>
		{/if}
	</div>
</div>
