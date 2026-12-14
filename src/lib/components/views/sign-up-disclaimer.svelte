<script lang="ts">
	import type { LinkDefinition } from '@atproto/oauth-provider-api'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import { cn } from '$lib/utils'

	// The reference's SignUpDisclaimer, shown on the step that creates the account.
	let { links, class: className }: { links?: readonly LinkDefinition[]; class?: string } = $props()

	const tos = $derived(links?.find((l) => l.rel === 'terms-of-service'))
	const pp = $derived(links?.find((l) => l.rel === 'privacy-policy'))
</script>

{#snippet conditional(link: LinkDefinition | undefined, text: string)}
	{#if link}<LinkExternal class="text-foreground underline" href={link.href} rel={link.rel}>{text}</LinkExternal>{:else}{text}{/if}
{/snippet}

<p class={cn('text-muted-foreground text-sm', className)}>
	By creating an account you agree to the {@render conditional(tos, 'Terms of Service')} and the {@render conditional(
		pp,
		'Privacy Policy',
	)} of this service.
</p>
