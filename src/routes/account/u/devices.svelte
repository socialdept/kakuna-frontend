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
	import { t } from '$lib/i18n.svelte'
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
		<span class="truncate">{browserName(session.deviceMetadata.userAgent) || t('Unknown user agent', undefined, 'device list')}</span>
		{#if session.isCurrentDevice}
			<Badge variant="secondary" class="shrink-0">{t('This device', undefined, 'device list')}</Badge>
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
		title={session.isCurrentDevice ? t('Cannot remove current device') : undefined}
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
		{t('Sign out', undefined, 'device list')}
	</Button>
{/snippet}

{#if query.error && !query.data}
	<Notice role="status">
		{t('Failed to load your devices')}
		{#snippet action({ variant })}
			<Button size="sm" {variant} onclick={() => void query.refresh()}>{t('Retry')}</Button>
		{/snippet}
	</Notice>
{:else}
	<div class="flex flex-col gap-4">
		<p class="text-muted-foreground text-base leading-snug">
			{t('Where your account is signed in. Sign out of anything you don\'t recognize.')}
		</p>

		<SessionList
			items={sessions}
			loading={!query.data}
			rowKey={(session) => `${did}@${session.deviceId}`}
			searchText={(session) => [session.deviceMetadata.userAgent, session.deviceMetadata.ipAddress].join(' ')}
			filterLabel={t('Filter devices')}
			emptyIcon={MonitorSmartphoneIcon}
			empty={t('Looks like you aren\'t logged in on any other devices.')}
			mobileTitle={deviceName}
			columns={[
				{ header: t('Device', undefined, 'device list'), cellClassName: 'font-medium', hideOnMobile: true, cell: deviceName },
				{ header: t('IP address', undefined, 'device list'), cellClassName: 'font-mono text-xs', cell: ipAddress },
				{ header: t('Last seen', undefined, 'device list'), className: 'whitespace-nowrap', cellClassName: 'text-muted-foreground', cell: lastSeen },
			]}
			action={signOut}
		/>
	</div>
{/if}
