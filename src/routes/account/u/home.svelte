<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right'
	import CustomizationName from '$lib/components/customization-name.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import AccountSummary from '$lib/components/identity/account-summary.svelte'
	import { getAccountShellLinks, isCurrentPath } from '$lib/components/layouts/account-shell-links'
	import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '$lib/components/ui/item'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { t } from '$lib/i18n.svelte'
	import { accountPath, getRouter } from '$lib/router.svelte'

	// The reference's account home: the summary, who hosts the account, and the shell's links as a list with their
	// descriptions. The current page, the "Home" entry, is left out of the list.
	const authenticated = getAuthenticatedSession()
	const shellLinks = getAccountShellLinks()
	const router = getRouter()

	const links = $derived(shellLinks().filter((link) => !isCurrentPath(link.href, router.path)))
</script>

<div class="flex flex-col gap-8">
	<AccountSummary account={authenticated.account}>
		<!-- The newline only applies on phones. From md up the sentence fits on one line. The link has its own line. -->
		<p class="text-muted-foreground text-center text-sm whitespace-pre-line md:whitespace-normal">
			<Trans message={'Your Atmosphere account\nis hosted by <0/>.'} components={{ 0: name }} />
			<a href={accountPath(authenticated.account, 'about')} class="text-foreground mt-1 block underline underline-offset-4">
				{t('What does this mean?')}
			</a>
		</p>
	</AccountSummary>

	{#if links.length}
		<div class="flex flex-col gap-4">
			{#each links as { title, description, Icon, href } (href)}
				<!-- The reference's AccountRow rendered as a link. -->
				<Item
					element="a"
					{href}
					variant="outline"
					class="bg-muted/30 hover:bg-accent hover:text-accent-foreground w-full gap-4 px-4 py-3 text-left"
				>
					{#if Icon}
						<ItemMedia
							class="group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center bg-muted text-muted-foreground size-12 rounded-full border"
						>
							<Icon aria-hidden="true" class="size-6" />
						</ItemMedia>
					{/if}
					<ItemContent class="min-w-0 gap-0.5">
						<ItemTitle class="w-full text-lg leading-tight">
							<span class="block min-w-0 truncate font-semibold">{title}</span>
						</ItemTitle>
						{#if description}
							<ItemDescription class="text-base leading-tight">{description}</ItemDescription>
						{/if}
					</ItemContent>
					<ItemActions>
						<ChevronRightIcon aria-hidden="true" class="text-muted-foreground size-5 shrink-0" />
					</ItemActions>
				</Item>
			{/each}
		</div>
	{/if}
</div>

{#snippet name()}<CustomizationName />{/snippet}
