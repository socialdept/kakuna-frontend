<script lang="ts">
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import DialogShell from './dialog-shell.svelte'

	// The reference's ReactivateAccountDialog.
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
	title={t('Reactivate account')}
	description={t('Your profile, posts, feeds, and lists will become visible again across the Atmosphere network. That includes the Bluesky app and any other Atmosphere app you use with this account.')}
	dismissable={!submitting}
>
	<FormShell
		submitVariant="default"
		submitLabel={t('Reactivate')}
		onCancel={() => (open = false)}
		onLoadingChange={(v) => (submitting = v)}
		handler={async () => {
			await onConfirm()
			open = false
		}}
	>
		<Notice role="note" class="text-sm">{t('You can deactivate your account again at any time from this page.')}</Notice>
	</FormShell>
</DialogShell>
