<script lang="ts">
	import type { CustomizationData } from '@atproto/oauth-provider-api'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { setCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'

	let { customization, title }: { customization: CustomizationData; title: string } = $props()
	// svelte-ignore state_referenced_locally
	setCustomization(customization)
</script>

<AuthShell {title}>
	<p class="text-muted-foreground text-center">{t('This page is not built yet.')}</p>
</AuthShell>
