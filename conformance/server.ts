import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { BrowserContext } from '@playwright/test'
import type { Account } from './driver'

// Talks to the kakuna under test: accounts, OAuth requests as a loopback client, and swapping a frontend's build
// into its pages.
process.env.NODE_TLS_REJECT_UNAUTHORIZED ??= '0'

export const baseURL = process.env.KAKUNA_E2E_URL ?? 'https://kakuna.atmos.internal'
export const host = new URL(baseURL).hostname
export const ASSETS = '/@atproto/oauth-provider/~assets/'
export const API = '/@atproto/oauth-provider/~api/'
export const CALLBACK = 'http://127.0.0.1/conformance/callback'
const SCOPE = 'atproto transition:generic'

const b64 = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as ArrayBuffer).toString('base64url')
const json = (v: unknown) => b64(Buffer.from(JSON.stringify(v)))

async function xrpc<T>(method: string, body?: unknown): Promise<T> {
	const r = await fetch(`${baseURL}/xrpc/${method}`, {
		method: body ? 'POST' : 'GET',
		headers: body ? { 'content-type': 'application/json' } : {},
		body: body ? JSON.stringify(body) : undefined,
	})
	const out = await r.json()
	if (!r.ok) throw new Error(`${method}: ${r.status} ${JSON.stringify(out)}`)
	return out as T
}

/** Creates a fresh account. KAKUNA_CONFORMANCE_INVITE gives an invite code when the server requires one. */
export async function createAccount(): Promise<Account> {
	const server = await xrpc<{ availableUserDomains: string[] }>('com.atproto.server.describeServer')
	const id = `cf${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
	const account = { handle: `${id}${server.availableUserDomains[0]}`, email: `${id}@example.com`, password: `pw-${id}` }
	const out = await xrpc<{ did: string }>('com.atproto.server.createAccount', {
		...account,
		inviteCode: process.env.KAKUNA_CONFORMANCE_INVITE,
	})
	return { ...account, did: out.did }
}

/**
 * Deletes an account the suite created, with KAKUNA_CONFORMANCE_ADMIN_PASSWORD. Without it the accounts stay on the
 * server.
 */
export async function deleteAccount(account: Account) {
	const password = process.env.KAKUNA_CONFORMANCE_ADMIN_PASSWORD
	if (!password) return
	const r = await fetch(`${baseURL}/xrpc/com.atproto.admin.deleteAccount`, {
		method: 'POST',
		headers: { 'content-type': 'application/json', authorization: `Basic ${btoa(`admin:${password}`)}` },
		body: JSON.stringify({ did: account.did }),
	})
	// An account the test deleted itself is already gone.
	if (!r.ok && !/not found|could not find/i.test(await r.clone().text())) {
		throw new Error(`deleting ${account.handle}: ${r.status} ${await r.text()}`)
	}
}

/** The account's current handle, as the server reports it. */
export async function currentHandle(did: string): Promise<string> {
	return (await xrpc<{ handle: string }>(`com.atproto.repo.describeRepo?repo=${encodeURIComponent(did)}`)).handle
}

/** A handle on the server's first domain, free to take. */
export async function freeHandle(): Promise<string> {
	const server = await xrpc<{ availableUserDomains: string[] }>('com.atproto.server.describeServer')
	return `cf${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}${server.availableUserDomains[0]}`
}

/** A DPoP key and the proofs signed with it, as an OAuth client keeps them. */
class DPoP {
	private keys = crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
	nonce?: string

	async proof(htm: string, htu: string) {
		const { publicKey, privateKey } = await this.keys
		const { kty, crv, x, y } = await crypto.subtle.exportKey('jwk', publicKey)
		const head = json({ typ: 'dpop+jwt', alg: 'ES256', jwk: { kty, crv, x, y } })
		const claims = json({ jti: crypto.randomUUID(), htm, htu, iat: Math.floor(Date.now() / 1000), nonce: this.nonce })
		const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey, new TextEncoder().encode(`${head}.${claims}`))
		return `${head}.${claims}.${b64(sig)}`
	}

	/** Posts a form, retrying once with the nonce the server hands out. */
	async post(url: string, form: Record<string, string>) {
		for (let attempt = 0; ; attempt++) {
			const r = await fetch(url, {
				method: 'POST',
				body: new URLSearchParams(form),
				headers: { DPoP: await this.proof('POST', url), 'content-type': 'application/x-www-form-urlencoded' },
			})
			this.nonce = r.headers.get('dpop-nonce') ?? this.nonce
			const body = (await r.json()) as Record<string, string>
			if (r.ok || attempt > 0 || body.error !== 'use_dpop_nonce') return { status: r.status, body }
		}
	}
}

/**
 * Starts an authorization as a loopback client (http://localhost), which needs no metadata document, and returns the
 * authorize page's URL and how to redeem the code the app gets back.
 */
export async function startAuthorization(options: { loginHint?: string; uiLocales?: string } = {}) {
	const dpop = new DPoP()
	const clientId = `http://localhost?redirect_uri=${encodeURIComponent(CALLBACK)}&scope=${encodeURIComponent(SCOPE)}`
	const verifier = b64(crypto.getRandomValues(new Uint8Array(32)))
	const challenge = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
	const state = b64(crypto.getRandomValues(new Uint8Array(12)))
	const par = await dpop.post(`${baseURL}/oauth/par`, {
		client_id: clientId,
		redirect_uri: CALLBACK,
		response_type: 'code',
		scope: SCOPE,
		state,
		code_challenge: challenge,
		code_challenge_method: 'S256',
		...(options.loginHint ? { login_hint: options.loginHint } : {}),
		...(options.uiLocales ? { ui_locales: options.uiLocales } : {}),
	})
	if (par.status !== 201) throw new Error(`PAR: ${par.status} ${JSON.stringify(par.body)}`)
	const url = `${baseURL}/oauth/authorize?client_id=${encodeURIComponent(clientId)}&request_uri=${encodeURIComponent(par.body.request_uri)}`
	return {
		url,
		state,
		/** Redeems a code at the token endpoint and returns the account it was issued for. */
		redeem: async (code: string) => {
			const token = await dpop.post(`${baseURL}/oauth/token`, {
				grant_type: 'authorization_code',
				client_id: clientId,
				redirect_uri: CALLBACK,
				code,
				code_verifier: verifier,
			})
			return token
		},
	}
}

