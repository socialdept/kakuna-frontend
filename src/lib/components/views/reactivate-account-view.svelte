<script lang="ts">
	import type { Account } from '@atproto/oauth-provider-api'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AccountSummary from '$lib/components/identity/account-summary.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { t } from '$lib/i18n.svelte'

	// The reference's ReactivateAccountView, shown before consent when the chosen account is deactivated.
	let {
		account,
		onReactivate,
		onCancel,
	}: {
		account: Account
		onReactivate: () => void | PromiseLike<void>
		onCancel?: () => void | PromiseLike<void>
	} = $props()
</script>

<AuthShell title={t('Welcome back!')} subtitle={t('Your account is currently deactivated.')}>
	<div class="flex w-full max-w-md flex-col items-stretch gap-6">
		<AccountSummary {account} />
		<p class="text-muted-foreground text-center">{t('Reactivating makes your profile and content visible again.')}</p>
		<div class="flex flex-col gap-3">
			<ActionButton class="w-full" action={onReactivate}>{t('Yes, reactivate my account')}</ActionButton>
			{#if onCancel}
				<ActionButton variant="secondary" class="w-full" action={onCancel}>{t('Cancel')}</ActionButton>
			{/if}
		</div>
	</div>
</AuthShell>
