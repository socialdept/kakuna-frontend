<script lang="ts">
	import type { ActiveOAuthSession } from '@atproto/oauth-provider-api'
	import CircleHelpIcon from '@lucide/svelte/icons/circle-help'
	import GlobeIcon from '@lucide/svelte/icons/globe'
	import { onDestroy } from 'svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import OAuthSessionDetailsDialog from '$lib/components/sessions/oauth-session-details-dialog.svelte'
	import SessionList from '$lib/components/sessions/session-list.svelte'
	import { Button } from '$lib/components/ui/button'
	import { Popover, PopoverContent, PopoverTrigger } from '$lib/components/ui/popover'
	import DateAgo from '$lib/components/utils/date-ago.svelte'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { getNotifications } from '$lib/notifications.svelte'
	import { oauthClientIdentifier, oauthClientName } from '$lib/oauth-client'
	import { oauthSessionsQuery, revokeOAuthSession } from '$lib/sessions-data.svelte'

	// The reference's /account/u/:id/apps: the apps that can use the account, most recently used first.
	const auth = getAuthenticatedSession()
	const notifications = getNotifications()
	const did = auth.account.did
	const query = oauthSessionsQuery(auth.api, did)
	onDestroy(query.destroy)

	const sessions = $derived(
		[...(query.data ?? [])].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
	)

	const dateFormat = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
	const name = (session: ActiveOAuthSession) =>
		oauthClientName({ clientId: session.clientId, clientMetadata: session.clientMetadata })
	const identifier = (session: ActiveOAuthSession) => oauthClientIdentifier({ clientId: session.clientId })
</script>

{#snippet clientName(session: ActiveOAuthSession)}<span class="truncate">{name(session)}</span>{/snippet}

{#snippet clientIdentifier(session: ActiveOAuthSession)}<span class="truncate">{identifier(session)}</span>{/snippet}

{#snippet authorized(session: ActiveOAuthSession)}{dateFormat.format(new Date(session.createdAt))}{/snippet}

{#snippet lastAccessed(session: ActiveOAuthSession)}<DateAgo date={session.updatedAt} />{/snippet}

{#snippet lastAccessedHeader()}
	<span class="inline-flex items-center gap-1">
		Last accessed
		<Popover>
			<PopoverTrigger>
				{#snippet child({ props })}
					<button
						{...props}
						type="button"
						aria-label="Why is this time so recent?"
						class="hover:text-foreground focus-visible:ring-ring rounded-full focus-visible:ring-2 focus-visible:outline-none"
					>
						<CircleHelpIcon aria-hidden="true" class="size-3.5" />
					</button>
				{/snippet}
			</PopoverTrigger>
			<PopoverContent class="max-w-xs text-sm font-normal">
				<p>
					Apps may access your account in the background (to check notifications, sync data, etc.) even when you're
					not actively using them. This is normal behavior and will update the "last accessed" time.
				</p>
			</PopoverContent>
		</Popover>
	</span>
{/snippet}

{#snippet details(session: ActiveOAuthSession)}
	<OAuthSessionDetailsDialog
		clientName={name(session)}
		clientIdentifier={identifier(session)}
		scope={session.scope ?? session.clientMetadata?.scope}
		userDid={did}
		onRevoke={() => revokeOAuthSession(auth.api, notifications, query, { did, tokenId: session.tokenId })}
	>
		{#snippet trigger({ props })}
			<Button {...props} variant="secondary" size="sm" class="shrink-0">Details</Button>
		{/snippet}
	</OAuthSessionDetailsDialog>
{/snippet}

{#if query.error && !query.data}
	<Notice role="status">
		Failed to load connected apps
		{#snippet action({ variant })}
			<Button size="sm" {variant} onclick={() => void query.refresh()}>Retry</Button>
		{/snippet}
	</Notice>
{:else}
	<div class="flex flex-col gap-4">
		<p class="text-muted-foreground text-base leading-snug">
			Apps that can use your account. Revoke any you no longer use.
		</p>

		<SessionList
			items={sessions}
			loading={!query.data}
			rowKey={(session) => session.tokenId}
			searchText={(session) => [session.clientId, session.clientMetadata?.client_name].join(' ')}
			filterLabel="Filter apps"
			emptyIcon={GlobeIcon}
			empty="It appears that you haven’t used this account to sign in to any apps yet."
			mobileTitle={clientName}
			columns={[
				{ header: 'App', className: 'w-1/3 max-w-0 truncate', cellClassName: 'font-medium', hideOnMobile: true, cell: clientName },
				{ header: 'Client', className: 'w-1/2 max-w-0 truncate', cellClassName: 'font-mono text-xs', cell: clientIdentifier },
				{ header: 'Authorized', className: 'whitespace-nowrap', cellClassName: 'text-muted-foreground', cell: authorized },
				{ header: lastAccessedHeader, className: 'whitespace-nowrap', cellClassName: 'text-muted-foreground', cell: lastAccessed },
			]}
			action={details}
		/>
	</div>
{/if}
