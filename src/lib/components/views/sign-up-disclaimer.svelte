<script lang="ts">
	import type { LinkDefinition } from '@atproto/oauth-provider-api'
	import type { Snippet } from 'svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import { cn } from '$lib/utils'

	// The reference's SignUpDisclaimer, shown on the step that creates the account.
	let { links, class: className }: { links?: readonly LinkDefinition[]; class?: string } = $props()

	const tos = $derived(links?.find((l) => l.rel === 'terms-of-service'))
	const pp = $derived(links?.find((l) => l.rel === 'privacy-policy'))
</script>

{#snippet conditional(link: LinkDefinition | undefined, children: Snippet)}
	{#if link}<LinkExternal class="text-foreground underline" href={link.href} rel={link.rel}>{@render children()}</LinkExternal
		>{:else}{@render children()}{/if}
{/snippet}
{#snippet tosLink(children: Snippet)}{@render conditional(tos, children)}{/snippet}
{#snippet ppLink(children: Snippet)}{@render conditional(pp, children)}{/snippet}

<p class={cn('text-muted-foreground text-sm', className)}>
	<Trans
		message="By creating an account you agree to the <0>Terms of Service</0> and the <1>Privacy Policy</1> of this service."
		components={{ 0: tosLink, 1: ppLink }}
	/>
</p>
