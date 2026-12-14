import { getContext, setContext } from 'svelte'

// A small history router for the account pages, which the reference runs on TanStack Router. Paths are matched by
// pages/account.svelte. Links are plain <a href> elements: clicks on same-origin /account links are taken over.
export class Router {
	path = $state(window.location.pathname)
	search = $state(new URLSearchParams(window.location.search))

	constructor() {
		window.addEventListener('popstate', () => this.#sync())
		document.addEventListener('click', (event) => {
			if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
			const a = (event.target as Element | null)?.closest('a')
			if (!a || a.target || a.hasAttribute('download')) return
			const url = new URL(a.href, window.location.href)
			if (url.origin !== window.location.origin || !url.pathname.startsWith('/account')) return
			event.preventDefault()
			this.navigate(url.pathname + url.search + url.hash)
		})
	}

	navigate = (to: string, { replace = false }: { replace?: boolean } = {}) => {
		const url = new URL(to, window.location.href)
		const target = url.pathname + url.search + url.hash
		if (target === window.location.pathname + window.location.search + window.location.hash) return
		if (replace) window.history.replaceState(null, '', target)
		else window.history.pushState(null, '', target)
		this.#sync()
		if (!replace) window.scrollTo(0, 0)
	}

	#sync() {
		this.path = window.location.pathname
		this.search = new URLSearchParams(window.location.search)
	}
}

/** The account page an account's URL names: `/account/u/<handle or did>`. */
export function accountPath(account: { did: string; handle?: string }, sub = ''): string {
	return `/account/u/${encodeURIComponent(account.handle || account.did)}${sub ? `/${sub}` : ''}`
}

const key = Symbol('router')
export const setRouter = (r: Router) => setContext(key, r)
export const getRouter = (): Router => getContext<Router>(key)
