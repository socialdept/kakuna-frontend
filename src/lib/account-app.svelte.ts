import type { Account, Session } from '@atproto/oauth-provider-api'
import { getContext, setContext } from 'svelte'
import type { Api } from './api'
import type { SessionState } from './session.svelte'

// The reference's SessionContext for the account pages: what every route reads.
export type AccountApp = {
	auth: SessionState
	canSignUp: boolean
	canSwitchAccounts: boolean
	disableRemember: boolean
	forcedIdentifier?: string
	/** Set when the page was opened by an app that waits for it to finish (popup or redirect). */
	leave?: () => void
}

// The reference's AuthenticatedSession: the account the URL names, inside /account/u/:id.
export type AuthenticatedSession = {
	readonly session: Session
	readonly account: Account
	readonly sessions: readonly Session[]
	readonly api: Api
	readonly canSwitchAccounts: boolean
}

const appKey = Symbol('account-app')
const sessionKey = Symbol('authenticated-session')

export const setAccountApp = (app: AccountApp) => setContext(appKey, app)
export const getAccountApp = (): AccountApp => getContext<AccountApp>(appKey)
export const setAuthenticatedSession = (s: AuthenticatedSession) => setContext(sessionKey, s)
export const getAuthenticatedSession = (): AuthenticatedSession => getContext<AuthenticatedSession>(sessionKey)
