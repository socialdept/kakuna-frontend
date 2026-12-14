<script lang="ts">
	import type { CustomizationData } from '@atproto/oauth-provider-api'
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { setCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'

	// The reference's cookie error page, shown on iOS when the browser dropped the authorize page's cookies. Try again
	// submits the request once more, and the time after that the app gets the error.
	let { customization, continueUrl }: { customization: CustomizationData; continueUrl: string } = $props()

	// svelte-ignore state_referenced_locally
	setCustomization(customization)

	const url = $derived(new URL(continueUrl))
	const params = $derived(Array.from(new Map(url.searchParams)))
</script>

<AuthShell
	title={t('Cookies are blocked')}
	subtitle={t('Sign-in needs cookies, and your browser isn\'t accepting them.')}
>
	<form action={url.origin} method="GET" class="flex flex-col gap-5">
		{#each params as [key, value] (key)}
			<input type="hidden" name={key} {value} />
		{/each}

		<p class="text-muted-foreground text-center text-sm leading-snug">
			{t('If this keeps happening, allow cookies for {hostname} in your browser\'s privacy settings.', {
				hostname: url.hostname,
			})}
		</p>

		<ActionButton type="submit" class="w-full">{t('Try again')}</ActionButton>
	</form>
</AuthShell>
