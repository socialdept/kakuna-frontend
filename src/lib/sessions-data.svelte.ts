// Ported from @atproto/oauth-provider-ui (MIT): data/account-sessions.ts and data/oauth-sessions.ts.
import type { ActiveAccountSession, ActiveOAuthSession, DidString } from '@atproto/oauth-provider-api'
import type { Api } from './api'
import { t } from './i18n.svelte'
import type { Notifications } from './notifications.svelte'
import { Query } from './query.svelte'

export function accountSessionsQuery(api: Api, did: DidString) {
	return new Query<ActiveAccountSession[]>((signal) => api.accountSessions({ did }, { signal }), 15e3)
}

export function oauthSessionsQuery(api: Api, did: DidString) {
	return new Query<ActiveOAuthSession[]>((signal) => api.oauthSessions({ did }, { signal }), 5e3)
}

export async function revokeAccountSession(
	api: Api,
	notifications: Notifications,
	query: Query<ActiveAccountSession[]>,
	input: { did: DidString; deviceId: ActiveAccountSession['deviceId'] },
) {
	try {
		await api.revokeAccountSession(input)
		void query.refresh()
		notifications.notify({ title: t('Successfully removed device') })
	} catch (err) {
		notifications.notifyError(err, { title: t('Failed to remove device') })
		throw err
	}
}

export async function revokeOAuthSession(
	api: Api,
	notifications: Notifications,
	query: Query<ActiveOAuthSession[]>,
	input: { did: DidString; tokenId: ActiveOAuthSession['tokenId'] },
) {
	try {
		await api.revokeOAuthSession(input)
		notifications.notify({ title: t('Successfully revoked access'), duration: 2e3 })
	} catch (err) {
		notifications.notifyError(err, { title: t('Failed to revoke access'), duration: 2e3 })
		throw err
	} finally {
		void query.refresh()
	}
}
