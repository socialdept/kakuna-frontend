import { mkdirSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { accounts, signInToAccount, test } from './fixtures'

// Captures each account page on the reference PDS and on kakuna, for a side-by-side check. Runs only with
// KAKUNA_E2E_COMPARE=1. The images go to e2e/.compare/<project>/<page>.{ref,kakuna}.png.
const REF = process.env.KAKUNA_E2E_REF_URL ?? 'https://pds.atmos.internal'
const KAKUNA = process.env.KAKUNA_E2E_URL ?? 'https://kakuna.atmos.internal'
const refAccount = process.env.KAKUNA_E2E_REF_HANDLE ?? 'brisk-wren.test'

test.skip(!process.env.KAKUNA_E2E_COMPARE, 'set KAKUNA_E2E_COMPARE=1')

const pages = ['', 'manage', 'devices', 'apps', 'about'] as const

async function capture(page: Page, dir: string, name: string) {
	await page.waitForLoadState('networkidle').catch(() => {})
	await page.waitForTimeout(400)
	await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true })
}

for (const [label, origin, handle] of [
	['ref', REF, refAccount],
	['kakuna', KAKUNA, accounts.brisk.handle],
] as const) {
	test(`capture ${label}`, async ({ browser }, info) => {
		const dir = `e2e/.compare/${info.project.name}`
		mkdirSync(dir, { recursive: true })
		const context = await browser.newContext(info.project.use)
		const page = await context.newPage()
		await page.goto(`${origin}/account`)
		await capture(page, dir, `entry.${label}`)
		await page.goto(`${origin}/account/sign-in`)
		await capture(page, dir, `sign-in.${label}`)
		await signInToAccount(page, handle, undefined, origin)
		for (const sub of pages) {
			await page.goto(`${origin}/account/u/${handle}${sub ? `/${sub}` : ''}`)
			await capture(page, dir, `${sub || 'home'}.${label}`)
		}
		await context.close()
	})
}
