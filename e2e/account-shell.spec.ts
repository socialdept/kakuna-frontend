import { accounts, expect, signInToAccount, test } from './fixtures'

test('shows the account shell, home and about', async ({ watched: page, context, shot }, info) => {
	await context.clearCookies()
	await signInToAccount(page, accounts.brisk.handle)
	await expect(page.getByText(/is hosted by/)).toBeVisible()
	await shot('account-home')

	await page.getByRole('link', { name: 'What does this mean?' }).click()
	await expect(page).toHaveURL(/\/about$/)
	await shot('account-about')

	if (info.project.name.endsWith('phone')) {
		await page.getByRole('button', { name: /toggle sidebar|open menu|menu/i }).first().click()
		await expect(page.getByRole('dialog')).toBeVisible()
		await shot('account-sidebar-sheet')
		await page.getByRole('dialog').getByRole('link', { name: 'Devices' }).click()
	} else {
		await page.getByRole('link', { name: 'Devices' }).first().click()
	}
	await expect(page).toHaveURL(/\/devices$/)
})
