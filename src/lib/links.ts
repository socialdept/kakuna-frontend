import type { LinkDefinition, MultiLangString } from '@atproto/oauth-provider-api'

// The reference's LinkTitle and ShortLinkTitle, in English until its catalogs are ported.

function langString(value: string | MultiLangString | undefined): string | undefined {
	if (!value) return undefined
	if (typeof value === 'string') return value
	return value['en'] || Object.values(value).find(Boolean)
}

export function linkTitle(link: LinkDefinition): string | undefined {
	const title = langString(link.title)
	if (title) return title
	if (link.rel === 'canonical') return 'Home'
	if (link.rel === 'privacy-policy') return 'Privacy Policy'
	if (link.rel === 'terms-of-service') return 'Terms of Service'
	if (link.rel === 'help') return 'Support'
	return undefined
}

export function shortLinkTitle(link: LinkDefinition): string | undefined {
	switch (link.rel) {
		case 'canonical':
			return 'Home'
		case 'terms-of-service':
			return 'Terms'
		case 'privacy-policy':
			return 'Privacy'
		case 'help':
			return 'Support'
		default:
			return linkTitle(link)
	}
}
