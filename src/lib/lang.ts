// Ported from @atproto/oauth-provider-ui (MIT): lib/lang.ts and the LangString and LangProp components. The pages are
// in English, so the locale is always 'en'.
import type { MultiLangString } from '@atproto/oauth-provider-api'

type LangStringValue = undefined | null | string | Record<string, string | undefined>

/** The string for the locale, or the fallback. Plain strings are English by convention. */
export function getLangString(value: LangStringValue, locale: string, fallback?: string): string | undefined {
	switch (typeof value) {
		case 'string':
			if (locale === 'en' || locale.startsWith('en-')) return value
			break
		case 'object': {
			if (value === null) break
			const localeMatch = value[locale]
			if (typeof localeMatch === 'string') return localeMatch
			const lang = locale.split('-')[0]
			const langMatch = value[lang]
			if (typeof langMatch === 'string') return langMatch
			for (const k in value) {
				if (k.startsWith(`${lang}-`)) {
					const countryMatch = value[k]
					if (typeof countryMatch === 'string') return countryMatch
				}
			}
		}
	}
	return fallback
}

/** The reference's LangString: the matching string, else the fallback, else the English or any string. */
export function langString(value?: string | MultiLangString, fallback?: string | null): string | undefined {
	return (
		getLangString(value, 'en') ||
		fallback ||
		(typeof value === 'object' ? value['en'] || Object.values(value).find(Boolean) : value) ||
		undefined
	)
}

/** The reference's LangProp: `object[property]`, preferring its `property:lang` translations. */
export function langProp<P extends string>(
	object: ({ [K in P]?: string } & { [K in `${P}:lang`]?: MultiLangString }) | undefined,
	property: P,
	fallback?: string | null,
): string | undefined {
	if (!object) return fallback ?? undefined
	const o = object as Record<string, unknown>
	return langString(o[`${property}:lang`] as MultiLangString | undefined, (o[property] as string | undefined) ?? fallback)
}
