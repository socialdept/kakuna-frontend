import { createHmac } from 'node:crypto'
import { accounts, expect, signInToAccount, test } from './fixtures'

// Adds an authenticator app through the three steps, then removes it, so the account ends as it started.
test.describe.configure({ mode: 'serial' })

function totp(secret: string, at = Date.now()): string {
	const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
	let bits = ''
	for (const c of secret.replace(/=+$/, '')) bits += alphabet.indexOf(c).toString(2).padStart(5, '0')
	const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
	const counter = Buffer.alloc(8)
	counter.writeBigUInt64BE(BigInt(Math.floor(at / 30_000)))
	const h = createHmac('sha1', key).update(counter).digest()
	const o = h[h.length - 1] & 0xf
	return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}

test('adds and removes an authenticator app', async ({ watched: page, context, shot }, info) => {
	test.skip(info.project.name !== 'light-desktop', 'changes the account, so it runs once')
	test.setTimeout(120_000)
	await context.clearCookies()
	await signInToAccount(page, accounts.brisk.handle)
	await page.goto(`/account/u/${accounts.brisk.handle}/manage`)
	await page.getByRole('button', { name: /two-factor authentication/i }).click()
	const apps = page.locator('[data-slot=two-factor-line]').filter({ hasText: 'Authenticator apps' })
	await expect(apps).toContainText('None added')

	await apps.getByRole('button', { name: 'Add' }).click()
	const dialog = page.getByRole('dialog')
	await expect(dialog).toContainText('Step 1 of 3')
	const secret = (await dialog.locator('code').textContent())!.trim()
	await shot('two-factor-add-app-1')
	await dialog.getByRole('button', { name: 'Next' }).click()

	await expect(dialog).toContainText('Step 2 of 3')
	await dialog.getByLabel('Name').fill('e2e app')
	await dialog.getByLabel('Password', { exact: true }).fill('wrong-password')
	await dialog.getByRole('button', { name: 'Next' }).click()
	await expect(dialog).toContainText('Step 3 of 3')
	await shot('two-factor-add-app-3')
	await dialog.getByLabel('Code from the app').fill(totp(secret))
	await dialog.getByRole('button', { name: 'Add authenticator app' }).click()

	// The wrong password is caught at the end and sends the form back to the step that asked for it.
	await expect(dialog).toContainText('Step 2 of 3')
	await expect(dialog).toContainText('The password is incorrect.')
	await expect(dialog.getByLabel('Name')).toHaveValue('e2e app')
	await shot('two-factor-add-app-2-error')
	await dialog.getByLabel('Password', { exact: true }).fill('password')
	await dialog.getByRole('button', { name: 'Next' }).click()
	await dialog.getByLabel('Code from the app').fill(totp(secret))
	await dialog.getByRole('button', { name: 'Add authenticator app' }).click()

	await expect(dialog.getByRole('heading', { name: 'Your backup codes' })).toBeVisible()
	await dialog.getByRole('button', { name: 'Done' }).click()
	await expect(dialog).toBeHidden()
	await expect(apps).toContainText('e2e app')
	await shot('two-factor-app-added')

	// A code is accepted once, so the removal waits for the next one.
	const used = Math.floor(Date.now() / 30_000)
	await page.waitForTimeout((used + 1) * 30_000 - Date.now() + 500)
	await apps.getByRole('button', { name: 'Remove' }).click()
	await dialog.getByLabel('Password', { exact: true }).fill('password')
	await dialog.getByLabel('Current code').fill(totp(secret))
	await dialog.getByRole('button', { name: 'Remove' }).click()
	await expect(dialog).toBeHidden()
	await expect(apps).toContainText('None added')
})
