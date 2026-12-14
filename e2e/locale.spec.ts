import { accounts, expect, signInToAccount, test } from './fixtures'

// The pages pick the browser's language from the reference's seven, and the selector switches it in place.
test.describe('in the browser language', () => {
	test.use({ locale: 'fr-FR' })

	test('shows the sign-in page in French', async ({ watched: page, context, shot }, info) => {
		test.skip(!info.project.name.endsWith('desktop'), 'one size is enough')
		await context.clearCookies()
		await page.goto('/account/sign-in')
		await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
		await expect(page.getByRole('button', { name: 'Se connecter', exact: true })).toBeVisible()
		await expect(page.locator('[data-slot=select-value]')).toHaveText('🇫🇷 Français')
		await shot('locale-fr-sign-in')
	})
})

test('switches the manage page to Japanese', async ({ watched: page, context, shot }, info) => {
	test.skip(info.project.name !== 'light-desktop', 'one project is enough')
	await context.clearCookies()
	await signInToAccount(page, accounts.brisk.handle)
	await page.goto(`/account/u/${accounts.brisk.handle}/manage`)
	await page.getByRole('combobox', { name: 'Interface language selector' }).click()
	await page.getByRole('option', { name: /日本語/ }).click()
	await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
	// The reference's Japanese catalog leaves this title empty, fills.po translates it.
	await page.getByRole('button', { name: '2要素認証' }).click()
	await expect(page.locator('[data-slot=two-factor-line]').filter({ hasText: '認証アプリ' })).toBeVisible()
	await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
	await shot('locale-ja-manage')
})

test.describe('where the reference has no translation', () => {
	test.use({ locale: 'es-ES' })

	// The reference's Spanish catalog leaves the identifier label empty, fills.po translates it.
	test('shows the sign-in page fully in Spanish', async ({ watched: page, context, shot }, info) => {
		test.skip(info.project.name !== 'light-desktop', 'one project is enough')
		await context.clearCookies()
		await page.goto('/account/sign-in')
		await expect(page.locator('html')).toHaveAttribute('lang', 'es')
		await expect(page.getByText('Nombre de usuario o correo electrónico', { exact: true })).toBeVisible()
		await shot('locale-es-sign-in')
	})
})
