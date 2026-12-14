import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { BrowserContext } from '@playwright/test'
import { useFrontend } from '../conformance/server'

// Swaps kakuna's Svelte pages for the reference UI (@atproto/oauth-provider-ui) on the same server, so the two can be
// compared on identical data. KAKUNA_E2E_REF_DIST is the reference package's dist folder (its bundle-manifest.json,
// entries and stylesheet), for example copied out of the pinned reference PDS image.
export function referenceDist(): string | undefined {
	const dir = process.env.KAKUNA_E2E_REF_DIST
	return dir && existsSync(join(dir, 'bundle-manifest.json')) ? dir : undefined
}

export async function useReferenceUi(context: BrowserContext, dir: string) {
	await useFrontend(context, dir)
}
