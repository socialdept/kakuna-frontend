import { createCipheriv, createHmac, randomBytes } from 'node:crypto'
import type { APIResponse, Browser, BrowserContext } from '@playwright/test'
import type { Account } from './driver'
import { API, baseURL } from './server'

// Arranges an account before a flow runs, without the frontend: a session the way a page has one, made in a browser
// context of its own so the page under test starts signed out, and the codes the server emails.

/** The endpoint that hands out emailed codes, answering GET ?to=&since= with {codes: [{code, date}]}. */
export const mailCodesURL = process.env.KAKUNA_CONFORMANCE_MAIL ?? 'https://atmos.internal/mail/codes'

/** Waits for a code mailed to an address after a moment, given in milliseconds. */
export async function mailedCode(to: string, since: number, timeout = 30_000): Promise<string> {
	const end = Date.now() + timeout
	while (Date.now() < end) {
		const r = await fetch(`${mailCodesURL}?to=${encodeURIComponent(to)}&since=${since}`)
		if (r.ok) {
			const { codes } = (await r.json()) as { codes: { code: string; date: number }[] }
			const fresh = codes.find((c) => c.date >= since - 1000)
			if (fresh) return fresh.code
		}
		await new Promise((resolve) => setTimeout(resolve, 500))
	}
	throw new Error(`no code mailed to ${to} within ${timeout / 1000} seconds (${mailCodesURL})`)
}

/** The current code of an authenticator app with this base32 secret, or the one for another moment. */
export function totp(secret: string, at = Date.now()): string {
	const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
	let bits = ''
	for (const c of secret.replace(/=+$/, '').toUpperCase()) bits += alphabet.indexOf(c).toString(2).padStart(5, '0')
	const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
	const counter = Buffer.alloc(8)
	counter.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)))
	const h = createHmac('sha1', key).update(counter).digest()
	const o = h[h.length - 1] & 0xf
	return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}

/** Waits until the authenticator code changes, since the server accepts each code once. */
export async function nextTotp(secret: string): Promise<string> {
	const step = Math.floor(Date.now() / 30_000)
	await new Promise((resolve) => setTimeout(resolve, (step + 1) * 30_000 - Date.now() + 300))
	return totp(secret)
}

const MODHEX = 'cbdefghijklnrtuv'
const modhex = (b: Buffer) => [...b].map((c) => MODHEX[c >> 4] + MODHEX[c & 15]).join('')

/**
 * A YubiKey slot programmed with a secret key, which kakuna checks itself without Yubico. Each code() is the next one
 * the key would type.
 */
export class SoftYubiKey {
	readonly aesKey = randomBytes(16)
	readonly publicId = modhex(randomBytes(6))
	private privateId = randomBytes(6)
	private counter = 1
	private use = 0

	code(): string {
		const pt = Buffer.alloc(16)
		this.privateId.copy(pt, 0)
		pt.writeUInt16LE(this.counter, 6)
		pt[11] = this.use++
		let crc = 0xffff
		for (const c of pt.subarray(0, 14)) {
			crc ^= c
			for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >> 1) ^ 0x8408 : crc >> 1
		}
		pt.writeUInt16LE(~crc & 0xffff, 14)
		const cipher = createCipheriv('aes-128-ecb', this.aesKey, null).setAutoPadding(false)
		return this.publicId + modhex(Buffer.concat([cipher.update(pt), cipher.final()]))
	}
}

export class PageSession {
	private constructor(private context: BrowserContext, readonly account: Account) {}

	/** Signs in on a context of its own, as the account page does. */
	static async open(browser: Browser, account: Account) {
		const context = await browser.newContext({ baseURL, ignoreHTTPSErrors: true })
		const session = new PageSession(context, account)
		await context.request.get('/account/sign-in', {
			headers: { 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'none', 'sec-fetch-dest': 'document' },
		})
		await session.call('sign-in', { identifier: account.handle, password: account.password, remember: true, locale: 'en' })
		return session
	}

	private referer = ''

