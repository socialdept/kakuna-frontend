import { accounts, expect, signInToAccount, test } from './fixtures'

// Opens and closes each settings dialog. Nothing is submitted, so the account is left as it was.
test('opens each account settings dialog', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await signInToAccount(page, accounts.brisk.handle)
	await page.goto(`/account/u/${accounts.brisk.handle}/manage`)

	for (const [row, title] of [
		[/^email address/i, 'Update your email'],
		[/^username/i, 'Update your username'],
		[/^password/i, 'Change your password'],
		[/deactivate account/i, 'Deactivate account'],
		[/delete account/i, /delete/i],
	] as const) {
		await page.getByRole('button', { name: row }).first().click()
		const dialog = page.getByRole('dialog')
		await expect(dialog).toBeVisible()
		await expect(dialog.getByRole('heading', { name: title }).first()).toBeVisible()
		await shot(`manage-${String(title).replace(/\W+/g, '-').toLowerCase()}`)
		await page.keyboard.press('Escape')
		await expect(dialog).toBeHidden()
	}

	const twoFactor = page.getByRole('button', { name: /two-factor authentication/i })
	await expect(twoFactor).toBeDisabled()
	await expect(twoFactor).toHaveClass(/settings-row-disabled/)
})
