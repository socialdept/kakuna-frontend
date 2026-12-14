import type { Page } from '@playwright/test'
import type { Account, Driver } from './driver'
import { apiAnswer, expect, expectOk, needs, test } from './fixtures'
import { CALLBACK, startAuthorization } from './server'
import { PageSession, mailedCode, nextTotp, totp } from './setup'

// Signing in with each second factor kakuna has, on both pages. The account is set up without the frontend, then the
// frontend signs in: the password first, which the server answers with second_authentication_factor_required, then
// the code.
test.describe.configure({ timeout: 120_000 })

async function signInWithCode(page: Page, driver: Driver, account: Account, start: () => Promise<void>, code: () => Promise<string>) {
	const first = apiAnswer(page, 'sign-in')
	await start()
	const refused = await first
	expect(refused.status()).toBe(401)
	expect((await refused.json()).error).toBe('second_authentication_factor_required')
	const value = await code()
	const second = apiAnswer(page, 'sign-in')
	await driver.enterCode!(page, value)
	const answer = await second
	await expectOk(answer)
	expect((await answer.json()).account.did).toBe(account.did)
}

async function approveAndRedeem(page: Page, driver: Driver, account: Account, redeem: (code: string) => Promise<{ status: number; body: Record<string, string> }>) {
	await driver.approve(page)
	await page.waitForURL((url) => url.href.startsWith(CALLBACK))
	const token = await redeem(new URL(page.url()).searchParams.get('code') ?? '')
	expect(token.status, JSON.stringify(token.body)).toBe(200)
	expect(token.body.sub).toBe(account.did)
}

test('signs in with an emailed code on the account page', async ({ page, browser, driver, account }) => {
	needs(driver, 'enterCode')
	const setup = await PageSession.open(browser, account)
	await setup.enableEmailCodes()
	await setup.close()
	await page.goto('/account/sign-in')
	const since = Date.now()
	await signInWithCode(page, driver, account, () => driver.accountSignIn(page, account), () => mailedCode(account.email, since))
})

test('signs in with an authenticator app on the authorization page', async ({ page, browser, driver, account }) => {
	needs(driver, 'enterCode')
	const setup = await PageSession.open(browser, account)
	const app = await setup.addAuthenticatorApp()
	await setup.close()
	const auth = await startAuthorization({ loginHint: account.handle })
	await page.goto(auth.url)
	// The code that added the app is spent, so sign-in waits for the next one.
	await signInWithCode(page, driver, account, () => driver.authorizeSignIn(page, account), () => nextTotp(app.secret))
	await approveAndRedeem(page, driver, account, auth.redeem)
})

test('signs in with a YubiKey on the account page', async ({ page, browser, driver, account }) => {
	needs(driver, 'enterCode')
	const setup = await PageSession.open(browser, account)
	const key = await setup.addYubiKey()
	await setup.close()
	await page.goto('/account/sign-in')
	await signInWithCode(page, driver, account, () => driver.accountSignIn(page, account), async () => key.code())
})

test('signs in with a backup code on the authorization page', async ({ page, browser, driver, account }) => {
	needs(driver, 'enterCode')
	const setup = await PageSession.open(browser, account)
	const app = await setup.addAuthenticatorApp()
	await setup.close()
	const auth = await startAuthorization({ loginHint: account.handle })
	await page.goto(auth.url)
	await signInWithCode(page, driver, account, () => driver.authorizeSignIn(page, account), async () => app.backupCodes[0])
	await approveAndRedeem(page, driver, account, auth.redeem)
})

test('shows a wrong code', async ({ page, browser, driver, account }) => {
	needs(driver, 'enterCode')
	const setup = await PageSession.open(browser, account)
	const app = await setup.addAuthenticatorApp()
	await setup.close()
	await page.goto('/account/sign-in')
	const first = apiAnswer(page, 'sign-in')
	await driver.accountSignIn(page, account)
	expect((await first).status()).toBe(401)
	const wrong = String((Number(totp(app.secret)) + 1) % 1_000_000).padStart(6, '0')
	const second = apiAnswer(page, 'sign-in')
	await driver.enterCode!(page, wrong)
	expect((await second).status()).toBeGreaterThanOrEqual(400)
	await driver.expectError(page)
})
