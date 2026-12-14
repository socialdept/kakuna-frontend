// Ported from @atproto/oauth-provider-ui (MIT): lib/space-access.ts.
import type {
	SpaceAuthorityParam,
	SpaceKeyParam,
	SpaceManageOp,
	SpacePermission,
	SpaceTypeParam,
} from '@atproto/oauth-scopes'
import type { Space, SpaceHandles, Spaces } from './authorize-data'

/**
 * How alarming a space grant is, least to most:
 *
 * - `authority`: spaces of one named authority.
 * - `broad`: one space type under any authority, or the spaces the user owns (`self`).
 * - `universal`: every space on the network.
 */
export const SPACE_ACCESS_LEVELS = Object.freeze(['authority', 'broad', 'universal'] as const)
export type SpaceAccessLevel = (typeof SPACE_ACCESS_LEVELS)[number]

export type SpaceAccessContext = {
	spaces?: Spaces
	/** Verified handles of space authorities, when they were looked up. An authority missing from it failed. */
	spaceHandles?: SpaceHandles
	/** The granting user's DID. `self` resolves to it at token issuance, so a grant naming it is shown as `self`. */
	userDid?: string
}

export type SpaceWriteCell = { create: boolean; update: boolean; delete: boolean }

/** The grants sharing one (type, authority, skey) tuple, merged. */
export type SpaceAccessRow = {
	key: string
	level: SpaceAccessLevel
	type: SpaceTypeParam
	space?: Space
	authority: SpaceAuthorityParam
	/** A DID authority's verified handle: null when it failed verification, undefined when not looked up. */
	authorityHandle?: string | null
	skey: SpaceKeyParam
	read: boolean
	/** read_self without read: only the user's own data in the space. */
	readSelf: boolean
	manage: Set<SpaceManageOp>
	/** Keyed by collection NSID or '*'. */
	writes: Map<string, SpaceWriteCell>
}

export function spaceAccessLevel({
	spaceType,
	authority,
}: Pick<SpacePermission, 'spaceType' | 'authority'>): SpaceAccessLevel {
	if (authority === '*') return spaceType === '*' ? 'universal' : 'broad'
	if (authority === 'self') return 'broad'
	return 'authority'
}

export function buildSpaceAccessRows(
	permissions: Iterable<SpacePermission>,
	context: SpaceAccessContext = {},
): SpaceAccessRow[] {
	const map = new Map<string, SpaceAccessRow>()

	for (const raw of permissions) {
		const space = raw.spaceType !== '*' ? context.spaces?.[raw.spaceType] : undefined
		// Apply the space declaration's default collections before rendering.
		const parsed = space?.collections?.length ? raw.withDefaultCollections(space.collections as Parameters<typeof raw.withDefaultCollections>[0]) : raw

		const authority = (
			context.userDid != null && parsed.authority === context.userDid ? 'self' : parsed.authority
		) as SpaceAuthorityParam

		const key = `${parsed.spaceType}|${authority}|${parsed.skey}`
		let row = map.get(key)
		if (!row) {
			row = {
				key,
				level: spaceAccessLevel({ spaceType: parsed.spaceType, authority }),
				type: parsed.spaceType,
				space,
				authority,
				authorityHandle:
					authority !== '*' && authority !== 'self' && context.spaceHandles
						? (context.spaceHandles[authority] ?? null)
						: undefined,
				skey: parsed.skey,
				read: false,
				readSelf: false,
				manage: new Set(),
				writes: new Map(),
			}
			map.set(key, row)
		}

		if (parsed.action.includes('read')) row.read = true
		if (parsed.action.includes('read_self')) row.readSelf = true
		for (const op of parsed.manage ?? []) row.manage.add(op)

		// A collection only matters to the actions that write to it.
		const writes = parsed.action.includes('create') || parsed.action.includes('update') || parsed.action.includes('delete')

		if (parsed.collection && writes) {
			for (const coll of parsed.collection) {
				const cell = row.writes.get(coll) ?? { create: false, update: false, delete: false }
				if (parsed.action.includes('create')) cell.create = true
				if (parsed.action.includes('update')) cell.update = true
				if (parsed.action.includes('delete')) cell.delete = true
				row.writes.set(coll, cell)
			}
		}
	}

	return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key))
}

export function highestSpaceAccessLevel(rows: readonly SpaceAccessRow[]): SpaceAccessLevel | null {
	let highest: SpaceAccessLevel | null = null
	for (const { level } of rows) {
		if (highest == null || SPACE_ACCESS_LEVELS.indexOf(level) > SPACE_ACCESS_LEVELS.indexOf(highest)) highest = level
	}
	return highest
}
