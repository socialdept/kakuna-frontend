// The __authorizeData kakuna writes for the authorization page (server/kakuna_frontend_pages.go), in the reference's
// shape.
export type AuthorizeData = {
	requestUri: string
	clientId: string
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	clientMetadata: Record<string, any>
	clientTrusted: boolean
	clientFirstParty: boolean
	scope?: string
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	permissionSets: Record<string, any>
	loginHint?: string
	selectedDid?: string
	promptMode?: string
	uiLocales?: string
}
