import { accounts, expect, test } from './fixtures'

test('walks the sign-up steps without creating an account', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await page.goto('/account/sign-up')
	const handle = page.getByRole('textbox', { name: /username/i })
	await expect(page.getByText('Step 1 of 2')).toBeVisible()
	await expect(handle).toHaveAttribute('placeholder', 'yourname')

	await handle.fill('a_')
	await expect(page.getByText(/letters, numbers or hyphens/)).toHaveClass(/text-destructive/)
	await handle.fill(`e2e-${Date.now().toString(36)}`)
	await expect(page.getByText(/letters, numbers or hyphens/)).toHaveClass(/text-muted-foreground/)
	await page.getByRole('button', { name: 'Next' }).click()

	await expect(page.getByText('Step 2 of 2')).toBeVisible()
	await expect(page.locator('input[type=email]')).toBeVisible()
	await expect(page.locator('input[type=password]').first()).toBeVisible()
	await shot('sign-up-credentials')
	await page.getByRole('button', { name: 'Back' }).click()
	await expect(page.getByText('Step 1 of 2')).toBeVisible()
})

test('requests a reset code and shows the code step', async ({ watched: page, context, shot }) => {
	await context.clearCookies()
	await page.goto('/account/reset-password')
	await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
	const identifier = page.getByRole('textbox', { name: 'Username or Email' })

	// As on the reference PDS, a username is recognized but a code is only sent to an email address.
	await identifier.fill(accounts.idle.handle)
	await page.getByRole('button', { name: 'Next' }).click()
	await expect(page.getByRole('alert')).toHaveText('An email address is required.')

	await identifier.fill(`${accounts.idle.handle.split('.')[0]}@kakuna.atmos.internal`)
	await page.getByRole('button', { name: 'Next' }).click()
	await expect(page.getByText('Enter the code you received by email to reset your password.')).toBeVisible()
	await expect(page.getByRole('textbox', { name: 'Reset code' })).toBeVisible()
	await shot('reset-password-code')
})
