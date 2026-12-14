<script lang="ts" module>
	import { type CollectionParam, type LxmParam, RepoPermission, RpcPermission, type ScopePermissionsTransition } from '@atproto/oauth-scopes'

	const isOfficialBlueskyAppviewServiceId = (aud: string) => aud === 'did:web:bsky.app#bsky_appview'
	const isBskyAppNsid = (nsid: string) => nsid.startsWith('app.bsky.')
	const isBskyChatNsid = (nsid: string) => nsid.startsWith('chat.bsky.')

	function scopeEnablesChat(scope: string): boolean {
		if (scope === 'transition:chat.bsky') return true
		const rpc = RpcPermission.fromString(scope)
		if (!rpc) return false
		// Official Bluesky chat is not hosted by the appview service.
		if (isOfficialBlueskyAppviewServiceId(rpc.aud)) return false
		return rpc.lxm.includes('*') || rpc.lxm.some(isBskyChatNsid)
	}

	function isBlueskySpecificNsid(nsid: CollectionParam | LxmParam): boolean {
		return nsid === '*'
			? false
			: nsid === 'com.atproto.moderation.createReport' || isBskyAppNsid(nsid) || isBskyChatNsid(nsid)
	}

	function scopeEnablesBskyAppRepo(scope: string): boolean {
		if (scope === 'transition:generic') return true
		const repo = RepoPermission.fromString(scope)
		if (!repo) return false
		return repo.collection.includes('*') || repo.collection.some(isBlueskySpecificNsid)
	}

	const privateBskyMethods = [
		'app.bsky.actor.getPreferences',
		'app.bsky.graph.block',
		'app.bsky.graph.muteActor',
		'app.bsky.graph.muteActorList',
		'app.bsky.graph.muteThread',
		'app.bsky.graph.unmuteActor',
		'app.bsky.graph.unmuteActorList',
		'app.bsky.graph.unmuteThread',
		'app.bsky.graph.getMutes',
		'*',
	]

	function scopeEnablesPrivateBskyAppMethods(scope: string): boolean {
		if (scope === 'transition:generic') return true
		const rpc = RpcPermission.fromString(scope)
		if (!rpc) return false
		return privateBskyMethods.some((m) => (rpc.lxm as readonly string[]).includes(m))
	}

	/**
	 * True when every repo and rpc permission targets Bluesky-specific collections or methods, which the Bluesky
	 * cards describe, so the generic per-collection details are redundant.
	 */
	export function hasOnlyBskyAppSpecificPermissions(permissions: ScopePermissionsTransition): boolean {
		if (permissions.allowsAccount({ attr: 'repo', action: 'manage' })) return false
		let foundOne = false
		for (const s of permissions.scopes) {
			const rpc = RpcPermission.fromString(s)
			if (rpc) {
				foundOne = true
				if (isOfficialBlueskyAppviewServiceId(rpc.aud)) continue
				if (rpc.lxm.every(isBlueskySpecificNsid)) continue
				return false
			}
			const repo = RepoPermission.fromString(s)
			if (repo) {
				foundOne = true
				if (repo.collection.every(isBlueskySpecificNsid)) continue
				return false
			}
		}
		return foundOne
	}
</script>

