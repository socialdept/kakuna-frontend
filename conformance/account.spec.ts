import type { Page } from '@playwright/test'
import type { Account, Driver } from './driver'
import { apiAnswer, expect, expectOk, needs, test } from './fixtures'
import { currentHandle, deleteAccount, freeHandle, startAuthorization } from './server'
import { PageSession, SoftYubiKey, mailedCode, nextTotp, totp } from './setup'

// Creating an account, resetting a password, and every setting on the account pages. Settings start signed in through
// the driver. Where a flow needs the account in a certain state first (a confirmed email, an app added, a second
// device), that is set up without the frontend.
test.describe.configure({ timeout: 75_000 })

/** Signs in on the account page. secondFactor gives the code when the account asks for one. */
async function signIn(page: Page, driver: Driver, account: Account, secondFactor?: () => Promise<string>) {
	await page.goto('/account/sign-in')
	const answer = apiAnswer(page, 'sign-in')
	await driver.accountSignIn(page, account)
	if (!secondFactor) return expectOk(await answer)
	needs(driver, 'enterCode')
	expect((await answer).status()).toBe(401)
	const code = await secondFactor()
	const second = apiAnswer(page, 'sign-in')
	await driver.enterCode!(page, code)
	await expectOk(await second)
}

/** Waits for a garden.kakuna.account method's answer. */
function xrpcAnswer(page: Page, method: string) {
	return page.waitForResponse((r) => new URL(r.url()).pathname === `/xrpc/garden.kakuna.account.${method}` && r.request().method() === 'POST')
}

const codeFor = (to: string) => {
	const since = Date.now()
	return () => mailedCode(to, since)
}

test('creates an account', async ({ page, driver }) => {
	needs(driver, 'signUp')
	const handle = await freeHandle()
	const details = { handle, email: `${handle.split('.')[0]}@example.com`, password: `pw-${handle.split('.')[0]}` }
	await page.goto('/account/sign-up')
	const answer = apiAnswer(page, 'sign-up')
	await driver.signUp!(page, details)
	const response = await answer
	await expectOk(response)
	const did = (await response.json()).account.did as string
	await deleteAccount({ ...details, did })
	expect(did).toMatch(/^did:/)
})

test('resets the password', async ({ page, browser, driver, account }) => {
	needs(driver, 'resetPassword')
	const newPassword = `${account.password}-new`
	await page.goto('/account/reset-password')
	const answer = apiAnswer(page, 'reset-password-confirm')
	await driver.resetPassword!(page, account, newPassword, codeFor(account.email))
	await expectOk(await answer)
	const session = await PageSession.open(browser, { ...account, password: newPassword })
	await session.close()
})

test('changes the password', async ({ page, browser, driver, account }) => {
	needs(driver, 'changePassword')
	await signIn(page, driver, account)
	const newPassword = `${account.password}-changed`
	const answer = apiAnswer(page, 'reset-password-confirm')
	await driver.changePassword!(page, account, newPassword, codeFor(account.email))
	await expectOk(await answer)
	const session = await PageSession.open(browser, { ...account, password: newPassword })
	await session.close()
})

