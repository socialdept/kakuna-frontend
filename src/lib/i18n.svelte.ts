// The reference's LocaleProvider and Lingui's `t`, for Svelte. A message is looked up by Lingui's hash of its English
// text, so the call for "Cancel" gets the translation the reference's catalogs hold for "Cancel". The reference catalogs are
// in src/locales/<locale>/messages.po and kakuna's own strings in kakuna.po.
import { I18n, type Messages } from '@lingui/core'
import { compileMessage } from '@lingui/message-utils/compileMessage'
import { generateMessageId } from '@lingui/message-utils/generateMessageId'
import { messages as enKakuna } from '../locales/en/kakuna.po'
import { messages as enReference } from '../locales/en/messages.po'

export const locales = {
	en: { name: 'English', flag: '🇺🇸' },
	es: { name: 'Español', flag: '🇪🇸' },
	fr: { name: 'Français', flag: '🇫🇷' },
	ja: { name: '日本語', flag: '🇯🇵' },
	ko: { name: '한국어', flag: '🇰🇷' },
	ro: { name: 'Română', flag: '🇷🇴' },
	sv: { name: 'svenska', flag: '🇸🇪' },
} as const satisfies Record<string, { name: string; flag?: string }>

export type Locale = keyof typeof locales

export function isLocale(v: unknown): v is Locale {
	return typeof v === 'string' && Object.hasOwn(locales, v)
}

export function asLocale(locale?: string): Locale | undefined {
	if (!locale) return undefined
	if (isLocale(locale)) return locale
	const lang = locale.split('-')[0]
	if (isLocale(lang)) return lang
	for (const key in locales) if (key.startsWith(`${lang}-`)) return key as Locale
	return undefined
}

export function detectLocale(userLocales: readonly string[] = []): Locale {
	for (const locale of [...userLocales, ...navigator.languages]) {
		const resolved = asLocale(locale)
		if (resolved) return resolved
	}
	return 'en'
}

const loaders: Record<Exclude<Locale, 'en'>, () => Promise<Messages[]>> = {
	es: () =>
		Promise.all([
			import('../locales/es/messages.po'),
			import('../locales/es/fills.po'),
			import('../locales/es/kakuna.po'),
		]).then(pick),
	fr: () =>
		Promise.all([
			import('../locales/fr/messages.po'),
			import('../locales/fr/fills.po'),
			import('../locales/fr/kakuna.po'),
		]).then(pick),
	ja: () =>
		Promise.all([
			import('../locales/ja/messages.po'),
			import('../locales/ja/fills.po'),
			import('../locales/ja/kakuna.po'),
		]).then(pick),
	ko: () =>
		Promise.all([
			import('../locales/ko/messages.po'),
			import('../locales/ko/fills.po'),
			import('../locales/ko/kakuna.po'),
		]).then(pick),
	ro: () =>
		Promise.all([
			import('../locales/ro/messages.po'),
			import('../locales/ro/fills.po'),
			import('../locales/ro/kakuna.po'),
		]).then(pick),
	sv: () =>
		Promise.all([
			import('../locales/sv/messages.po'),
			import('../locales/sv/fills.po'),
			import('../locales/sv/kakuna.po'),
		]).then(pick),
}
const pick = (modules: { messages: Messages }[]) => modules.map((m) => m.messages)

const english: Messages = { ...enReference, ...enKakuna }
const loaded = new Set<Locale>(['en'])
const i18n = new I18n({ locale: 'en', messages: { en: english } })
// Compiles the English text passed to `t` when a catalog has no entry for it.
i18n.setMessagesCompiler(compileMessage)

let current = $state<Locale>('en')
const ids = new Map<string, string>()

/** The current locale. Reading it in a template or effect re-runs it when the locale changes. */
export function getLocale(): Locale {
	return current
}

export async function setLocale(locale: Locale): Promise<void> {
	if (!isLocale(locale)) throw new TypeError(`"${locale}" is not an available locale`)
	if (!loaded.has(locale)) {
		try {
			const [reference, fills, kakuna] = await loaders[locale as Exclude<Locale, 'en'>]()
			// The English catalog fills what a language has not translated, as Lingui's fallback locale does.
			// fills.po translates what the reference's catalog for the language leaves empty.
			i18n.load(locale, { ...english, ...reference, ...fills, ...kakuna })
			loaded.add(locale)
		} catch (err) {
			console.error(`Failed to load locale "${locale}":`, err)
			return
		}
	}
	i18n.activate(locale, [locale, 'en'])
	current = locale
	document.documentElement.lang = locale
}

/** Picks the first locale the user prefers that a catalog exists for, and loads it. */
export function initLocale(userLocales?: readonly string[]): Promise<void> {
	return setLocale(detectLocale(userLocales))
}

export type Values = Record<string, unknown>

/**
 * The message in the current locale. `message` is the English text, with ICU placeholders such as `{name}`. `context`
 * is Lingui's msgctxt, for a message the reference catalogs list with one, such as "Later" in the "verify email" context.
 */
export function t(message: string, values?: Values, context?: string): string {
	void current
	const key = context ? `${context}\u001f${message}` : message
	let id = ids.get(key)
	if (id === undefined) {
		id = generateMessageId(message, context) as string
		ids.set(key, id)
	}
	return i18n._(id, values, { message })
}

/** For a message that names a value from an error or a list (Lingui's `_` with a descriptor). */
export function translate(descriptor: { message: string; values?: Values }): string {
	return t(descriptor.message, descriptor.values)
}

export function formatDate(value: Date | string | number, format?: Intl.DateTimeFormatOptions): string {
	void current
	return i18n.date(value instanceof Date ? value : new Date(value), format)
}

export type TransNode = string | { index: number; children: TransNode[] }

/** Splits a translated message on Lingui's numbered tags, `<0>text</0>` and `<1/>`, into a tree. */
export function parseTags(text: string): TransNode[] {
	const root: TransNode[] = []
	const stack: { index: number; children: TransNode[] }[] = []
	const re = /<(\/?)(\d+)(\/?)>/g
	let last = 0
	let m: RegExpExecArray | null
	const top = () => (stack.length ? stack[stack.length - 1].children : root)
	while ((m = re.exec(text))) {
		if (m.index > last) top().push(text.slice(last, m.index))
		last = re.lastIndex
		const index = Number(m[2])
		if (m[3]) top().push({ index, children: [] })
		else if (!m[1]) stack.push({ index, children: [] })
		else {
			const node = stack.pop()
			if (node) top().push(node)
		}
	}
	if (last < text.length) top().push(text.slice(last))
	while (stack.length) top().push(stack.pop()!)
	return root
}

/** Marks English text for translation where it is defined, for a `t(text)` call elsewhere. Returns it unchanged. */
export const msg = (message: string): string => message
