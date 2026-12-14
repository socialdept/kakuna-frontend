<script lang="ts">
	import type { ActiveAccountSession } from '@atproto/oauth-provider-api'
	import MonitorSmartphoneIcon from '@lucide/svelte/icons/monitor-smartphone'
	import { onDestroy } from 'svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import SessionList from '$lib/components/sessions/session-list.svelte'
	import { Badge } from '$lib/components/ui/badge'
	import { Button } from '$lib/components/ui/button'
	import DateAgo from '$lib/components/utils/date-ago.svelte'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { getNotifications } from '$lib/notifications.svelte'
	import { accountSessionsQuery, revokeAccountSession } from '$lib/sessions-data.svelte'
	import { browserName } from '$lib/user-agent'

	// The reference's /account/u/:id/devices: where the account is signed in, most recently seen first.
	const auth = getAuthenticatedSession()
	const notifications = getNotifications()
	const did = auth.account.did
	const query = accountSessionsQuery(auth.api, did)
	onDestroy(query.destroy)

	const sessions = $derived(
		[...(query.data ?? [])].sort(
			(a, b) => new Date(b.deviceMetadata.lastSeenAt).getTime() - new Date(a.deviceMetadata.lastSeenAt).getTime(),
		),
	)

	let pending = $state<Record<string, boolean>>({})
</script>

{#snippet deviceName(session: ActiveAccountSession)}
	<span class="flex min-w-0 items-center gap-2">
		<span class="truncate">{browserName(session.deviceMetadata.userAgent) || 'Unknown user agent'}</span>
		{#if session.isCurrentDevice}
			<Badge variant="secondary" class="shrink-0">This device</Badge>
		{/if}
	</span>
{/snippet}

{#snippet ipAddress(session: ActiveAccountSession)}{session.deviceMetadata.ipAddress}{/snippet}

{#snippet lastSeen(session: ActiveAccountSession)}<DateAgo date={session.deviceMetadata.lastSeenAt} />{/snippet}

{#snippet signOut(session: ActiveAccountSession)}
	<Button
		variant="secondary"
		size="sm"
		class="shrink-0"
		disabled={session.isCurrentDevice || pending[session.deviceId]}
		title={session.isCurrentDevice ? 'Cannot remove current device' : undefined}
		onclick={async () => {
			pending[session.deviceId] = true
			try {
				await revokeAccountSession(auth.api, notifications, query, { did, deviceId: session.deviceId })
			} catch (err) {
				console.warn('Failed to revoke account session', err)
			} finally {
				pending[session.deviceId] = false
			}
		}}
	>
		Sign out
	</Button>
{/snippet}

{#if query.error && !query.data}
	<Notice role="status">
		Failed to load your devices
		{#snippet action({ variant })}
			<Button size="sm" {variant} onclick={() => void query.refresh()}>Retry</Button>
		{/snippet}
	</Notice>
{:else}
	<div class="flex flex-col gap-4">
		<p class="text-muted-foreground text-base leading-snug">
			Where your account is signed in. Sign out of anything you don't recognize.
		</p>

		<SessionList
			items={sessions}
			loading={!query.data}
			rowKey={(session) => `${did}@${session.deviceId}`}
			searchText={(session) => [session.deviceMetadata.userAgent, session.deviceMetadata.ipAddress].join(' ')}
			filterLabel="Filter devices"
			emptyIcon={MonitorSmartphoneIcon}
			empty="Looks like you aren't logged in on any other devices."
			mobileTitle={deviceName}
			columns={[
				{ header: 'Device', cellClassName: 'font-medium', hideOnMobile: true, cell: deviceName },
				{ header: 'IP address', cellClassName: 'font-mono text-xs', cell: ipAddress },
				{ header: 'Last seen', className: 'whitespace-nowrap', cellClassName: 'text-muted-foreground', cell: lastSeen },
			]}
			action={signOut}
		/>
	</div>
{/if}
