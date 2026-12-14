<script lang="ts">
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { Separator } from '$lib/components/ui/separator'
	import { t } from '$lib/i18n.svelte'

	// The reference's AuthenticateWelcomeView. The card reads "Welcome" while the document title stays "Authenticate".
	let { onSignIn, onSignUp, onCancel }: { onSignIn?: () => void; onSignUp?: () => void; onCancel?: () => void } = $props()
</script>

<AuthShell
	documentTitle={t('Authenticate', undefined, 'AuthenticationPage')}
	title={t('Welcome')}
	subtitle={t('Please authenticate to continue')}
>
	<div class="flex w-full flex-col gap-3">
		{#if onSignUp}
			<ActionButton class="w-full" variant={onSignIn ? 'default' : 'secondary'} onclick={onSignUp}
				>{t('Create a new account')}</ActionButton
			>
		{/if}
		{#if onSignIn}
			<ActionButton class="w-full" variant={onSignUp ? 'secondary' : 'default'} onclick={onSignIn}>{t('Sign in', undefined, 'verb')}</ActionButton>
		{/if}
		{#if onCancel}
			<Separator class="my-2" />
			<ActionButton class="w-full" variant="secondary" onclick={onCancel}>{t('Cancel')}</ActionButton>
		{/if}
	</div>
</AuthShell>