test.describe('errors', () => {
	test('shows a wrong reset code', async ({ page, driver, account }) => {
		needs(driver, 'resetPassword')
		await page.goto('/account/reset-password')
		const answer = apiAnswer(page, 'reset-password-confirm')
		const code = codeFor(account.email)
		// The code that arrives, with its last character changed.
		const wrong = async () => {
			const real = await code()
			return real.slice(0, -1) + (real.endsWith('A') ? 'B' : 'A')
		}
		await driver.resetPassword!(page, account, `${account.password}-new`, wrong)
		expect((await answer).status()).toBeGreaterThanOrEqual(400)
		await driver.expectError(page)
	})

	test('shows a handle that is taken', async ({ page, driver, account }) => {
		needs(driver, 'signUp')
		await page.goto('/account/sign-up')
		const created: string[] = []
		page.on('response', async (r) => {
			if (r.url().endsWith('/sign-up') && r.status() === 200) created.push((await r.json()).account.did)
		})
		await driver.signUp!(page, { handle: account.handle, email: `other-${account.email}`, password: 'another-password' })
		await driver.expectError(page)
		expect(created, 'no second account with the handle').toEqual([])
	})

	test('shows a wrong password in a setting', async ({ page, driver, account }) => {
		needs(driver, 'addAuthenticatorApp')
		await signIn(page, driver, account)
		const answer = xrpcAnswer(page, 'addTotp')
		await driver.addAuthenticatorApp!(page, { ...account, password: 'not-the-password' }, totp)
		expect((await answer).status()).toBeGreaterThanOrEqual(400)
		await driver.expectError(page)
	})
})

