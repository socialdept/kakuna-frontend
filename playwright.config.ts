import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { defineConfig } from '@playwright/test'

// Runs against a kakuna in an atmos sandbox (https://kakuna.atmos.internal by default), in light and dark mode at
// phone and desktop widths. KAKUNA_E2E_CHROMIUM points at a Chromium build when the bundled one is not installed.
const base = process.env.KAKUNA_E2E_URL ?? 'https://kakuna.atmos.internal'
const fallback = `${homedir()}/Library/Caches/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-mac-x64/chrome-headless-shell`
const executablePath = process.env.KAKUNA_E2E_CHROMIUM ?? (existsSync(fallback) ? fallback : undefined)

const sizes = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 900 } } as const
const schemes = ['light', 'dark'] as const

export default defineConfig({
	testDir: './e2e',
	outputDir: './e2e/.results',
	fullyParallel: false,
	workers: 1,
	retries: 0,
	timeout: 60_000,
	reporter: [['list']],
	use: {
		baseURL: base,
		ignoreHTTPSErrors: true,
		launchOptions: executablePath ? { executablePath } : {},
		trace: 'retain-on-failure',
	},
	projects: schemes.flatMap((colorScheme) =>
		Object.entries(sizes).map(([size, viewport]) => ({
			name: `${colorScheme}-${size}`,
			use: { colorScheme, viewport, hasTouch: size === 'phone' },
		})),
	),
})
