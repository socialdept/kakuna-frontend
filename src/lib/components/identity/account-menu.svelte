<script lang="ts">
	import EllipsisVerticalIcon from '@lucide/svelte/icons/ellipsis-vertical'
	import LogOutIcon from '@lucide/svelte/icons/log-out'
	import UsersIcon from '@lucide/svelte/icons/users'
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuGroup,
		DropdownMenuItem,
		DropdownMenuLabel,
		DropdownMenuSeparator,
		DropdownMenuTrigger,
	} from '$lib/components/ui/dropdown-menu'
	import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '$lib/components/ui/sidebar'
	import { getAccountApp, getAuthenticatedSession } from '$lib/account-app.svelte'
	import { t } from '$lib/i18n.svelte'
	import { getRouter } from '$lib/router.svelte'
	import { cn } from '$lib/utils'
	import AccountAvatar from './account-avatar.svelte'
	import AccountIdentifier from './account-identifier.svelte'
	import AccountName from './account-name.svelte'

	// The reference's AccountMenu: the account switcher in the sidebar footer. It opens below on phones and to the
	// side on desktop. Signing out drops the session, which sends the route guard back to /account. In the popup or
	// webview embedding, signing out is what "done" means, so it also leaves.
	let { class: className }: { class?: string } = $props()

	const authenticated = getAuthenticatedSession()
	const { leave } = getAccountApp()
	const sidebar = useSidebar()
	const router = getRouter()
</script>

<SidebarMenu>
	<SidebarMenuItem>
		<DropdownMenu>
			<DropdownMenuTrigger>
				{#snippet child({ props })}
					<SidebarMenuButton
						{...props}
						size="lg"
						aria-label={t('Account selector')}
						class={cn('aria-expanded:bg-muted', className)}
					>
						<AccountAvatar account={authenticated.account} size="lg" class="rounded-lg" />
						<div class="grid flex-1 text-left text-sm leading-tight">
							<AccountName account={authenticated.account} class="truncate font-medium" />
							<AccountIdentifier account={authenticated.account} class="text-foreground/70 truncate text-xs" />
						</div>
						<EllipsisVerticalIcon aria-hidden="true" class="ml-auto size-4" />
					</SidebarMenuButton>
				{/snippet}
			</DropdownMenuTrigger>

			<DropdownMenuContent class="min-w-56" side={sidebar.isMobile ? 'bottom' : 'right'} align="end" sideOffset={4}>
				<DropdownMenuGroup>
					<DropdownMenuLabel class="p-0 font-normal" aria-label={t('Account overview')}>
						<div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
							<AccountAvatar account={authenticated.account} size="lg" class="rounded-lg" />
							<div class="grid flex-1 text-left text-sm leading-tight">
								<AccountName account={authenticated.account} class="truncate font-medium" />
								<AccountIdentifier account={authenticated.account} class="text-muted-foreground truncate text-xs" />
							</div>
						</div>
					</DropdownMenuLabel>
				</DropdownMenuGroup>

				<DropdownMenuSeparator />

				<DropdownMenuGroup>
					{#if authenticated.canSwitchAccounts}
						<DropdownMenuItem class="w-full" onSelect={() => router.navigate('/account/sign-in')}>
							<UsersIcon aria-hidden="true" />
							{t('Select another account')}
						</DropdownMenuItem>
					{/if}
					<DropdownMenuItem
						class="w-full"
						onSelect={async () => {
							await authenticated.api.signOut({ did: authenticated.account.did })
							leave?.()
						}}
					>
						<LogOutIcon aria-hidden="true" />
						{t('Sign out')}
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	</SidebarMenuItem>
</SidebarMenu>
