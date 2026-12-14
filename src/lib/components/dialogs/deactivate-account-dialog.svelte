<script lang="ts">
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import DialogShell from './dialog-shell.svelte'

	// The reference's DeactivateAccountDialog.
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
	title={t('Deactivate account')}
	description={t('Your content (profile, posts, feeds, lists, etc.) will be hidden from the Bluesky app and across the Atmosphere network.')}
	dismissable={!submitting}
>
	<FormShell
		submitVariant="destructive"
		submitLabel={t('Yes, Deactivate')}
		onCancel={() => (open = false)}
		onLoadingChange={(v) => (submitting = v)}
		handler={async () => {
			await onConfirm()
			open = false
		}}
	>
		<Notice role="note" class="text-sm">{t('There is no time limit for account deactivation, come back any time.')}</Notice>
		<Notice role="note" class="text-sm">
			{t('Every app currently connected to your account, as well as any "app passwords" you\'ve created, will be revoked. You\'ll need to sign back in when you reactivate.')}
		</Notice>
		<Notice role="warning" class="text-sm">
			{t('If you\'re trying to change your handle or email, do so before you deactivate.')}
		</Notice>
	</FormShell>
</DialogShell>
