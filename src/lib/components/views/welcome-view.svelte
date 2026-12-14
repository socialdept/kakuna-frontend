<script lang="ts">
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { Separator } from '$lib/components/ui/separator'

	// The reference's AuthenticateWelcomeView. The card reads "Welcome" while the document title stays "Authenticate".
	let { onSignIn, onSignUp, onCancel }: { onSignIn?: () => void; onSignUp?: () => void; onCancel?: () => void } = $props()
</script>

<AuthShell documentTitle="Authenticate" title="Welcome" subtitle="Please authenticate to continue">
	<div class="flex w-full flex-col gap-3">
		{#if onSignUp}
			<ActionButton class="w-full" variant={onSignIn ? 'default' : 'secondary'} onclick={onSignUp}>Create a new account</ActionButton>
		{/if}
		{#if onSignIn}
			<ActionButton class="w-full" variant={onSignUp ? 'secondary' : 'default'} onclick={onSignIn}>Sign in</ActionButton>
		{/if}
		{#if onCancel}
			<Separator class="my-2" />
			<ActionButton class="w-full" variant="secondary" onclick={onCancel}>Cancel</ActionButton>
		{/if}
	</div>
</AuthShell>
