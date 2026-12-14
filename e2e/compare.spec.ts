import { mkdirSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { PASSWORD, accounts, signInToAccount, startAuthorization, test } from './fixtures'
import { referenceDist, useReferenceUi } from './reference-ui'

// Captures each page twice on kakuna's server, once with the reference UI swapped in and once with kakuna's own, for
// a side-by-side check. Runs only with KAKUNA_E2E_REF_DIST set. Images go to e2e/.compare/<project>/<page>.{ref,kakuna}.png.
const dist = referenceDist()
test.skip(!dist, 'set KAKUNA_E2E_REF_DIST to the reference UI dist folder')
test.setTimeout(300_000)

async function capture(page: Page, dir: string, name: string) {
	await page.waitForLoadState('networkidle').catch(() => {})
	await page.waitForTimeout(500)
	await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true })
}

async function openDialog(page: Page, row: RegExp) {
	await page.getByRole('button', { name: row }).first().click({ timeout: 5000 })
	await page.getByRole('dialog').waitFor()
}

for (const label of ['ref', 'kakuna'] as const) {
	test.describe(label, () => {
		test.beforeEach(async ({ context }) => {
			if (label === 'ref') await useReferenceUi(context, dist!)
		})

		test('account pages', async ({ page }, info) => {
			const dir = `e2e/.compare/${info.project.name}`
			mkdirSync(dir, { recursive: true })
			await page.goto('/account')
			await capture(page, dir, `entry.${label}`)
			await page.goto('/account/sign-in')
			await capture(page, dir, `sign-in.${label}`)
			await page.goto('/account/sign-up')
			await capture(page, dir, `sign-up.${label}`)
			await page.goto('/account/reset-password')
			await capture(page, dir, `reset-password.${label}`)
			await page.goto('/account/u/nobody.example/nothing')
			await capture(page, dir, `not-found.${label}`)

			await signInToAccount(page, accounts.brisk.handle)
			const base = `/account/u/${accounts.brisk.handle}`
			for (const sub of ['', 'manage', 'devices', 'apps', 'about']) {
				await page.goto(`${base}${sub ? `/${sub}` : ''}`)
				await capture(page, dir, `${sub || 'home'}.${label}`)
			}

			await page.goto(`${base}/manage`)
			for (const [name, row] of [
				['dialog-email', /email address/i],
				['dialog-handle', /username/i],
				['dialog-password', /^password/i],
				['dialog-2fa', /two-factor/i],
				['dialog-deactivate', /deactivate/i],
				['dialog-delete', /delete account/i],
			] as const) {
				await openDialog(page, row).catch(() => {})
				await capture(page, dir, `${name}.${label}`)
				await page.keyboard.press('Escape')
				await page.waitForTimeout(200)
			}

			// The account menu sits at the foot of the sidebar. On phones the sidebar is a sheet, opened from the home page.
			await page.goto(base)
			if (info.project.name.endsWith('phone')) {
				await page.locator('[data-slot=sidebar-trigger]').click({ timeout: 5000 })
				await page.getByRole('dialog').waitFor({ timeout: 5000 })
				await capture(page, dir, `sidebar-sheet.${label}`)
			}
			{
				await page.locator('[data-slot=sidebar-footer] button:visible').last().click({ timeout: 5000 })
				await page.getByRole('menu').waitFor({ timeout: 5000 })
				await capture(page, dir, `account-menu.${label}`)
				await page.keyboard.press('Escape')
			}
		})

		test('authorization pages', async ({ page }, info) => {
			const dir = `e2e/.compare/${info.project.name}`
			mkdirSync(dir, { recursive: true })
			await page.context().clearCookies({ domain: 'kakuna.atmos.internal' })
			await startAuthorization(page, accounts.brisk.did)
			await capture(page, dir, `authorize-sign-in.${label}`)
			await page.locator('input[type=password]').fill(PASSWORD)
			await page.getByRole('button', { name: /^sign in$/i }).click()
			await page.waitForTimeout(1500)
			await capture(page, dir, `authorize-consent.${label}`)

			await page.goto('/oauth/authorize?client_id=https%3A%2F%2Fnope.example%2Fclient.json&request_uri=urn%3Anope')
			await capture(page, dir, `error.${label}`)
		})
	})
}
