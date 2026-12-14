import type { Page } from '@playwright/test'
import { defineDriver } from '../driver'

// The driver for this repo's own pages. A fork that changes the pages changes the steps here to match.
async function signIn(page: Page, identifier: string, password: string) {
	const other = page.getByRole('button', { name: /another account/i })
	if (await other.isVisible().catch(() => false)) await other.click()
	const field = page.getByRole('textbox', { name: /identifier|handle|username/i }).first()
	if (await field.isEditable().catch(() => false)) await field.fill(identifier)
	await page.locator('input[type=password]').fill(password)
	await page.getByRole('button', { name: /^sign in$/i }).click()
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

	expectError: (page) => page.getByRole('alert').first().waitFor(),
})
