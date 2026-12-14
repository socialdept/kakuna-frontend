import type { LinkDefinition } from '@atproto/oauth-provider-api'
import { t, getLocale } from './i18n.svelte'
import { getLangString } from './lang'

// The reference's LinkTitle and ShortLinkTitle.

export function linkTitle(link: LinkDefinition): string | undefined {
	const title = getLangString(link.title, getLocale())
	if (title) return title
	if (link.rel === 'canonical') return t('Home')
	if (link.rel === 'privacy-policy') return t('Privacy Policy')
	if (link.rel === 'terms-of-service') return t('Terms of Service')
	if (link.rel === 'help') return t('Support')
	if (typeof link.title === 'object') return link.title['en'] || Object.values(link.title).find(Boolean)
	return link.title
}

export function shortLinkTitle(link: LinkDefinition): string | undefined {
	switch (link.rel) {
		case 'canonical':
			return t('Home')
		case 'terms-of-service':
			return t('Terms')
		case 'privacy-policy':
			return t('Privacy')
		case 'help':
			return t('Support')
		default:
			return linkTitle(link)
	}
}
