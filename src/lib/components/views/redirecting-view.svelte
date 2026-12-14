<script lang="ts">
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'

	// The reference's RedirectingView: shown after consent or rejection, with a link for when the automatic redirect
	// does not happen. The link waits out a cooldown so a slow navigation is not started twice.
	let {
		title,
		redirectUrl: url,
		redirectMode = 'assign',
		redirectCooldown = 5,
	}: {
		title: string
		redirectUrl: string
		redirectMode?: 'replace' | 'assign'
		/** Seconds before the link can be used. */
		redirectCooldown?: number
	} = $props()

	// svelte-ignore state_referenced_locally
	let cooldown = $state(redirectCooldown)
	$effect(() => {
		if (cooldown <= 0) return
		const timer = setTimeout(() => (cooldown -= 1), 1000)
		return () => clearTimeout(timer)
	})

	const canClick = $derived(cooldown === 0)
	// svelte-ignore state_referenced_locally
	let showLink = $state(redirectCooldown === 0)
	$effect(() => {
		if (canClick) showLink = true
	})

	// A replace that the browser blocks would leave the user stuck, so a second click allows the default
	// navigation, which adds a history entry but gets them there.
	let clicks = 0

	function onclick(event: MouseEvent) {
		if (!canClick) {
			event.preventDefault()
			return
		}
		// svelte-ignore state_referenced_locally
		cooldown = redirectCooldown
		clicks++
		if (redirectMode === 'replace' && clicks < 2) {
			event.preventDefault()
			window.location.replace(url)
		}
	}
</script>

<AuthShell {title}>
	<div class="flex w-full flex-col gap-4">
		<p class="text-center">{t('You are being redirected...')}</p>
		{#if showLink}
			<ActionButton
				href={url}
				{onclick}
				aria-disabled={!canClick}
				class={cn('w-full', !canClick && 'pointer-events-none opacity-50')}
			>
				<span class="truncate">{t('Click here if nothing happens')}</span>
			</ActionButton>
		{/if}
	</div>
</AuthShell>
