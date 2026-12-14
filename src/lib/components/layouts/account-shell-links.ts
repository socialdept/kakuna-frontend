import type HouseIcon from '@lucide/svelte/icons/house'
import { getContext, setContext } from 'svelte'

export type AccountShellLink = {
	href: string
	title: string
	description?: string
	Icon?: typeof HouseIcon
}

const key = Symbol('account-shell-links')

// The reference's useAccountShellLinks: the shell's navigation entries, for pages that list them as content. The
// account home lists them as a directory. The context holds a getter, so a handle change reaches the links.
export const setAccountShellLinks = (links: () => readonly AccountShellLink[]) => setContext(key, links)
export const getAccountShellLinks = (): (() => readonly AccountShellLink[]) =>
	getContext<() => readonly AccountShellLink[]>(key) ?? (() => [])

/** Whether a link is the page being shown. Trailing slashes are ignored, and the account home is matched exactly. */
export function isCurrentPath(href: string, path: string): boolean {
	const trim = (p: string) => p.replace(/\/+$/, '') || '/'
	return trim(href) === trim(path)
}
