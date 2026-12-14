// Ported from @atproto/oauth-provider-ui (MIT): lib/oauth-client.ts.

/** Whether a client id follows the convention of a metadata document at /oauth-client-metadata.json. */
export const isConventionalOAuthClientId = (clientId: string) => {
	try {
		const url = new URL(clientId)
		return url.protocol === 'https:' && url.pathname === '/oauth-client-metadata.json' && !url.port && !url.search
	} catch {
		return false
	}
}
