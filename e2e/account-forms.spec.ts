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

// Replaces the server's handle domains, and asks for an invite code, before the page reads its customization.
async function customize(page: import('@playwright/test').Page, domains?: string[]) {
	await page.addInitScript((domains) => {
		let value: Record<string, unknown> | undefined
		Object.defineProperty(window, '__customizationData', {
			configurable: true,
			get: () => value,
			set: (next: Record<string, unknown>) => {
				value = { ...next, inviteCodeRequired: true, ...(domains ? { availableUserDomains: domains } : {}) }
			},
		})
	}, domains)
}

test('fills in the handle from the link, on the longest domain it ends with', async ({ watched: page, context }) => {
	await context.clearCookies()
	await customize(page, ['.town', '.lvndr.town', '.example.com'])
	await page.goto('/account/sign-up?handle=alice.lvndr.town')
	await expect(page.getByRole('textbox', { name: /username/i })).toHaveValue('alice')
	await expect(page.getByRole('radio', { name: '.lvndr.town' })).toBeChecked()
	await expect(page.getByText('@alice.lvndr.town')).toBeVisible()
})

test('puts a linked handle on another domain onto the first one', async ({ watched: page, context }) => {
	await context.clearCookies()
	await customize(page, ['.lvndr.town', '.example.com'])
	await page.goto('/account/sign-up?handle=alice.elsewhere.org')
	await expect(page.getByRole('textbox', { name: /username/i })).toHaveValue('alice')
	await expect(page.getByRole('radio', { name: '.lvndr.town' })).toBeChecked()
})

test('fills in the handle from the link with a single domain', async ({ watched: page, context }) => {
	await context.clearCookies()
	await customize(page, ['.lvndr.town'])
	await page.goto('/account/sign-up?handle=bob.lvndr.town')
	await expect(page.getByRole('textbox', { name: /username/i })).toHaveValue('bob')
	await expect(page.getByRole('radio')).toHaveCount(0)
	await expect(page.getByText('@bob.lvndr.town')).toBeVisible()
})

test('fills in the email and invite code from the link', async ({ watched: page, context }) => {
	await context.clearCookies()
	await customize(page)
	const segment = `e2e-${Date.now().toString(36)}`
	const domain = await page.goto('/account/sign-up').then(() =>
		page.evaluate(() => (window as unknown as { __customizationData: { availableUserDomains: string[] } }).__customizationData.availableUserDomains[0]),
	)
	await page.goto(`/account/sign-up?${new URLSearchParams({ handle: segment + domain, email: 'new@example.com', inviteCode: 'kakuna-abcde-fghij' })}`)
	await expect(page.getByRole('textbox', { name: /username/i })).toHaveValue(segment)
	await page.getByRole('button', { name: 'Next' }).click()
	await expect(page.getByText('Step 2 of 2')).toBeVisible()
	await expect(page.getByRole('textbox', { name: 'Invite code' })).toHaveValue('kakuna-abcde-fghij')
	await expect(page.locator('input[type=email]')).toHaveValue('new@example.com')
})
