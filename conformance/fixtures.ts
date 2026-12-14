import { resolve } from 'node:path'
import { type Page, type Response, test as base, expect } from '@playwright/test'
import type { Account, Driver } from './driver'
import { API, CALLBACK, createAccount, deleteAccount, frontendDist, useFrontend } from './server'

// Each test gets the frontend's driver, a fresh account, and a page that fails the test on a console error, a broken
// content security policy, or an API call the server refused for a missing check (fetch metadata, referrer, CSRF).
type Fixtures = {
	driver: Driver
	account: Account
	page: Page
	/** The answers to the page's API calls so far, in order. */
	api: Response[]
}

export const test = base.extend<Fixtures>({
	driver: async ({}, use) => {
		const path = process.env.KAKUNA_CONFORMANCE_DRIVER ?? './drivers/starter-kit.ts'
		const mod = await import(resolve(import.meta.dirname, path))
		await use(mod.default as Driver)
	},
	account: async ({}, use) => {
		const account = await createAccount()
		await use(account)
		await deleteAccount(account)
	},
	api: async ({}, use) => {
		await use([])
	},
	page: async ({ page, context, api }, use) => {
		const dist = frontendDist()
		if (dist) await useFrontend(context, dist)
		await context.route(`${CALLBACK}**`, (route) => route.fulfill({ status: 200, contentType: 'text/plain', body: 'back at the app' }))

		const problems: string[] = []
		page.on('console', (msg) => {
			if (msg.type() === 'error' && !/Failed to load resource: the server responded with a status of 4\d\d/.test(msg.text())) {
				problems.push(msg.text())
			}
		})
		page.on('pageerror', (err) => problems.push(err.message))
		page.on('response', async (response) => {
			const url = new URL(response.url())
			if (!url.pathname.startsWith(API) && !url.pathname.startsWith('/xrpc/garden.kakuna.')) return
			api.push(response)
			if (response.status() !== 400) return
			const body = await response.json().catch(() => ({}))
			const message = String(body.error_description ?? body.message ?? '')
			if (/fetch-(mode|site)|referrer|origin|csrf/i.test(message)) problems.push(`${url.pathname} refused: ${message}`)
		})
		await page.addInitScript(() => {
			document.addEventListener('securitypolicyviolation', (e) =>
				console.error(`content security policy: ${e.violatedDirective} blocked ${e.blockedURI || 'inline content'}`),
			)
		})
		await use(page)
		expect(problems, 'the page made no errors').toEqual([])
	},
})

export { expect }

/** Skips the test when the driver leaves out a step it needs. */
export function needs(driver: Driver, ...steps: (keyof Driver)[]) {
	const missing = steps.filter((s) => typeof driver[s] !== 'function')
	test.skip(missing.length > 0, `the driver has no ${missing.join(', ')} step`)
}

/** Waits for the answer to one of the page's API calls. */
export function apiAnswer(page: Page, endpoint: string) {
	return page.waitForResponse((r) => new URL(r.url()).pathname === `${API}${endpoint}`)
}

/** Fails with the server's own message when an API call was not answered with 200. */
export async function expectOk(response: Response) {
	if (response.status() === 200) return
	const body = await response.text().catch(() => '')
	expect(response.status(), `${new URL(response.url()).pathname} answered ${body}`).toBe(200)
}
