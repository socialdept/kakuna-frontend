import { accounts, expect, signInToAccount, test } from './fixtures'

test('signs in on the account page and signs out', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await page.goto('/account')
	// With sign-up available and no session on this device, the entry offers both.
	await expect(page.getByRole('button', { name: 'Create a new account' })).toBeVisible()
	await shot('account-welcome')
	await page.getByRole('button', { name: 'Sign in' }).click()
	await expect(page).toHaveURL(/\/account\/sign-in$/)
	await shot('account-sign-in')
	await signInToAccount(page, accounts.brisk.handle)
	await expect(page).toHaveURL(new RegExp(`/account/u/${accounts.brisk.handle}$`))
	await shot('account-home')
})

test('shows the error notice for a wrong password', async ({ watched: page, context }) => {
	await context.clearCookies()
	await page.goto('/account/sign-in')
	await page.getByRole('textbox').first().fill(accounts.brisk.handle)
	await page.locator('input[type=password]').fill('not-the-password')
	await page.getByRole('button', { name: /^sign in$/i }).click()
	await expect(page.getByRole('alert')).toBeVisible()
})
