import { PASSWORD, accounts, expect, startAuthorization, test } from './fixtures'

test('grants access on the consent screen and returns to the app', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await startAuthorization(page, accounts.brisk.did)
	await page.locator('input[type=password]').fill(PASSWORD)
	await page.getByRole('button', { name: /^sign in$/i }).click()
	await expect(page.getByText('Grant access to your account:')).toBeVisible()
	await shot('authorize-consent')
	await page.getByRole('button', { name: 'Authorize' }).click()
	await page.waitForURL((url) => url.hostname.startsWith('social.'))
})

test('shows the error page for a request it cannot serve', async ({ watched: page }) => {
	await page.goto('/oauth/authorize?client_id=https%3A%2F%2Fnope.example%2Fclient.json&request_uri=urn%3Anope')
	await expect(page.getByText('Something went wrong')).toBeVisible()
})
