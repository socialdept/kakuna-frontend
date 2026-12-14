import { accounts, expect, signInToAccount, test } from './fixtures'

test('lists devices and connected apps', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await signInToAccount(page, accounts.brisk.handle)
	const base = `/account/u/${accounts.brisk.handle}`

	await page.goto(`${base}/devices`)
	await expect(page.getByText('This device', { exact: true }).filter({ visible: true }).first()).toBeVisible()
	await shot('account-devices')

	await page.goto(`${base}/apps`)
	await page.waitForLoadState('networkidle')
	await shot('account-apps')
	const details = page.getByRole('button', { name: /details/i }).first()
	if (await details.isVisible().catch(() => false)) {
		await details.click()
		await expect(page.getByRole('dialog')).toBeVisible()
		await shot('account-app-details')
		await page.keyboard.press('Escape')
	}
})
