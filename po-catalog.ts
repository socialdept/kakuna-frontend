// Parses the PO catalogs in src/locales and compiles them the way `lingui compile` does: each message keyed by
// Lingui's hash of its English text, the translation compiled to Lingui's message format. An empty translation is
// left out, so the English one is used.
import { compileMessage } from '@lingui/message-utils/compileMessage'
import { generateMessageId } from '@lingui/message-utils/generateMessageId'
import type { Plugin } from 'vite'

export type PoEntry = { context?: string; id: string; translation: string; references: string[]; notes?: string[] }

const unquote = (line: string) =>
	JSON.parse(line.trim().replace(/\\(?!["\\/bfnrtu])/g, '\\\\')) as string

/** The entries of a PO file, without its header. */
export function parsePo(source: string): PoEntry[] {
	const entries: PoEntry[] = []
	for (const block of source.split(/\r?\n\s*\r?\n/)) {
		const fields: Record<string, string> = {}
		const references: string[] = []
		const notes: string[] = []
		let field: string | undefined
		for (const line of block.split(/\r?\n/)) {
			if (line.startsWith('#:')) references.push(...line.slice(2).trim().split(/\s+/))
			if (line.startsWith('#.')) notes.push(line.slice(2).trim())
			if (line.startsWith('#')) continue
			const m = line.match(/^(msgctxt|msgid|msgstr)\s+(".*")\s*$/)
			if (m) {
				field = m[1]
				fields[field] = unquote(m[2])
			} else if (field && line.trim().startsWith('"')) {
				fields[field] += unquote(line)
			}
		}
		if (fields.msgid === undefined || fields.msgid === '') continue
		entries.push({ context: fields.msgctxt, id: fields.msgid, translation: fields.msgstr ?? '', references, notes })
	}
	return entries
}

export function compilePo(source: string) {
	const messages: Record<string, unknown> = {}
	for (const entry of parsePo(source)) {
		if (!entry.translation) continue
		messages[generateMessageId(entry.id, entry.context)] = compileMessage(entry.translation)
	}
	return messages
}

export function poCatalogs(): Plugin {
	return {
		name: 'kakuna-po-catalogs',
		transform(code, id) {
			if (!id.endsWith('.po')) return
			return { code: `export const messages = JSON.parse(${JSON.stringify(JSON.stringify(compilePo(code)))})`, map: null }
		},
	}
}
