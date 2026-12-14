<script lang="ts">
	import ShieldCheckIcon from '@lucide/svelte/icons/shield-check'
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import DialogShell from './dialog-shell.svelte'

	// The reference's EnableEmailAuthFactorDialog: a form with only its action row, so the submit keeps the form's
	// pending and error state.
	let {
		onConfirm,
		trigger,
	}: { onConfirm: () => void | PromiseLike<void>; trigger: Snippet<[{ props: Record<string, unknown> }]> } = $props()

	let open = $state(false)
	let submitting = $state(false)
</script>

<DialogShell
	bind:open
	{trigger}
	title={t('Enable two-factor authentication')}
	description={t('Require an email code to sign in to your account.')}
	dismissable={!submitting}
>
	<FormShell
		submitLabel={t('Enable')}
		onCancel={() => (open = false)}
		onLoadingChange={(v) => (submitting = v)}
		handler={async () => {
			await onConfirm()
			open = false
		}}
	>
		{#snippet submitIcon()}<ShieldCheckIcon aria-hidden="true" />{/snippet}
	</FormShell>
</DialogShell>
