<script lang="ts">
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left'
	import type { Snippet } from 'svelte'
	import AccountMenu from '$lib/components/identity/account-menu.svelte'
	import LocaleSelector from '$lib/components/locale-selector.svelte'
	import { Button } from '$lib/components/ui/button'
	import { Separator } from '$lib/components/ui/separator'
	import {
		Sidebar,
		SidebarContent,
		SidebarFooter,
		SidebarGroup,
		SidebarGroupContent,
		SidebarHeader,
		SidebarInset,
		SidebarMenu,
		SidebarMenuButton,
		SidebarMenuItem,
		SidebarProvider,
		SidebarTrigger,
	} from '$lib/components/ui/sidebar'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import { getCustomization } from '$lib/customization'
	import { t } from '$lib/i18n.svelte'
	import { shortLinkTitle } from '$lib/links'
	import { getRouter } from '$lib/router.svelte'
	import { type AccountShellLink, isCurrentPath, setAccountShellLinks } from './account-shell-links'

	// The reference's AccountShell: the sidebar with the collapsible rail, the sheet on phones, Cmd or Ctrl+B and the
	// remembered open state, and the inset with its sticky header. It owns the page frame, including the title. The
	// links arrive translated, the layout builds them with t() in a $derived.
	let {
		title,
		base,
		links,
		prepend,
		children,
	}: {
		title?: string
		/** The account home, and the target of the back button on phones. */
		base: AccountShellLink
		links: readonly AccountShellLink[]
		prepend?: Snippet
		children?: Snippet
	} = $props()

	setAccountShellLinks(() => links)
	const router = getRouter()
	const { logo, name, links: footerLinks } = getCustomization()

	const atBase = $derived(isCurrentPath(base.href, router.path))
	const titleString = $derived(title ?? name)
	const currentLink = $derived(links.find((link) => isCurrentPath(link.href, router.path)))
</script>

<svelte:head>
	{#if titleString}<title>{titleString}</title>{/if}
</svelte:head>

<SidebarProvider>
	<Sidebar collapsible="offcanvas">
		<SidebarHeader>
			<!-- A menu button so the brand row has the nav items' geometry. A div, there is nowhere to go. -->
			<SidebarMenu>
				<SidebarMenuItem>
					<SidebarMenuButton element="div" class="data-[slot=sidebar-menu-button]:p-1.5!">
						{#if logo}
							<img src={logo} alt={name || t('Logo')} class="h-5! w-auto max-w-24 shrink-0 object-contain" />
						{/if}
						<span class="text-base font-semibold">{titleString ?? name}</span>
					</SidebarMenuButton>
				</SidebarMenuItem>
			</SidebarMenu>
		</SidebarHeader>

		<SidebarContent>
			<SidebarGroup>
				<SidebarGroupContent class="flex flex-col gap-2">
					<!-- gap-1, so an active row and a hovered row next to it do not merge into one block. -->
					<SidebarMenu class="gap-1">
						{#each links as link (link.href)}
							<SidebarMenuItem>
								<!-- The background marks the current page, so the active row is not bolded. Taller rows
								with 16px text, the sidebar is the phone's main navigation. -->
								<SidebarMenuButton
									element="a"
									href={link.href}
									isActive={link === currentLink}
									aria-current={link === currentLink ? 'page' : undefined}
									class="h-10 gap-3 px-3 text-base data-active:font-normal [&_svg]:size-5"
								>
									{#if link.Icon}<link.Icon aria-hidden="true" />{/if}
									<span>{link.title}</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						{/each}
					</SidebarMenu>
				</SidebarGroupContent>
			</SidebarGroup>

			<!-- mt-auto pins the host's links to the bottom of the sidebar, above the account menu. -->
			{#if footerLinks && footerLinks.length > 0}
				<SidebarGroup class="mt-auto">
					<SidebarGroupContent>
						<SidebarMenu class="gap-1">
							{#each footerLinks as link (link.href)}
								<SidebarMenuItem>
									<SidebarMenuButton class="h-9 px-3 text-sm">
										{#snippet child({ props })}
											<LinkExternal {...props} href={link.href} rel={link.rel}>
												<span>{shortLinkTitle(link)}</span>
											</LinkExternal>
										{/snippet}
									</SidebarMenuButton>
								</SidebarMenuItem>
							{/each}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			{/if}
		</SidebarContent>

		<SidebarFooter>
			<LocaleSelector class="w-full" />
			<AccountMenu />
		</SidebarFooter>
	</Sidebar>

	<SidebarInset>
		<header class="bg-background sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b px-4">
			<!-- On a sub-page the phone header goes back to the account home. The trigger stays on desktop. -->
			{#if !atBase}
				<Button variant="ghost" size="icon" class="-ml-1 md:hidden" aria-label={t('Back')} href={base.href}>
					<ArrowLeftIcon />
				</Button>
			{/if}
			<SidebarTrigger aria-label={t('Navigation')} class={atBase ? undefined : 'max-md:hidden'} />
			<!-- self-center overrides the separator's self-stretch, which with a set h-4 pins it to the top. -->
			<Separator orientation="vertical" class="mr-2 data-vertical:h-4 data-vertical:self-center" />
			{#if currentLink?.title}
				<h2 class="text-lg font-semibold">{currentLink.title}</h2>
			{/if}
			<!-- The sidebar shows the brand on desktop. On phones it is closed, so the header shows it. -->
			{#if logo || name}
				<div class="ml-auto flex min-w-0 items-center gap-2 md:hidden">
					{#if logo}
						<img src={logo} alt={name || t('Logo')} class="h-5 w-auto max-w-24 shrink-0 object-contain" />
					{/if}
					{#if name}<span class="truncate text-sm font-medium">{name}</span>{/if}
				</div>
			{/if}
		</header>

		{@render prepend?.()}

		<main class="mx-auto flex w-full max-w-4xl min-w-0 flex-col gap-4 p-4 md:p-6">
			{@render children?.()}
		</main>
	</SidebarInset>
</SidebarProvider>
