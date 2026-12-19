import { createHash } from 'node:crypto'
import path from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { type Plugin, defineConfig } from 'vite'
import { poCatalogs } from './po-catalog'

// The version of kakuna's frontend contract these pages are built for. The PDS refuses the build when it speaks another.
const KAKUNA_CONTRACT = 1

// The PDS serves these files the way it serves the reference UI, from a bundle-manifest.json in the same shape as
// @atproto/oauth-provider-ui's: every file by name, with its type, mime type, sha256 and, for chunks, whether it is a
// page's entry. kakuna-frontend.json beside it names the contract version.
function bundleManifest(): Plugin {
	return {
		name: 'kakuna-bundle-manifest',
		generateBundle(_, bundle) {
			const manifest: Record<string, object> = {}
			const sha256 = (data: string | Uint8Array) => createHash('sha256').update(data).digest('base64')
			for (const [name, file] of Object.entries(bundle)) {
				if (file.type === 'chunk') {
					manifest[name] = {
						type: 'chunk',
						mime: 'application/javascript',
						sha256: sha256(file.code),
						dynamicImports: file.dynamicImports,
						isDynamicEntry: file.isDynamicEntry,
						isEntry: file.isEntry,
						name: file.name,
					}
				} else if (name.endsWith('.css')) {
					manifest[name] = { type: 'asset', mime: 'text/css', sha256: sha256(file.source) }
				}
			}
			this.emitFile({ type: 'asset', fileName: 'bundle-manifest.json', source: JSON.stringify(manifest, null, 2) })
			this.emitFile({ type: 'asset', fileName: 'kakuna-frontend.json', source: JSON.stringify({ contract: KAKUNA_CONTRACT }) + '\n' })
		},
	}
}

export default defineConfig({
	// A relative base resolves lazily loaded chunks, such as a language's catalog, next to the page's own script.
	base: './',
	plugins: [tailwindcss(), svelte(), poCatalogs(), bundleManifest()],
	resolve: { alias: { $lib: path.resolve('./src/lib') } },
	build: {
		outDir: 'dist',
		emptyOutDir: true,
		assetsDir: '',
		sourcemap: false,
		rollupOptions: {
			input: {
				'authorization-page': 'src/authorization-page.ts',
				'account-page': 'src/account-page.ts',
				'error-page': 'src/error-page.ts',
				'cookie-error-page': 'src/cookie-error-page.ts',
			},
			output: { entryFileNames: '[name]-[hash].js', chunkFileNames: '[name]-[hash].js', assetFileNames: '[name]-[hash][extname]' },
		},
	},
})