<script lang="ts">
	import AtomIcon from '@lucide/svelte/icons/atom'
	import BadgeCheckIcon from '@lucide/svelte/icons/badge-check'
	import BookOpenIcon from '@lucide/svelte/icons/book-open'
	import HandIcon from '@lucide/svelte/icons/hand'
	import IdCardIcon from '@lucide/svelte/icons/id-card'
	import MailIcon from '@lucide/svelte/icons/mail'
	import MessageCircleMoreIcon from '@lucide/svelte/icons/message-circle-more'
	import UserIcon from '@lucide/svelte/icons/user'
	import UsersIcon from '@lucide/svelte/icons/users'
	import { IncludeScope, ScopePermissionsTransition as Permissions, listSpacePermissions } from '@atproto/oauth-scopes'
	import type { Snippet } from 'svelte'
	import type { HTMLAttributes } from 'svelte/elements'
	import Trans from '$lib/components/i18n/trans.svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import type { PermissionSets, SpaceHandles, Spaces } from '$lib/authorize-data'
	import { t } from '$lib/i18n.svelte'
	import { langProp } from '$lib/lang'
	import {
		SPACE_ACCESS_LEVELS,
		type SpaceAccessContext,
		type SpaceAccessRow,
		buildSpaceAccessRows,
		highestSpaceAccessLevel,
	} from '$lib/space-access'
	import ButterflyIcon from '../butterfly-icon.svelte'
	import DescriptionCard from '../description-card.svelte'
	import RepoTable from './repo-table.svelte'
	import RpcMethodsTable from './rpc-methods-table.svelte'
	import SpaceDetails from './space-details.svelte'
	import SpaceLabel from './space-label.svelte'
	import SpaceSummary from './space-summary.svelte'

	// The reference's ScopeDescription: one card per kind of access the scope grants, from email and identity to
	// permission sets and spaces, with the warnings that go with them.
	let {
		scope,
		permissionSets,
		spaces,
		spaceHandles,
		userDid,
		clientTrusted = false,
		clientFirstParty = false,
		consent = false,
		allowEmail,
		onAllowEmail,
		class: className = '',
		...attrs
	}: HTMLAttributes<HTMLDivElement> & {
		clientTrusted?: boolean
		clientFirstParty?: boolean
		scope?: string
		permissionSets?: PermissionSets
		spaces?: Spaces
		spaceHandles?: SpaceHandles
		/** The DID of the account the scope is, or would be, granted for. */
		userDid?: string
		/** On the consent screen, space access is warned about and access to every space must be acknowledged. */
		consent?: boolean
		allowEmail?: boolean
		onAllowEmail?: (allowed: boolean) => void
	} = $props()

	const includeScopes = $derived(
		Array.from(
			new Set(
				scope
					?.split(' ')
					.map((v) => IncludeScope.fromString(v))
					.filter((v) => v != null),
			),
		),
	)
	const permissions = $derived(new Permissions(scope))
	const spaceContext: SpaceAccessContext = $derived({ spaces, spaceHandles, userDid })
	// Only the spaces asked for directly. A permission set's spaces are described by its own card and never warn.
	const spaceRows = $derived(buildSpaceAccessRows(listSpacePermissions(permissions.scopes), spaceContext))

	const emailAction = $derived(
		(['manage', 'read'] as const).find((action) => permissions.allowsAccount({ attr: 'email', action })),
	)
	const identityAttr = $derived(
		permissions.allowsIdentity({ attr: '*' }) ? '*' : permissions.allowsIdentity({ attr: 'handle' }) ? 'handle' : null,
	)
	const onlyBsky = $derived(hasOnlyBskyAppSpecificPermissions(permissions))
	const hasBskyAppRepo = $derived(permissions.scopes.some(scopeEnablesBskyAppRepo))
	const hasBskyAppRpc = $derived(permissions.scopes.some(scopeEnablesPrivateBskyAppMethods))
	// Broad write access to the repository, as opposed to a few app.bsky collections. Only broad access gets the
	// blanket "profile, posts, likes and follows" wording, so a narrow request is not overstated.
	const hasBroadBskyAppRepo = $derived(
		permissions.hasTransitionGeneric ||
			permissions.allowsRepo({ collection: '*', action: 'create' }) ||
			permissions.allowsRepo({ collection: '*', action: 'update' }) ||
			permissions.allowsRepo({ collection: '*', action: 'delete' }),
	)
	const showBskyDetails = $derived(!hasBroadBskyAppRepo && onlyBsky)
	const enablesChat = $derived(permissions.hasTransitionChatBsky || permissions.scopes.some(scopeEnablesChat))
	const fullRepo = $derived(
		permissions.hasTransitionGeneric ||
			permissions.allowsAccount({ attr: 'repo', action: 'manage' }) ||
			(permissions.allowsRepo({ collection: '*', action: 'create' }) &&
				permissions.allowsRepo({ collection: '*', action: 'delete' }) &&
				permissions.allowsRepo({ collection: '*', action: 'update' })),
	)
	const anyRepo = $derived(permissions.scopes.some((s) => RepoPermission.fromString(s) != null))
	const anyRpc = $derived(permissions.scopes.some((s) => RpcPermission.fromString(s) != null))

	const spaceGroups = $derived.by(() => {
		const authorities = new Map<string, SpaceAccessRow[]>()
		const broad: SpaceAccessRow[] = []
		for (const row of spaceRows) {
			if (row.level === 'authority') {
				const list = authorities.get(row.authority)
				if (list) list.push(row)
				else authorities.set(row.authority, [row])
			} else {
				broad.push(row)
			}
		}
		// The most alarming first, so a long list never hides it.
		broad.sort((a, b) => SPACE_ACCESS_LEVELS.indexOf(b.level) - SPACE_ACCESS_LEVELS.indexOf(a.level))
		return { authorities: Array.from(authorities), broad }
	})
	const spaceLevel = $derived(highestSpaceAccessLevel(spaceRows))