	private async headers() {
		const csrf = (await this.context.cookies(baseURL)).find((c) => c.name === 'csrf-token')?.value ?? ''
		return {
			'content-type': 'application/json',
			'sec-fetch-mode': 'same-origin',
			'sec-fetch-site': 'same-origin',
			'sec-fetch-dest': 'empty',
			origin: baseURL,
			referer: this.referer || `${baseURL}/account/u/${this.account.did}`,
			'x-csrf-token': csrf,
		}
	}

	private async check(path: string, r: APIResponse) {
		const body = await r.json().catch(() => ({}))
		if (!r.ok()) throw new Error(`setup: ${path} answered ${r.status()} ${JSON.stringify(body)}`)
		return body
	}

	/** Calls one of the reference's page API endpoints. */
	async call(endpoint: string, body: Record<string, unknown>) {
		const r = await this.context.request.post(`${API}${endpoint}`, { headers: await this.headers(), data: body })
		return this.check(endpoint, r)
	}

	/** Calls one of kakuna's garden.kakuna.account methods. */
	async xrpc(method: string, body?: Record<string, unknown>) {
		const path = `/xrpc/garden.kakuna.account.${method}`
		const headers = await this.headers()
		const r = body
			? await this.context.request.post(path, { headers, data: body })
			: await this.context.request.get(`${path}?did=${encodeURIComponent(this.account.did)}`, { headers })
		return this.check(method, r)
	}

	/** Confirms the account's email address with the code the server mails. */
	async confirmEmail() {
		const since = Date.now()
		await this.call('verify-email-request', { did: this.account.did, locale: 'en' })
		await this.call('verify-email-confirm', {
			did: this.account.did,
			email: this.account.email,
			token: await mailedCode(this.account.email, since),
		})
	}

	/** Turns on emailed sign-in codes, confirming the email address first. */
	async enableEmailCodes() {
		await this.confirmEmail()
		await this.call('enable-email-otp', { did: this.account.did, locale: 'en' })
	}

	/** Adds an authenticator app and returns its secret and the backup codes made with it. */
	async addAuthenticatorApp(name = 'conformance') {
		const { secret } = await this.xrpc('startTotp', { did: this.account.did })
		const out = await this.xrpc('addTotp', {
			did: this.account.did,
			password: this.account.password,
			name,
			secret,
			code: totp(secret),
		})
		return { secret: secret as string, backupCodes: (out.backupCodes ?? []) as string[], methodId: String(out.method?.methodId ?? '') }
	}

	/**
	 * Allows an app on the authorization page and redeems its code, so the account has an app with a live session.
	 * The app is a loopback client started with startAuthorization.
	 */
	async allowApp(auth: { url: string; redeem: (code: string) => Promise<{ status: number; body: Record<string, string> }> }) {
		await this.context.request.get(auth.url, {
			headers: { 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'cross-site', 'sec-fetch-dest': 'document' },
		})
		this.referer = auth.url
		try {
			await this.call('sign-in', { identifier: this.account.handle, password: this.account.password, remember: true, locale: 'en' })
			const { url } = await this.call('consent', { did: this.account.did })
			const hop = await this.context.request.get(url, {
				maxRedirects: 0,
				headers: { 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'same-origin', 'sec-fetch-dest': 'document', referer: auth.url },
			})
			const location = hop.headers()['location'] ?? ''
			const code = new URL(location || 'http://x').searchParams.get('code')
			if (!code) throw new Error(`setup: consent did not send the app back with a code: ${hop.status()} ${location}`)
			const token = await auth.redeem(code)
			if (token.status !== 200) throw new Error(`setup: redeeming the code: ${JSON.stringify(token.body)}`)
		} finally {
			this.referer = ''
		}
	}

	/** Deactivates the account. */
	async deactivate() {
		await this.call('deactivate-account', { did: this.account.did })
	}

	/** Adds a YubiKey programmed with a secret key and returns it. */
	async addYubiKey(currentCode?: string) {
		const key = new SoftYubiKey()
		await this.xrpc('addYubikey', {
			did: this.account.did,
			password: this.account.password,
			currentCode,
			name: 'conformance',
			otp: key.code(),
			aesKey: key.aesKey.toString('hex'),
		})
		return key
	}

	async close() {
		await this.context.close()
	}
}
