import { type Page, test as base, expect } from '@playwright/test'

// Each test gets a page that fails on any console error or CSP violation, and a screenshot helper that saves one image
// per project into e2e/.screens for review.
export const test = base.extend<{ watched: Page; shot: (name: string) => Promise<void> }>({
	watched: async ({ page }, use) => {
		const problems: string[] = []
		page.on('console', (msg) => {
			if (msg.type() === 'error') problems.push(msg.text())
		})
		page.on('pageerror', (err) => problems.push(err.message))
		await page.addInitScript(() => {
			document.addEventListener('securitypolicyviolation', (e) =>
				console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`),
			)
		})
		await use(page)
		// The server answers wrong passwords and codes with 4xx, which Chromium logs as a failed resource load.
		const real = problems.filter((p) => !/Failed to load resource: the server responded with a status of 4\d\d/.test(p))
		expect(real, 'console errors').toEqual([])
	},
	shot: async ({ page }, use, info) => {
		await use(async (name) => {
			await page.waitForLoadState('networkidle').catch(() => {})
			await page.screenshot({ path: `e2e/.screens/${info.project.name}/${name}.png`, fullPage: true })
		})
	},
})

export { expect }

export const PASSWORD = 'password'

/** The sandbox accounts the suite signs in as. They are created once by `atmos` and use the password above. */
export const accounts = {
	brisk: { handle: 'brisk-wren.kakuna.atmos.internal', did: 'did:plc:wbyef5fdjtcmalz3cd2jz3bq' },
	quiet: { handle: 'quiet-willow.kakuna.atmos.internal', did: 'did:plc:6hqazomllef2gw5eglfwsyfv' },
	idle: { handle: 'idle-valley.kakuna.atmos.internal', did: 'did:plc:khxtrnaale3zvtlrmvsdpup7' },
	bright: { handle: 'bright-flint.kakuna.atmos.internal', did: 'did:plc:zmiwvi2ykzsz4i66of7lusau' },
}

/** Signs in on /account/sign-in and waits for the account home. */
export async function signInToAccount(page: Page, handle: string, password = PASSWORD, origin = '') {
	await page.goto(`${origin}/account/sign-in`)
	const other = page.getByRole('button', { name: /another account|other account/i })
	if (await other.isVisible().catch(() => false)) await other.click()
	await page.getByRole('textbox', { name: /identifier|handle|username/i }).first().fill(handle)
	await page.locator('input[type=password]').fill(password)
	const remember = page.getByRole('checkbox', { name: /remember/i })
	if (await remember.isVisible().catch(() => false)) await remember.check()
	await page.getByRole('button', { name: /^sign in$/i }).click()
	await page.waitForURL(/\/account\/u\//)
}

/**
 * Starts an OAuth sign-in from the sandbox's Social app and waits for kakuna's authorization page. Kakuna handles do
 * not resolve from there, so the account is named by DID.
 */
export async function startAuthorization(page: Page, did: string) {
	await page.goto('https://social.atmos.internal')
	const dialog = page.getByRole('dialog', { name: /sign in to social/i })
	if (!(await dialog.isVisible({ timeout: 3000 }).catch(() => false))) {
		await page.getByRole('complementary').getByRole('button', { name: 'Sign in' }).click()
	}
	await dialog.getByRole('radio', { name: 'OAuth' }).click()
	await dialog.getByRole('combobox').fill(did)
	await dialog.getByRole('button', { name: 'Continue' }).click()
	await page.waitForURL(/kakuna\.atmos\.internal\/oauth\/authorize/)
}
