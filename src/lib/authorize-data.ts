import type { MultiLangString } from '@atproto/oauth-provider-api'
import type { OAuthClientMetadata } from '@atproto/oauth-types'

// The reference's hydration-data types for the permission sets and spaces a scope can name.
export type PermissionSet = {
	title?: string
	'title:lang'?: MultiLangString
	detail?: string
	'detail:lang'?: MultiLangString
	permissions: unknown[]
}
export type PermissionSets = Record<string, PermissionSet>

export type Space = {
	title?: string
	'title:lang'?: MultiLangString
	collections?: string[]
}
export type Spaces = Record<string, Space>
/** Verified handles of space authorities, by DID. */
export type SpaceHandles = Record<string, string>

// The __authorizeData kakuna writes for the authorization page (server/kakuna_frontend_pages.go), in the reference's
// shape.
export type AuthorizeData = {
	requestUri: string
	clientId: string
	clientMetadata: OAuthClientMetadata
	clientTrusted: boolean
	clientFirstParty: boolean
	scope?: string
	permissionSets: PermissionSets
	spaces: Spaces
	spaceHandles: SpaceHandles
	loginHint?: string
	selectedDid?: string
	promptMode?: string
	uiLocales?: string
}