test.describe('settings', () => {
	test('confirms the email address', async ({ page, driver, account }) => {
		needs(driver, 'verifyEmail')
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'verify-email-confirm')
		await driver.verifyEmail!(page, account, codeFor(account.email))
		await expectOk(await answer)
	})

	test('changes the email address', async ({ page, browser, driver, account }) => {
		needs(driver, 'updateEmail')
		const setup = await PageSession.open(browser, account)
		await setup.confirmEmail()
		await setup.close()
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'update-email-confirm')
		await driver.updateEmail!(page, account, `new-${account.email}`, codeFor(account.email))
		await expectOk(await answer)
	})

	test('changes the handle', async ({ page, driver, account }) => {
		needs(driver, 'updateHandle')
		await signIn(page, driver, account)
		const handle = await freeHandle()
		const answer = apiAnswer(page, 'update-handle')
		await driver.updateHandle!(page, account, handle)
		await expectOk(await answer)
		expect(await currentHandle(account.did)).toBe(handle)
	})

	test('turns on emailed codes', async ({ page, browser, driver, account }) => {
		needs(driver, 'enableEmailCodes')
		const setup = await PageSession.open(browser, account)
		await setup.confirmEmail()
		await setup.close()
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'enable-email-otp')
		await driver.enableEmailCodes!(page, account)
		await expectOk(await answer)
	})

	test('adds an authenticator app', async ({ page, browser, driver, account }) => {
		needs(driver, 'addAuthenticatorApp')
		await signIn(page, driver, account)
		const answer = xrpcAnswer(page, 'addTotp')
		await driver.addAuthenticatorApp!(page, account, totp)
		await expectOk(await answer)
		const setup = await PageSession.open(browser, account).catch(() => undefined)
		expect(setup, 'the account now asks for a code').toBeUndefined()
	})

	test('adds a YubiKey', async ({ page, driver, account }) => {
		needs(driver, 'addYubiKey')
		await signIn(page, driver, account)
		const key = new SoftYubiKey()
		const answer = xrpcAnswer(page, 'addYubikey')
		await driver.addYubiKey!(page, account, { aesKey: key.aesKey.toString('hex'), code: () => key.code() })
		await expectOk(await answer)
	})

	test('removes an authenticator app', async ({ page, browser, driver, account }) => {
		needs(driver, 'removeAuthenticatorApp')
		const setup = await PageSession.open(browser, account)
		const app = await setup.addAuthenticatorApp()
		await setup.close()
		// Signing in spends a code, so the removal gets the one after it.
		needs(driver, 'enterCode')
		await page.goto('/account/sign-in')
		const asked = apiAnswer(page, 'sign-in')
		await driver.accountSignIn(page, account)
		expect((await asked).status()).toBe(401)
		const signedIn = apiAnswer(page, 'sign-in')
		await driver.enterCode!(page, await nextTotp(app.secret))
		await expectOk(await signedIn)
		const answer = xrpcAnswer(page, 'removeTwoFactor')
		await driver.removeAuthenticatorApp!(page, account, await nextTotp(app.secret))
		await expectOk(await answer)
	})

	test('signs out another device', async ({ page, browser, driver, account }) => {
		needs(driver, 'signOutOtherDevice')
		const other = await PageSession.open(browser, account)
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'revoke-account-session')
		await driver.signOutOtherDevice!(page, account)
		await expectOk(await answer)
		await other.close()
	})

	test('disconnects an app', async ({ page, browser, driver, account }) => {
		needs(driver, 'revokeApp')
		const setup = await PageSession.open(browser, account)
		await setup.allowApp(await startAuthorization({ loginHint: account.handle }))
		await setup.close()
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'revoke-oauth-session')
		await driver.revokeApp!(page, account)
		await expectOk(await answer)
	})

	test('deactivates the account', async ({ page, driver, account }) => {
		needs(driver, 'deactivateAccount')
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'deactivate-account')
		await driver.deactivateAccount!(page, account)
		await expectOk(await answer)
	})

	test('deletes the account', async ({ page, driver, account }) => {
		needs(driver, 'deleteAccount')
		await signIn(page, driver, account)
		const answer = apiAnswer(page, 'delete-account-confirm')
		await driver.deleteAccount!(page, account, codeFor(account.email))
		await expectOk(await answer)
	})

	test('adds an authenticator app to an account with emailed codes', async ({ page, browser, driver, account }) => {
		needs(driver, 'addAuthenticatorApp')
		const setup = await PageSession.open(browser, account)
		await setup.enableEmailCodes()
		await setup.close()
		await signIn(page, driver, account, codeFor(account.email))
		const answer = xrpcAnswer(page, 'addTotp')
		await driver.addAuthenticatorApp!(page, account, totp, codeFor(account.email))
		await expectOk(await answer)
	})

	test('turns off emailed codes', async ({ page, browser, driver, account }) => {
		needs(driver, 'disableEmailCodes')
		const setup = await PageSession.open(browser, account)
		await setup.enableEmailCodes()
		await setup.close()
		await signIn(page, driver, account, codeFor(account.email))
		// The first call may be refused with second_authentication_factor_required to ask for the emailed code. The
		// call that counts is the one that carries it.
		const answer = page.waitForResponse(
			(r) => r.url().endsWith('/disable-email-otp') && Boolean(r.request().postDataJSON()?.token),
		)
		await driver.disableEmailCodes!(page, account, codeFor(account.email))
		await expectOk(await answer)
	})

	test('removes a YubiKey', async ({ page, browser, driver, account }) => {
		needs(driver, 'removeYubiKey')
		const setup = await PageSession.open(browser, account)
		const key = await setup.addYubiKey()
		await setup.close()
		await signIn(page, driver, account, async () => key.code())
		const answer = xrpcAnswer(page, 'removeTwoFactor')
		await driver.removeYubiKey!(page, account, key.code())
		await expectOk(await answer)
	})

	test('replaces the backup codes', async ({ page, browser, driver, account }) => {
		needs(driver, 'createBackupCodes')
		// Two fresh authenticator codes, each from its own 30 second window.
		test.setTimeout(150_000)
		const setup = await PageSession.open(browser, account)
		const app = await setup.addAuthenticatorApp()
		await setup.close()
		await signIn(page, driver, account, () => nextTotp(app.secret))
		const answer = xrpcAnswer(page, 'createBackupCodes')
		await driver.createBackupCodes!(page, account, await nextTotp(app.secret))
		await expectOk(await answer)
	})

	test('reactivates the account', async ({ page, browser, driver, account }) => {
		needs(driver, 'reactivateAccount')
		const setup = await PageSession.open(browser, account)
		await setup.deactivate()
		await setup.close()
		await page.goto('/account/sign-in')
		await driver.accountSignIn(page, account)
		const answer = apiAnswer(page, 'reactivate-account')
		await driver.reactivateAccount!(page, account)
		await expectOk(await answer)
	})
})
