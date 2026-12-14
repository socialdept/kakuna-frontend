import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { defineConfig, devices } from '@playwright/test'
import { baseURL } from './server'

// The conformance suite: every flow kakuna's pages have, run through a frontend's driver. See README.md.
const fallback = `${homedir()}/Library/Caches/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-mac-x64/chrome-headless-shell`
const executablePath = process.env.KAKUNA_E2E_CHROMIUM ?? (existsSync(fallback) ? fallback : undefined)

export default defineConfig({
	testDir: '.',
	testMatch: '*.spec.ts',
	outputDir: './.results',
	workers: 1,
	retries: 0,
	timeout: 60_000,
	reporter: [['list']],
	use: {
		baseURL,
		ignoreHTTPSErrors: true,
		launchOptions: executablePath ? { executablePath } : {},
		trace: 'retain-on-failure',
	},
	projects: [
		{ name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
		{ name: 'phone', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
	],
})
