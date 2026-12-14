// The client for kakuna's own second factors, the garden.kakuna.account.* methods in lexicons-src. They are checked
// like the reference's page API (same-origin fetch, CSRF header, the session's bearer token) and answer errors the
// XRPC way, {"error", "message"}.
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '@atproto/oauth-provider-api'
import { readCookie } from './cookies'
import { msg, t } from './i18n.svelte'
import { JsonErrorResponse } from './json-client'

export type TwoFactorKind = 'totp' | 'yubikey'

export type TwoFactorMethod = {
	methodId: string
	kind: string
	name: string
	createdAt: string
	lastUsedAt?: string
}

export type TwoFactorState = {
	methods: TwoFactorMethod[]
	emailCodes: boolean
	backupCodesRemaining: number
	yubicoCloud: boolean
}

/** What every change carries: the password and, once the account has a second factor, a current code. */
export type ChangeInput = { password: string; currentCode?: string }

export type AddedMethod = { method: TwoFactorMethod; backupCodes?: string[] }

const messages: Record<string, string> = {
	InvalidPassword: msg('The password is incorrect.'),
	CodeRequired: msg('Enter a code from one of your current sign-in methods.'),
	InvalidCode: msg('The code is incorrect.'),
	ExpiredCode: msg('The code has expired. Request a new one.'),
	RateLimitExceeded: msg('Too many incorrect codes. Codes are refused for 15 minutes.'),
	InvalidNewCode: msg('The code does not match. Check it and try again.'),
	AlreadyAdded: msg('This YubiKey is already added to your account.'),
	YubicoNotConfigured: msg('This server does not check factory YubiKeys. Enter the slot\'s secret key.'),
	YubicoUnavailable: msg('Yubico could not check the YubiKey. Try again later, or use another code.'),
	NotFound: msg('This sign-in method no longer exists.'),
}

type XrpcErrorPayload = { error?: string; message?: string }

export class TwoFactorError extends JsonErrorResponse<XrpcErrorPayload> {
	readonly error: string

	constructor(status: number, headers: Headers, payload: XrpcErrorPayload) {
		super(status, headers, payload, payload.message ?? payload.error ?? `HTTP ${status}`)
		this.name = 'TwoFactorError'
		this.error = payload.error ?? 'InternalServerError'
		const known = messages[this.error]
		this.msg = known ? t(known) : (payload.message ?? t('Unexpected server response'))
	}
}

export class TwoFactorClient {
	constructor(
		private readonly did: string,
		private readonly headers: () => Record<string, string>,
		private readonly onUnauthorized?: () => void,
	) {}

	async #call<T>(method: 'GET' | 'POST', nsid: string, input: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
		const url = new URL(`/xrpc/garden.kakuna.account.${nsid}`, window.origin)
		const headers = new Headers(this.headers())
		const csrf = readCookie(CSRF_COOKIE_NAME)
		if (csrf) headers.set(CSRF_HEADER_NAME, csrf)
		let body: string | undefined
		if (method === 'GET') {
			for (const [k, v] of Object.entries(input)) if (v !== undefined) url.searchParams.set(k, String(v))
		} else {
			headers.set('content-type', 'application/json')
			body = JSON.stringify(input)
		}
		const response = await fetch(url, { method, headers, body, mode: 'same-origin', signal })
		const json = response.headers.get('content-type')?.startsWith('application/json')
		const payload = json ? await response.json() : {}
		if (!response.ok) {
			if (response.status === 401) this.onUnauthorized?.()
			throw new TwoFactorError(response.status, response.headers, payload)
		}
		return payload as T
	}

	#change(input: ChangeInput) {
		return { did: this.did, password: input.password, currentCode: input.currentCode || undefined }
	}

	get = (signal?: AbortSignal) => this.#call<TwoFactorState>('GET', 'getTwoFactor', { did: this.did }, signal)

	requestEmail = () => this.#call<object>('POST', 'requestTwoFactorEmail', { did: this.did })

	startTotp = (signal?: AbortSignal) =>
		this.#call<{ secret: string; uri: string; qrCode: string }>('POST', 'startTotp', { did: this.did }, signal)

	addTotp = (input: ChangeInput & { name?: string; secret: string; code: string }) =>
		this.#call<AddedMethod>('POST', 'addTotp', {
			...this.#change(input),
			name: input.name || undefined,
			secret: input.secret,
			code: input.code,
		})

	addYubikey = (input: ChangeInput & { name?: string; otp: string; aesKey?: string }) =>
		this.#call<AddedMethod>('POST', 'addYubikey', {
			...this.#change(input),
			name: input.name || undefined,
			otp: input.otp,
			aesKey: input.aesKey || undefined,
		})

	remove = (input: ChangeInput & { methodId: string }) =>
		this.#call<object>('POST', 'removeTwoFactor', { ...this.#change(input), methodId: input.methodId })

	createBackupCodes = (input: ChangeInput) =>
		this.#call<{ backupCodes: string[] }>('POST', 'createBackupCodes', this.#change(input))
}
