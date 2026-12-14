<script lang="ts">
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { t } from '$lib/i18n.svelte'
</script>

<AuthShell title={t('Page not found')}>
	<ActionButton class="w-full" href="/account" aria-label={t('Back')}>{t('Back')}</ActionButton>
</AuthShell>
