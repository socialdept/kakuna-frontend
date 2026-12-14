import type { Page } from '@playwright/test'
import { type Account, defineDriver } from '../driver'

// The driver for this repo's own pages. A fork that changes the pages changes the steps here to match.
async function signIn(page: Page, identifier: string, password: string) {
	const other = page.getByRole('button', { name: /another account/i })
	if (await other.isVisible().catch(() => false)) await other.click()
	const field = page.getByRole('textbox', { name: /identifier|handle|username/i }).first()
	if (await field.isEditable().catch(() => false)) await field.fill(identifier)
	await page.locator('input[type=password]').fill(password)
	// Without it the sign-in lasts only until the next full page load, and the settings steps load pages.
	const remember = page.getByRole('checkbox', { name: /remember/i })
	if (await remember.isVisible().catch(() => false)) await remember.check()
	await page.getByRole('button', { name: /^sign in$/i }).click()
}

async function openManage(page: Page, account: Account) {
	await page.waitForURL(/\/account\/u\//)
	await page.goto(`/account/u/${account.handle}/manage`)
}

async function openTwoFactor(page: Page, account: Account) {
	await openManage(page, account)
	await page.getByRole('button', { name: /two-factor authentication/i }).click()
	return page.locator('[data-slot=two-factor-line]')
}

/** Fills the password, and a code when one is asked, then moves on, in the steps of a 2FA dialog. */
async function confirmChange(page: Page, account: Account, code?: string) {
	const dialog = page.getByRole('dialog')
	await dialog.getByLabel('Password', { exact: true }).fill(account.password)
	const current = dialog.getByLabel('Current code')
	if (code && (await current.isVisible().catch(() => false))) await current.fill(code)
}

export default defineDriver({
	name: 'starter kit',

	accountSignIn: (page, account) => signIn(page, account.handle, account.password),

	async accountSignOut(page) {
		await page.waitForURL(/\/account\/u\//)
		// On phones the account selector sits in the sidebar sheet, opened from the toggle.
		const selector = page.getByRole('button', { name: 'Account selector' })
		if (!(await selector.isVisible())) await page.locator('[data-slot=sidebar-trigger]').click()
		await selector.click()
		await page.getByRole('menuitem', { name: 'Sign out' }).click()
	},

	authorizeSignIn: (page, account) => signIn(page, account.handle, account.password),

	approve: (page) => page.getByRole('button', { name: 'Authorize' }).click(),

	reject: (page) => page.getByRole('button', { name: 'Deny access' }).click(),

	async enterCode(page, code) {
		const field = page.locator('input[name=emailOtp]')
		await field.waitFor()
		await field.fill(code)
		await page.getByRole('button', { name: 'Confirm' }).click()
	},

	async signUp(page, { handle, email, password }) {
		const [name] = handle.split('.')
		await page.getByRole('textbox', { name: /username/i }).fill(name)
		await page.getByRole('button', { name: 'Next' }).click()
		await page.locator('input[type=email]').fill(email)
		await page.locator('input[type=password]').first().fill(password)
		await page.getByRole('button', { name: 'Sign up' }).click()
	},

	async resetPassword(page, account, newPassword, code) {
		await page.getByRole('textbox', { name: 'Username or Email' }).fill(account.email)
		await page.getByRole('button', { name: 'Next' }).click()
		await page.getByRole('textbox', { name: 'Reset code' }).fill(await code())
		await page.getByLabel('New password').fill(newPassword)
		await page.getByRole('button', { name: 'Next' }).click()
	},

	async verifyEmail(page, account, code) {
		await openManage(page, account)
		await page.getByRole('button', { name: /^verify/i }).first().click()
		const dialog = page.getByRole('dialog')
		await dialog.getByRole('button', { name: 'Send verification code' }).click()
		const field = dialog.getByLabel('Verification code')
		await field.fill(await code())
		await field.press('Enter')
	},

	async updateEmail(page, account, newEmail, code) {
		await openManage(page, account)
		await page.getByRole('button', { name: /^email address/i }).first().click()
		const dialog = page.getByRole('dialog')
		await dialog.getByLabel('New email address').fill(newEmail)
		await dialog.getByRole('button', { name: 'Submit' }).click()
		await dialog.getByLabel('Security code').fill(await code())
		await dialog.getByRole('button', { name: 'Submit' }).click()
	},

	async updateHandle(page, account, handle) {
		await openManage(page, account)
		await page.getByRole('button', { name: /^username/i }).first().click()
		const dialog = page.getByRole('dialog')
		const option = dialog.getByRole('button', { name: /use a default username/i })
		if (await option.isVisible().catch(() => false)) await option.click()
		await dialog.getByRole('textbox').first().fill(handle.split('.')[0])
		await dialog.getByRole('button', { name: 'Submit' }).click()
	},

	async enableEmailCodes(page, account) {
		const lines = await openTwoFactor(page, account)
		await lines.filter({ hasText: 'Email codes' }).getByRole('button').first().click()
		const dialog = page.getByRole('dialog')
		if (await dialog.isVisible().catch(() => false)) await dialog.getByRole('button', { name: /turn on|enable|submit/i }).last().click()
	},

	async addAuthenticatorApp(page, account, totp) {
		const lines = await openTwoFactor(page, account)
		await lines.filter({ hasText: 'Authenticator apps' }).getByRole('button', { name: 'Add' }).click()
		const dialog = page.getByRole('dialog')
		const secret = (await dialog.locator('code').textContent())!.replace(/\s+/g, '')
		await dialog.getByRole('button', { name: 'Next' }).click()
		await dialog.getByLabel('Name').fill('conformance')
		await confirmChange(page, account)
		await dialog.getByRole('button', { name: 'Next' }).click()
		await dialog.getByLabel('Code from the app').fill(totp(secret))
		await dialog.getByRole('button', { name: 'Add authenticator app' }).click()
	},

	async addYubiKey(page, account, key) {
		const lines = await openTwoFactor(page, account)
		await lines.filter({ hasText: 'YubiKeys' }).getByRole('button', { name: 'Add' }).click()
		const dialog = page.getByRole('dialog')
		await dialog.getByLabel(/secret key/i).fill(key.aesKey)
		const next = dialog.getByRole('button', { name: 'Next' })
		if (await next.isVisible().catch(() => false)) await next.click()
		const name = dialog.getByLabel('Name')
		if (await name.isVisible().catch(() => false)) await name.fill('conformance')
		await confirmChange(page, account)
		if (await next.isVisible().catch(() => false)) await next.click()
		await dialog.getByLabel('Code from the YubiKey').fill(key.code())
		await dialog.getByRole('button', { name: 'Add YubiKey' }).click()
	},

	async removeAuthenticatorApp(page, account, code) {
		const lines = await openTwoFactor(page, account)
		await lines.filter({ hasText: 'Authenticator apps' }).getByRole('button', { name: 'Remove' }).click()
		await confirmChange(page, account, code)
		await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click()
	},

	async signOutOtherDevice(page, account) {
		await page.waitForURL(/\/account\/u\//)
		await page.goto(`/account/u/${account.handle}/devices`)
		// The current device's button is disabled, so the enabled one is the other device's.
		await page.locator('button:not([disabled])', { hasText: 'Sign out' }).filter({ visible: true }).first().click()
	},

	async revokeApp(page, account) {
		await page.waitForURL(/\/account\/u\//)
		await page.goto(`/account/u/${account.handle}/apps`)
		await page.getByRole('button', { name: /details/i }).first().click()
		await page.getByRole('dialog').getByRole('button', { name: 'Revoke access' }).click()
	},

	async deactivateAccount(page, account) {
		await openManage(page, account)
		await page.getByRole('button', { name: /deactivate account/i }).first().click()
		await page.getByRole('dialog').getByRole('button', { name: 'Yes, Deactivate' }).click()
	},

	async deleteAccount(page, account, code) {
		await openManage(page, account)
		await page.getByRole('button', { name: /delete account/i }).first().click()
		const dialog = page.getByRole('dialog')
		await dialog.getByRole('button', { name: 'Send email' }).click()
		await dialog.getByLabel('Confirmation code').fill(await code())
		await dialog.getByLabel('Password', { exact: true }).fill(account.password)
		await dialog.getByRole('button', { name: /delete my account/i }).click()
		const sure = page.getByRole('button', { name: 'Yes, delete my account' })
		if (await sure.isVisible({ timeout: 2000 }).catch(() => false)) await sure.click()
	},

	expectError: (page) => page.getByRole('alert').first().waitFor(),
})
