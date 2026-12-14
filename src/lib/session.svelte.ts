import type { Account, Session } from '@atproto/oauth-provider-api'
import { Api, UnauthorizedError, UnknownRequestUriError } from './api'
import { upsert } from './util'
import { getLocale } from './i18n.svelte'

export type SessionWithToken = Session & { ephemeralToken?: string }

// The reference's SessionProvider as one object: the device's sessions, the one picked, and an Api whose answers
// keep both up to date.
export class SessionState {
	sessions = $state<SessionWithToken[]>([])
	current = $state<string | null>(null)
	/** An error the page cannot recover from, shown in place of the page, as the reference's error boundary does. */
	fatal = $state<unknown>(null)
	readonly api: Api

	constructor(initial: readonly Session[], selected: string | undefined) {
		this.sessions = [...initial]
		if (selected && initial.some((s) => s.account.did === selected)) this.current = selected
		this.api = new Api({
			locale: getLocale,
			onFetchError: (err) => {
				if (err instanceof UnknownRequestUriError) this.fatal = err
				if (err instanceof UnauthorizedError && this.session) this.removeSession(this.session.account.did)
				throw err
			},
			onFetchSuccess: {
				'/sign-in': ({ output }) => this.upsertSession(output),
				'/sign-up': ({ output }) => this.upsertSession(output),
				'/sign-out': ({ input }) => this.removeSession(input.did),
				'/delete-account-confirm': ({ input }) => this.removeSession(input.did),
				'/enable-email-otp': ({ output }) => this.upsertAccount(output.account),
				'/disable-email-otp': ({ output }) => this.upsertAccount(output.account),
				'/update-handle': ({ output }) => this.upsertAccount(output.account),
				'/update-email-confirm': ({ output }) => this.upsertAccount(output.account),
				'/verify-email-confirm': ({ output }) => this.upsertAccount(output.account),
				'/deactivate-account': ({ output }) => this.upsertAccount(output.account),
				'/reactivate-account': ({ output }) => this.upsertAccount(output.account),
			},
			headers: (): Record<string, string> => {
				const token = this.session?.ephemeralToken
				return token ? { Authorization: `Bearer ${token}` } : {}
			},
		})
	}

	get session(): SessionWithToken | null {
		return this.sessions.find((s) => s.account.did === this.current) ?? null
	}

	setSession = (session: { account: Account } | null) => {
		this.current = session && this.sessions.some((s) => s.account.did === session.account.did) ? session.account.did : null
	}

	upsertSession = ({ account, ephemeralToken, loginRequired = false }: { account: Account } & Partial<SessionWithToken>) => {
		this.sessions = upsert(this.sessions, { account, ephemeralToken, loginRequired }, (s) => s.account.did === account.did)
		this.current = account.did
	}

	upsertAccount = (account: Account) => {
		this.sessions = this.sessions.map((s) => (s.account.did === account.did ? { ...s, account } : s))
	}

	removeSession = (did: string | string[]) => {
		const dids = Array.isArray(did) ? did : [did]
		this.sessions = this.sessions.filter((s) => !dids.includes(s.account.did))
		if (this.current != null && dids.includes(this.current)) this.current = null
	}
}
