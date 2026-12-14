// Ported from @atproto/oauth-provider-ui (MIT): lib/oauth-client.ts and the hooks use-oauth-client-name.ts and
// use-oauth-client-identifier.ts. These skip @atproto/oauth-types and its validation, which only adds bundle size.
import { t } from './i18n.svelte'

export type OAuthClientMetadata = { client_name?: string; logo_uri?: string; scope?: string; [key: string]: unknown }

export const isOAuthClientIdLoopback = (clientId: string) => clientId.startsWith('http://')

export const isConventionalOAuthClientId = (clientId: string) => {
	try {
		const url = new URL(clientId)
		return url.protocol === 'https:' && url.pathname === '/oauth-client-metadata.json' && !url.port && !url.search
	} catch {
		return false
	}
}

export function oauthClientName({ clientId, clientMetadata }: { clientId: string; clientMetadata?: OAuthClientMetadata }) {
	if (isOAuthClientIdLoopback(clientId)) return t('A local app')
	if (clientMetadata?.client_name) return clientMetadata.client_name
	if (isConventionalOAuthClientId(clientId)) return new URL(clientId).hostname
	return clientId
}

export function oauthClientIdentifier({ clientId }: { clientId: string }) {
	if (isOAuthClientIdLoopback(clientId)) return t('loopback')
	if (isConventionalOAuthClientId(clientId)) return new URL(clientId).hostname
	return clientId
}
