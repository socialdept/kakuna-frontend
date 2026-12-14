import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { BrowserContext } from '@playwright/test'

// Swaps kakuna's Svelte pages for the reference UI (@atproto/oauth-provider-ui) on the same server, so the two can be
// compared on identical data. KAKUNA_E2E_REF_DIST is the reference package's dist folder (its bundle-manifest.json,
// entries and stylesheet), for example copied out of the pinned reference PDS image.
const ASSETS = '/@atproto/oauth-provider/~assets/'

export function referenceDist(): string | undefined {
	const dir = process.env.KAKUNA_E2E_REF_DIST
	return dir && existsSync(join(dir, 'bundle-manifest.json')) ? dir : undefined
}

export async function useReferenceUi(context: BrowserContext, dir: string) {
	const manifest = JSON.parse(readFileSync(join(dir, 'bundle-manifest.json'), 'utf8')) as Record<
		string,
		{ type: string; isEntry?: boolean; name?: string }
	>
	const entries = new Map(Object.entries(manifest).filter(([, v]) => v.isEntry).map(([file, v]) => [v.name!, file]))
	const css = Object.keys(manifest).filter((f) => f.endsWith('.css'))

	await context.route('**/*', async (route) => {
		const request = route.request()
		const url = new URL(request.url())
		if (!url.hostname.startsWith('kakuna.')) return route.fallback()

		if (url.pathname.startsWith(ASSETS)) {
			const file = join(dir, url.pathname.slice(ASSETS.length))
			if (existsSync(file)) {
				const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'application/javascript' : undefined
				return route.fulfill({ path: file, contentType: type })
			}
			return route.fallback()
		}

		if (request.resourceType() !== 'document') return route.fallback()
		// route.fetch does not send the browser's fetch metadata, which the server requires on page loads.
		const response = await route.fetch({
			headers: {
				...request.headers(),
				'sec-fetch-mode': 'navigate',
				'sec-fetch-dest': 'document',
				'sec-fetch-site': request.headers()['referer'] ? 'same-origin' : 'none',
			},
		})
		const headers = { ...response.headers() }
		delete headers['content-security-policy']
		let html = await response.text()
		html = html.replace(new RegExp(`<link rel="stylesheet" href="${ASSETS}[^"]+\\.css" ?/?>\\s*`, 'g'), '')
		html = html.replace(/<script type="module" src="[^"]*\/([a-z-]+-page)-[^"/]+\.js"><\/script>/, (whole, name: string) => {
			const entry = entries.get(name)
			if (!entry) return whole
			const links = css.map((f) => `<link rel="stylesheet" href="${ASSETS}${f}" />`).join('')
			return `${links}<script type="module" src="${ASSETS}${entry}"></script>`
		})
		return route.fulfill({ response, headers, body: html })
	})
}