</script>

{#snippet icon(Icon: typeof UserIcon)}<Icon class="size-6" />{/snippet}
{#snippet bold(children: Snippet)}<b>{@render children()}</b>{/snippet}
{#snippet code(children: Snippet)}<code>{@render children()}</code>{/snippet}
{#snippet spacesIntro()}
	{t(
		"Permissioned spaces (such as group chats, forums, or shared albums) hold data that's only visible to their members. The application requests the following access:",
	)}
{/snippet}

{#if !(permissions.scopes.size === 0 || (permissions.scopes.size === 1 && permissions.scopes.has('atproto')))}
	<div class="flex flex-col gap-2 {className}" {...attrs} role="list">
		{#if emailAction}
			<label class={onAllowEmail ? 'cursor-pointer' : undefined}>
				<DescriptionCard
					role="listitem"
					title={t('Email')}
					description={emailAction === 'manage'
						? t('Read and update your account\'s email address')
						: t('Read your account\'s email address')}
				>
					{#snippet image()}{@render icon(MailIcon)}{/snippet}
					{#snippet append()}
						{#if onAllowEmail}
							<input
								type="checkbox"
								class="border-input accent-primary m-2 size-4 shrink-0 rounded-[4px] border"
								checked={allowEmail}
								onchange={(e) => onAllowEmail(e.currentTarget.checked)}
							/>
						{/if}
					{/snippet}
				</DescriptionCard>
			</label>
		{/if}

		{#if identityAttr}
			<DescriptionCard role="listitem" title={t('Identity')}>
				{#snippet image()}{@render icon(IdCardIcon)}{/snippet}
				{#snippet description()}
					{#if identityAttr === '*'}<Trans
							message="Manage your <0>full identity</0> including your <1>@handle</1>"
							components={{ 0: bold, 1: bold }}
						/>{:else}<Trans message="Change your <0>@handle</0>" components={{ 0: bold }} />{/if}
				{/snippet}
			</DescriptionCard>
		{/if}

		{#if permissions.allowsAccount({ attr: 'status', action: 'manage' })}
			<DescriptionCard
				role="listitem"
				title={t('Account')}
				description={t('Temporarily activate or deactivate your account')}
			>
				{#snippet image()}{@render icon(UserIcon)}{/snippet}
			</DescriptionCard>
		{/if}

		{#if hasBskyAppRepo || hasBskyAppRpc}
			<DescriptionCard
				role="listitem"
				title="Bluesky"
				description={hasBroadBskyAppRepo && hasBskyAppRpc
					? t('Manage your profile, posts, likes and follows as well as read your private preferences')
					: hasBroadBskyAppRepo
						? t('Manage your profile, posts, likes and follows')
						: hasBskyAppRepo && hasBskyAppRpc
							? t('Access specific parts of your Bluesky account and read your private preferences')
							: hasBskyAppRepo
								? t('Access specific parts of your Bluesky account')
								: t('Read your private preferences')}
				extra={showBskyDetails ? bskyExtra : undefined}
				children={showBskyDetails ? bskyChildren : undefined}
			>
				{#snippet image()}<ButterflyIcon class="size-6" />{/snippet}
			</DescriptionCard>
		{/if}

		{#if enablesChat}
			<DescriptionCard role="listitem" title={t('Chat')} description={t('Read and send messages')}>
				{#snippet image()}{@render icon(MessageCircleMoreIcon)}{/snippet}
			</DescriptionCard>
		{/if}

		{#each includeScopes as includeScope, i (i)}
			{@const permissionSet = permissionSets?.[includeScope.nsid]}
			{@const nsid = includeScope.nsid}
			{@const setPermissions = permissionSet
				? new Permissions(includeScope.toScopes(permissionSet as unknown as Parameters<typeof includeScope.toScopes>[0]))
				: null}
			{@const setSpaceRows = setPermissions
				? buildSpaceAccessRows(listSpacePermissions(setPermissions.scopes), spaceContext)
				: []}
			<DescriptionCard
				role="listitem"
				title={langProp(permissionSet, 'title', nsid) ?? nsid}
				description={langProp(permissionSet, 'detail', permissionSet?.title ? nsid : null)}
			>
				{#snippet image()}
					{#if isBskyAppNsid(nsid)}<ButterflyIcon class="size-6" />{:else if isBskyChatNsid(nsid)}{@render icon(
							MessageCircleMoreIcon,
						)}{:else if nsid.startsWith('com.atproto.moderation.')}{@render icon(HandIcon)}{:else}{@render icon(
							AtomIcon,
						)}{/if}
				{/snippet}
				{#snippet extra()}
					{#if setPermissions}
						<RpcMethodsTable class="mt-2" permissions={setPermissions} />
						<RepoTable class="mt-2" permissions={setPermissions} />
						<SpaceDetails class="mt-2" rows={setSpaceRows} />
					{/if}
				{/snippet}
				{t('The application requests the permissions necessary to perform the following actions on your behalf:')}
			</DescriptionCard>
		{/each}

		{#if !onlyBsky}
			{#if fullRepo}
				<DescriptionCard
					role="listitem"
					title={t('Repository')}
					description={t('Create, update, and delete any public data linked to your account')}
				>
					{#snippet image()}{@render icon(BookOpenIcon)}{/snippet}
				</DescriptionCard>
			{:else if anyRepo}
				<DescriptionCard role="listitem" title={t('Repository')} description={t('Publish changes')}>
					{#snippet image()}{@render icon(BookOpenIcon)}{/snippet}
					{#snippet extra()}<RepoTable class="mt-2" {permissions} />{/snippet}
					{t(
						"Your repository contains all the data publicly available on the AT Protocol network, such as Bluesky posts, likes, and follows. It also contains data created through other apps you've signed into using this account. The application requests the permissions necessary to publish the following changes to your repository:",
					)}
				</DescriptionCard>
			{/if}

			{#if permissions.hasTransitionGeneric}
				<DescriptionCard role="listitem" title={t('Authenticate', undefined, 'OAuthScope')}>
					{#snippet image()}{@render icon(BadgeCheckIcon)}{/snippet}
					{#snippet description()}<Trans
							message="Perform authenticated actions towards <0>any service</0> on your behalf"
							components={{ 0: bold }}
						/>{/snippet}
				</DescriptionCard>
			{:else if anyRpc}
				<DescriptionCard role="listitem" title={t('Authenticate', undefined, 'OAuthScope')} description={t('Perform actions on your behalf')}>
					{#snippet image()}{@render icon(BadgeCheckIcon)}{/snippet}
					{#snippet extra()}<RpcMethodsTable class="mt-2" {permissions} />{/snippet}
					{t(
						'The AT Protocol network uses an authentication mechanism that allows to uniquely identify users when communicating with external services. This is typically used to retrieve or update data linked to your account, such as chat messages, feeds or moderation content. The application requests the permissions necessary to perform the following authenticated actions on your behalf:',
					)}
				</DescriptionCard>
			{/if}
		{/if}

		{#each spaceGroups.authorities as [authority, rows] (authority)}
			<DescriptionCard role="listitem" titleText={t('Spaces')}>
				{#snippet image()}{@render icon(UsersIcon)}{/snippet}
				{#snippet title()}
					{#snippet authorityLabel()}<SpaceLabel
							authorityOnly={{ did: authority, handle: rows[0]?.authorityHandle }}
						/>{/snippet}
					<Trans message="Spaces on <0/>" components={{ 0: authorityLabel }} />
				{/snippet}
				{#snippet description()}<SpaceSummary {rows} hideAuthority />{/snippet}
				{#snippet extra()}
					<p class="text-muted-foreground mt-2 text-xs break-all">
						<Trans message={'DID: <0>{authority}</0>'} values={{ authority }} components={{ 0: code }} />
					</p>
					<SpaceDetails class="mt-2" {rows} hideAuthority />
				{/snippet}
				{@render spacesIntro()}
			</DescriptionCard>
		{/each}

		{#if spaceGroups.broad.length > 0}
			<DescriptionCard role="listitem" title={t('Spaces')}>
				{#snippet image()}{@render icon(UsersIcon)}{/snippet}
				{#snippet description()}<SpaceSummary rows={spaceGroups.broad} />{/snippet}
				{#snippet extra()}<SpaceDetails class="mt-2" rows={spaceGroups.broad} />{/snippet}
				{@render spacesIntro()}
			</DescriptionCard>
		{/if}

		{#if consent && spaceLevel === 'broad'}
			<!-- The title is brought down to the body's size, so the warning reads no louder than the permissions. -->
			<Notice role="note" variant="warning" class="[&_h3]:text-sm" title={t('Spaces can hold private data')}>
				{t('Use caution when granting apps access.')}
			</Notice>
		{/if}

		{#if consent && spaceLevel === 'universal'}
			<!-- The checkbox is required, so the browser refuses to submit the consent form until it is ticked. -->
			<Notice role="note" variant="error" title={t('This app wants every private space you\'re in')}>
				{t('Very few apps need this. If you don\'t know why this one does, deny access.')}
				{#snippet append()}
					<label class="text-foreground mt-3 flex cursor-pointer items-start gap-2 font-medium">
						<input type="checkbox" required class="accent-destructive mt-0.5 size-4 shrink-0" />
						<span>{t('I understand this app can access all of my private space data')}</span>
					</label>
				{/snippet}
			</Notice>
		{/if}

		{#if (!clientFirstParty || !clientTrusted) && permissions.allowsIdentity({ attr: '*' })}
			<Notice role="status">
				<Trans
					message="The application is asking for full control over your network identity, meaning that it could <0>permanently break</0>, or even <1>steal</1>, your account. Only grant this permission to applications you really trust."
					components={{ 0: bold, 1: bold }}
				/>
			</Notice>
		{/if}
	</div>
{/if}

{#snippet bskyExtra()}
	<RpcMethodsTable class="mt-2" {permissions} />
	<RepoTable class="mt-2" {permissions} />
{/snippet}

{#snippet bskyChildren()}
	{t('The application requests the permissions necessary to perform the following actions on your Bluesky account:')}
{/snippet}
