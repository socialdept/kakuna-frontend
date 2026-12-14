import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const PAGES = ['authorization-page', 'account-page', 'error-page', 'cookie-error-page'] as const

/** What is wrong with a frontend's build folder, as kakuna would read it. Empty when kakuna can serve it. */
export function checkBuild(dir: string): string[] {
	const problems: string[] = []
	const path = join(dir, 'bundle-manifest.json')
	if (!existsSync(path)) return [`${dir} has no bundle-manifest.json`]
	let manifest: Record<string, { type?: string; name?: string; isEntry?: boolean; mime?: string }>
	try {
		manifest = JSON.parse(readFileSync(path, 'utf8'))
	} catch (err) {
		return [`bundle-manifest.json is not JSON: ${(err as Error).message}`]
	}
	for (const [name, asset] of Object.entries(manifest)) {
		if (name.includes('/') || name.startsWith('.')) problems.push(`the manifest names a file outside the folder: ${name}`)
		else if (!existsSync(join(dir, name))) problems.push(`the manifest names ${name}, which is not in the folder`)
		if (name.endsWith('.css') && asset.mime !== 'text/css') problems.push(`${name} needs "mime": "text/css" to be loaded`)
	}
	const entries = Object.values(manifest).filter((a) => a.type === 'chunk' && a.isEntry).map((a) => a.name)
	for (const page of PAGES) {
		if (!entries.includes(page)) problems.push(`no entry chunk named ${page}`)
	}
	// Chunks are fetched next to the page's script, under kakuna's asset path. Vite's default base points them at /assets.
	for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
		if (/["'`]\/assets\//.test(readFileSync(join(dir, file), 'utf8'))) {
			problems.push(`${file} loads files from /assets/, which kakuna does not serve. Build with base: './'`)
		}
	}
	return problems
}

if (import.meta.main) {
	const dir = process.argv[2]
	if (!dir) {
		console.error('usage: bun conformance/build.ts <build folder>')
		process.exit(2)
	}
	const problems = checkBuild(dir)
	for (const p of problems) console.log(`✗ ${p}`)
	if (problems.length === 0) console.log(`${dir} can be served by kakuna.`)
	process.exit(problems.length ? 1 : 0)
}
