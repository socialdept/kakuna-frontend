<script lang="ts">
	import type { Snippet } from 'svelte'
	import DialogShell from '$lib/components/dialogs/dialog-shell.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import { Button } from '$lib/components/ui/button'
	import { t } from '$lib/i18n.svelte'

	// The reference's OAuthSessionDetailsDialog: what an app can do with the account, and a button to revoke it.
	// The reference lists the permissions with ScopeDescription, which the consent page ports. Until then this lists
	// the granted scopes as they are.
	let {
		clientName,
		clientIdentifier,
		scope,
		onRevoke,
		trigger,
	}: {
		clientName: string
		clientIdentifier: string
		scope?: string
		userDid?: string
		onRevoke: () => void | PromiseLike<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
	} = $props()

	let open = $state(false)
	let submitting = $state(false)
	const hasIdentityOnlyAccess = $derived(!scope || scope === 'atproto')
	const scopes = $derived((scope ?? '').split(' ').filter((s) => s && s !== 'atproto'))
</script>

<DialogShell {trigger} title={clientName} description={clientIdentifier} bind:open dismissable={!submitting}>
	<FormShell
		submitVariant="destructive"
		submitLabel={t('Revoke access', undefined, 'OAuthApp')}
		onLoadingChange={(loading) => (submitting = loading)}
		handler={async () => {
			await onRevoke()
			open = false
		}}
	>
		{#snippet actions()}
			<Button variant="secondary" disabled={submitting} onclick={() => (open = false)}>{t('Close')}</Button>
		{/snippet}
		{#if hasIdentityOnlyAccess}
			<p>{t('This app can uniquely identify you through your account.')}</p>
		{:else}
			<p>{t('This app has access to your account with the following permissions:')}</p>
			<ul class="text-muted-foreground flex flex-col gap-1 font-mono text-xs break-all">
				{#each scopes as s (s)}<li>{s}</li>{/each}
			</ul>
		{/if}
	</FormShell>
</DialogShell>
