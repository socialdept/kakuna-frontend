import { devices } from '@playwright/test'
import { checkBuild } from './build'
import { apiAnswer, expect, expectOk, needs, test } from './fixtures'
import { CALLBACK, baseURL, deleteAccount, freeHandle, frontendDist, startAuthorization } from './server'

const back = (url: URL) => url.href.startsWith(CALLBACK)

test.describe('the build', () => {
	test('can be served by kakuna', () => {
		const dist = frontendDist()
		test.skip(!dist, 'KAKUNA_CONFORMANCE_DIST is not set, so the server serves its own build')
		expect(checkBuild(dist!)).toEqual([])
	})
})

test.describe('every page draws', () => {
	test('the account page', async ({ page }) => {
		await page.goto('/account')
		await expect(page.locator('#root')).not.toBeEmpty()
	})

	test('the authorization page', async ({ page }) => {
		const auth = await startAuthorization()
		await page.goto(auth.url)
		await expect(page.locator('#root')).not.toBeEmpty()
	})

	test('the error page', async ({ page }) => {
		const response = await page.goto('/oauth/authorize?client_id=http%3A%2F%2Flocalhost&request_uri=urn%3Anothing')
		expect(response?.status()).toBe(400)
		await expect(page.locator('#root')).not.toBeEmpty()
	})

	test('the cookie error page', async ({ browser }) => {
		// The server tests cookies for iPhone browsers. Arriving with the test's marker and no cookie shows the page.
		const context = await browser.newContext({ ...devices['iPhone 15'], baseURL, ignoreHTTPSErrors: true })
		const dist = frontendDist()
		if (dist) await (await import('./server')).useFrontend(context, dist)
		const page = await context.newPage()
		const errors: string[] = []
		page.on('pageerror', (err) => errors.push(err.message))
		const auth = await startAuthorization()
		const response = await page.goto(`${auth.url}&redirect-test=1`)
		expect(response?.status()).toBe(400)
		await expect(page.locator('#root')).not.toBeEmpty()
		expect(errors).toEqual([])
		await context.close()
	})
})

test.describe('the account page', () => {
	test('signs in', async ({ page, driver, account }) => {
		await page.goto('/account/sign-in')
		const answer = apiAnswer(page, 'sign-in')
		await driver.accountSignIn(page, account)
		const response = await answer
		await expectOk(response)
		expect((await response.json()).account.did).toBe(account.did)
	})

	test('shows a wrong password', async ({ page, driver, account }) => {
		await page.goto('/account/sign-in')
		const answer = apiAnswer(page, 'sign-in')
		await driver.accountSignIn(page, { ...account, password: 'not-the-password' })
		expect((await answer).status()).toBeGreaterThanOrEqual(400)
		await driver.expectError(page)
	})

	test('signs out', async ({ page, driver, account }) => {
		needs(driver, 'accountSignOut')
		await page.goto('/account/sign-in')
		const signedIn = apiAnswer(page, 'sign-in')
		await driver.accountSignIn(page, account)
		await expectOk(await signedIn)
		const answer = apiAnswer(page, 'sign-out')
		await driver.accountSignOut!(page, account)
		await expectOk(await answer)
	})
})

test.describe('the authorization page', () => {
	test('signs in and allows the app', async ({ page, driver, account }) => {
		const auth = await startAuthorization({ loginHint: account.handle })
		await page.goto(auth.url)
		const answer = apiAnswer(page, 'sign-in')
		await driver.authorizeSignIn(page, account)
		await expectOk(await answer)
		await driver.approve(page)
		await page.waitForURL(back)
		const params = new URL(page.url()).searchParams
		expect(params.get('state')).toBe(auth.state)
		expect(params.get('iss')).toBe(baseURL)
		const token = await auth.redeem(params.get('code') ?? '')
		expect(token.status, JSON.stringify(token.body)).toBe(200)
		expect(token.body.sub).toBe(account.did)
	})

	test('refuses the app', async ({ page, driver, account }) => {
		needs(driver, 'reject')
		const auth = await startAuthorization({ loginHint: account.handle })
		await page.goto(auth.url)
		await driver.authorizeSignIn(page, account)
		await driver.reject!(page)
		await page.waitForURL(back)
		const params = new URL(page.url()).searchParams
		expect(params.get('error')).toBe('access_denied')
		expect(params.get('state')).toBe(auth.state)
	})

	test('shows a wrong password', async ({ page, driver, account }) => {
		const auth = await startAuthorization({ loginHint: account.handle })
		await page.goto(auth.url)
		const answer = apiAnswer(page, 'sign-in')
		await driver.authorizeSignIn(page, { ...account, password: 'not-the-password' })
		expect((await answer).status()).toBeGreaterThanOrEqual(400)
		await driver.expectError(page)
	})

	test('continues as an account already signed in on the device', async ({ page, driver, account }) => {
		needs(driver, 'chooseAccount', 'accountSignIn')
		await page.goto('/account/sign-in')
		const signedIn = apiAnswer(page, 'sign-in')
		await driver.accountSignIn(page, account)
		await expectOk(await signedIn)
		const auth = await startAuthorization()
		await page.goto(auth.url)
		await driver.chooseAccount!(page, account)
		await driver.approve(page)
		await page.waitForURL(back)
		const token = await auth.redeem(new URL(page.url()).searchParams.get('code') ?? '')
		expect(token.body.sub).toBe(account.did)
	})

	test('asks a public app again after it was allowed', async ({ page, driver, account }) => {
		const first = await startAuthorization({ loginHint: account.handle })
		await page.goto(first.url)
		await driver.authorizeSignIn(page, account)
		await driver.approve(page)
		await page.waitForURL(back)
		await first.redeem(new URL(page.url()).searchParams.get('code') ?? '')

		// The same app asks again for the same account and access. It is a public client, which kakuna asks for consent
		// on every request, as the reference PDS does, so the page opens signed in and the app is allowed again.
		const again = await startAuthorization({ loginHint: account.handle })
		await page.goto(again.url)
		expect(back(new URL(page.url())), 'the page opens').toBe(false)
		await driver.approve(page)
		await page.waitForURL(back)
		const token = await again.redeem(new URL(page.url()).searchParams.get('code') ?? '')
		expect(token.body.sub).toBe(account.did)
	})

	test('creates an account and allows the app', async ({ page, driver }) => {
		needs(driver, 'authorizeSignUp')
		const handle = await freeHandle()
		const id = handle.split('.')[0]
		const details = { handle, email: `${id}@example.com`, password: `pw-${id}` }
		const auth = await startAuthorization()
		await page.goto(auth.url)
		const answer = apiAnswer(page, 'sign-up')
		await driver.authorizeSignUp!(page, details)
		const response = await answer
		await expectOk(response)
		const did = (await response.json()).account.did as string
		try {
			await driver.approve(page)
			await page.waitForURL(back)
			const token = await auth.redeem(new URL(page.url()).searchParams.get('code') ?? '')
			expect(token.body.sub).toBe(did)
		} finally {
			await deleteAccount({ ...details, did })
		}
	})

	test("shows the app's language", async ({ page, account }) => {
		const auth = await startAuthorization({ loginHint: account.handle, uiLocales: 'fr' })
		await page.goto(auth.url)
		await expect(page.locator('html')).toHaveAttribute('lang', /^fr/)
	})
})
