import { PASSWORD, accounts, expect, startAuthorization, test } from './fixtures'

test('signs in with a password on the authorization page', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await startAuthorization(page, accounts.brisk.did)
	await shot('authorize-sign-in')
	await page.locator('input[type=password]').fill(PASSWORD)
	await page.getByRole('button', { name: /^sign in$/i }).click()
	await expect(page).toHaveURL(/#step=consent|\/oauth\/authorize/)
	await shot('authorize-after-sign-in')
})
