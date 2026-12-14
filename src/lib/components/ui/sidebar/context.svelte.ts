import { getContext, setContext } from 'svelte'

// The reference's sidebar state (shadcn): expanded or collapsed on desktop, a sheet on phones, Cmd or Ctrl+B to
// toggle, and the desktop state kept in a cookie for a week.
export const SIDEBAR_COOKIE_NAME = 'sidebar_state'
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
export const SIDEBAR_WIDTH = '16rem'
export const SIDEBAR_WIDTH_MOBILE = '18rem'
export const SIDEBAR_WIDTH_ICON = '3rem'
export const SIDEBAR_KEYBOARD_SHORTCUT = 'b'

// Must equal Tailwind's md breakpoint (48rem), which the sidebar's md: classes use.
const MOBILE_BREAKPOINT = 768

export class SidebarState {
	open = $state(true)
	openMobile = $state(false)
	isMobile = $state(false)

	constructor(defaultOpen = true) {
		this.open = defaultOpen
		const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
		this.isMobile = window.innerWidth < MOBILE_BREAKPOINT
		mql.addEventListener('change', () => {
			this.isMobile = window.innerWidth < MOBILE_BREAKPOINT
		})
	}

	get state(): 'expanded' | 'collapsed' {
		return this.open ? 'expanded' : 'collapsed'
	}

	setOpen = (value: boolean) => {
		this.open = value
		document.cookie = `${SIDEBAR_COOKIE_NAME}=${value}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
	}

	setOpenMobile = (value: boolean) => {
		this.openMobile = value
	}

	toggle = () => (this.isMobile ? this.setOpenMobile(!this.openMobile) : this.setOpen(!this.open))
}

const key = Symbol('sidebar')
export const setSidebar = (s: SidebarState) => setContext(key, s)
export function useSidebar(): SidebarState {
	const s = getContext<SidebarState | undefined>(key)
	if (!s) throw new Error('useSidebar must be used within a SidebarProvider.')
	return s
}
