<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLAttributes } from 'svelte/elements'
	import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '$lib/components/ui/card'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import { getCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'
	import LocaleSelector from '$lib/components/locale-selector.svelte'
	import { shortLinkTitle } from '$lib/links'
	import { cn } from '$lib/utils'

	// The reference's AuthShell: the authorize-flow page frame, with its title, the card, and the footer links.
	let {
		title,
		subtitle,
		documentTitle = title,
		class: className,
		children,
		...rest
	}: HTMLAttributes<HTMLDivElement> & {
		title?: string
		subtitle?: Snippet | string
		documentTitle?: string
	} = $props()

	const { logo, name, links } = getCustomization()

	// The branded background lives on <html> so it also covers overscroll and the safe areas on phones.
	$effect(() => {
		const root = document.documentElement
		root.classList.add('auth-background')
		return () => root.classList.remove('auth-background')
	})
</script>

<svelte:head>
	{#if documentTitle}<title>{documentTitle}</title>{/if}
</svelte:head>

<div class="flex min-h-svh flex-col items-center justify-center gap-6 p-4 sm:p-6 md:p-10">
	<div {...rest} class={cn('max-w-auth-card flex w-full flex-col', className)}>
		<Card class="[--card-spacing:--spacing(6)]">
			{#if logo || name}
				<div class="flex items-center justify-center px-(--card-spacing) pt-2">
					{#if logo}
						<img src={logo} alt={name || t('Logo')} class="h-9 w-auto max-w-32 object-contain" />
					{:else}
						<span class="text-lg font-semibold">{name}</span>
					{/if}
				</div>
			{/if}

			{#if title || subtitle}
				<CardHeader class="gap-2 text-center">
					{#if title}
						<CardTitle class="text-2xl leading-tight font-semibold text-balance whitespace-pre-line">{title}</CardTitle>
					{/if}
					{#if subtitle}
						<CardDescription class="text-base">
							<p>{#if typeof subtitle === 'string'}{subtitle}{:else}{@render subtitle()}{/if}</p>
						</CardDescription>
					{/if}
				</CardHeader>
			{/if}

			<CardContent>{@render children?.()}</CardContent>

			<CardFooter class="flex-col justify-center gap-4 border-t-0 bg-transparent pt-2">
				<LocaleSelector class="text-action px-3 data-[size=sm]:h-10" />
				{#if links?.length}
					<div class="text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-base whitespace-nowrap">
						{#each links as link (link.href)}
							<LinkExternal href={link.href} rel={link.rel} class="hover:text-foreground rounded-sm transition-colors hover:underline">
								{shortLinkTitle(link)}
							</LinkExternal>
						{/each}
					</div>
				{/if}
			</CardFooter>
		</Card>
	</div>
</div>
