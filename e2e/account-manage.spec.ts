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

	// The 2FA row opens in place to one line per kind. brisk-wren's email is unverified, so email codes cannot be on.
	const twoFactor = page.getByRole('button', { name: /two-factor authentication/i })
	await expect(twoFactor).toHaveAttribute('aria-expanded', 'false')
	await twoFactor.click()
	await expect(twoFactor).toHaveAttribute('aria-expanded', 'true')
	const lines = page.locator('[data-slot=two-factor-line]')
	await expect(lines.filter({ hasText: 'Email codes' })).toContainText('Verify email to turn on')
	await expect(lines.filter({ hasText: 'Email codes' }).getByRole('button')).toHaveCount(0)
	await page.locator('[data-slot=settings-accordion-row] [data-state=open]').last().evaluate((el) =>
		Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
	)
	await shot('manage-two-factor-open')

	for (const [line, title] of [
		['Authenticator apps', 'Add an authenticator app'],
		['YubiKeys', 'Add a YubiKey'],
	] as const) {
		await lines.filter({ hasText: line }).getByRole('button', { name: 'Add' }).click()
		const dialog = page.getByRole('dialog')
		await expect(dialog.getByRole('heading', { name: title })).toBeVisible()
		await page.keyboard.press('Escape')
		await expect(dialog).toBeHidden()
	}
})
