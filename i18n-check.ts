// Lists the messages the pages use, by scanning src for t('…'), msg('…') and <Trans message="…">. Messages the
// reference's catalogs do not have belong in kakuna.po. With --write, missing ones are added to every kakuna.po (the
// English one with its text, the others empty) and ones no page uses any more are removed.
// Exits 1 when a kakuna message is untranslated in any language.
import { readFileSync, writeFileSync } from 'node:fs'
import { globSync } from 'node:fs'
import { parsePo, type PoEntry } from './po-catalog'

const LOCALES = ['en', 'es', 'fr', 'ja', 'ko', 'ro', 'sv']
const write = process.argv.includes('--write')

const patterns = [
	/\b(?:t|msg)\(\s*'((?:[^'\\]|\\.)*)'/g,
	/\b(?:t|msg)\(\s*"((?:[^"\\]|\\.)*)"/g,
	/\b(?:t|msg)\(\s*`((?:[^`\\$]|\\.)*)`/g,
	/<Trans\b[^>]*?\smessage=(?:"([^"]*)"|'([^']*)'|\{'((?:[^'\\]|\\.)*)'\}|\{"((?:[^"\\]|\\.)*)"\}|\{`((?:[^`\\$]|\\.)*)`\})/g,
]
const unescape = (s: string) => s.replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, '\n')

const used = new Map<string, Set<string>>()
const total = new Map<string, number>()
for (const file of globSync('src/**/*.{svelte,ts}')) {
	if (file.includes('/debug/') || file.endsWith('.d.ts')) continue
	const source = readFileSync(file, 'utf8')
	for (const re of patterns) {
		for (const m of source.matchAll(re)) {
			const text = unescape(m.slice(1).find((g) => g !== undefined) ?? '')
			if (!text) continue
			total.set(text, (total.get(text) ?? 0) + 1)
			if (!used.has(text)) used.set(text, new Set())
			used.get(text)!.add(file.replace(/^src\//, 'src/'))
		}
	}
}

// t('…', values, 'context') calls, for messages the reference lists under a msgctxt.
const contexts = new Map<string, Set<string>>()
const contextUses = new Map<string, number>()
const withContext = /\bt\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*(?:undefined|\{[^{}]*\}|[\w.]+)\s*,\s*'([^']+)'\s*\)/g
for (const file of globSync('src/**/*.{svelte,ts}')) {
	for (const m of readFileSync(file, 'utf8').matchAll(withContext)) {
		const text = unescape(m[1])
		if (!contexts.has(text)) contexts.set(text, new Set())
		contexts.get(text)!.add(m[2])
		contextUses.set(text, (contextUses.get(text) ?? 0) + 1)
	}
}

const referenceEntries = parsePo(readFileSync('src/locales/en/messages.po', 'utf8'))
const contextFree = new Set(referenceEntries.filter((e) => !e.context).map((e) => e.id))
// A use without a context matches only a reference entry without one. Others are kakuna's own messages, even when
// the reference has the same words under a context ("Name" in the 2FA form is not the "Name" of an error).
const plainUse = (id: string) => (total.get(id) ?? 0) > (contextUses.get(id) ?? 0)
const ours = [...used.keys()].filter((id) => plainUse(id) && !contextFree.has(id)).sort()

let contextless = 0
for (const id of ours) {
	const wanted = referenceEntries.filter((e) => e.id === id).map((e) => JSON.stringify(e.context))
	if (wanted.length) console.log(`kakuna's own, the reference has it only under ${wanted.join(' or ')}: ${JSON.stringify(id)} in ${[...used.get(id)!].join(', ')}`)
}
for (const [id, given] of contexts) {
	if (!referenceEntries.some((e) => e.id === id && e.context && given.has(e.context))) {
		contextless++
		console.log(`no reference entry for ${JSON.stringify(id)} with context ${[...given].map((c) => JSON.stringify(c)).join(', ')}`)
	}
}

const quote = (s: string) => JSON.stringify(s)
function render(locale: string, entries: PoEntry[]): string {
	const header = `msgid ""\nmsgstr ""\n"Content-Type: text/plain; charset=utf-8\\n"\n"Language: ${locale}\\n"\n`
	return [
		header,
		...entries.map((e) => `${e.references.map((r) => `#: ${r}\n`).join('')}msgid ${quote(e.id)}\nmsgstr ${quote(e.translation)}\n`),
	].join('\n')
}

let untranslated = 0
for (const locale of LOCALES) {
	const path = `src/locales/${locale}/kakuna.po`
	const existing = new Map(parsePo(readFileSync(path, 'utf8')).map((e) => [e.id, e]))
	const entries: PoEntry[] = ours.map((id) => ({
		id,
		translation: existing.get(id)?.translation || (locale === 'en' ? id : ''),
		references: [...used.get(id)!].sort(),
	}))
	const missing = entries.filter((e) => !e.translation)
	const stale = [...existing.keys()].filter((id) => !ours.includes(id))
	if (missing.length) {
		untranslated += missing.length
		console.log(`${locale}: ${missing.length} untranslated`)
		if (!write) for (const e of missing) console.log(`  ${quote(e.id)}`)
	}
	if (stale.length) console.log(`${locale}: ${stale.length} no longer used${write ? ', removed' : ''}`)
	if (write) writeFileSync(path, render(locale, entries))
}
// fills.po holds a translation for every reference entry the language's own catalog leaves empty, keyed the same way
// (msgctxt and msgid), so messages.po stays the reference's file.
const key = (e: PoEntry) => `${e.context ?? ''}\u0004${e.id}`
function renderFills(locale: string, entries: PoEntry[]): string {
	const header = `msgid ""\nmsgstr ""\n"Content-Type: text/plain; charset=utf-8\\n"\n"Language: ${locale}\\n"\n`
	return [
		header,
		...entries.map(
			(e) =>
				`${(e.notes ?? []).map((n) => `#. ${n}\n`).join('')}${e.references.map((r) => `#: ${r}\n`).join('')}${
					e.context ? `msgctxt ${quote(e.context)}\n` : ''
				}msgid ${quote(e.id)}\nmsgstr ${quote(e.translation)}\n`,
		),
	].join('\n')
}
for (const locale of LOCALES.filter((l) => l !== 'en')) {
	const path = `src/locales/${locale}/fills.po`
	let existing = new Map<string, PoEntry>()
	try {
		existing = new Map(parsePo(readFileSync(path, 'utf8')).map((e) => [key(e), e]))
	} catch {}
	const gaps = parsePo(readFileSync(`src/locales/${locale}/messages.po`, 'utf8')).filter((e) => !e.translation)
	const entries = gaps.map((e) => ({ ...e, translation: existing.get(key(e))?.translation ?? '' }))
	const missing = entries.filter((e) => !e.translation)
	if (missing.length) {
		untranslated += missing.length
		console.log(`${locale}: ${missing.length} reference messages untranslated in fills.po`)
	}
	if (write) writeFileSync(path, renderFills(locale, entries))
}

console.log(`${used.size} messages in use, ${used.size - ours.length} from the reference, ${ours.length} kakuna's own`)
process.exit(untranslated || contextless ? 1 : 0)