/** The build under test: KAKUNA_CONFORMANCE_DIST, or the frontend the server serves when it is unset. */
export function frontendDist(): string | undefined {
	const dir = process.env.KAKUNA_CONFORMANCE_DIST
	if (!dir) return undefined
	if (!existsSync(join(dir, 'bundle-manifest.json'))) throw new Error(`${dir} has no bundle-manifest.json`)
	return dir
}

type Manifest = Record<string, { type: string; isEntry?: boolean; name?: string; mime?: string }>

/**
 * Serves a frontend's build in place of the one kakuna serves, from the browser, so a build can be checked against any
 * running kakuna without changing its settings. The server still writes the page and its hydration data, and its
 * content security policy is kept unless keepPolicy is false.
 */
export async function useFrontend(context: BrowserContext, dir: string, { keepPolicy = true } = {}) {
	const manifest = JSON.parse(readFileSync(join(dir, 'bundle-manifest.json'), 'utf8')) as Manifest
	const entries = new Map(Object.entries(manifest).filter(([, v]) => v.isEntry).map(([file, v]) => [v.name!, file]))
	const css = Object.entries(manifest).filter(([f, v]) => v.mime === 'text/css' || f.endsWith('.css')).map(([f]) => f)

	await context.route('**/*', async (route) => {
		const request = route.request()
		const url = new URL(request.url())
		if (url.hostname !== host) return route.fallback()

		if (url.pathname.startsWith(ASSETS)) {
			const name = url.pathname.slice(ASSETS.length)
			if (manifest[name] || existsSync(join(dir, name))) {
				const type = name.endsWith('.css') ? 'text/css' : name.endsWith('.js') ? 'application/javascript' : undefined
				return route.fulfill({ path: join(dir, name), contentType: type })
			}
			return route.fulfill({ status: 404 })
		}

		if (request.resourceType() !== 'document') return route.fallback()
		// route.fetch does not send the browser's fetch metadata, which the server requires on page loads.
		const response = await route.fetch({
			maxRedirects: 0,
			headers: {
				...request.headers(),
				'sec-fetch-mode': 'navigate',
				'sec-fetch-dest': 'document',
				'sec-fetch-site': request.headers()['referer'] ? 'same-origin' : 'none',
			},
		})
		const headers = { ...response.headers() }
		if (!keepPolicy) delete headers['content-security-policy']
		let html = await response.text()
		html = html.replace(new RegExp(`<link rel="stylesheet" href="${ASSETS}[^"]+" ?/?>\\s*`, 'g'), '')
		html = html.replace(/<script type="module" src="[^"]*\/([a-z-]+-page)-[^"/]+\.js"><\/script>/g, (whole, name: string) => {
			const entry = entries.get(name)
			if (!entry) return whole
			const links = css.map((f) => `<link rel="stylesheet" href="${ASSETS}${f}" />`).join('')
			return `${links}<script type="module" src="${ASSETS}${entry}"></script>`
		})
		return route.fulfill({ response, headers, body: html })
	})
}
