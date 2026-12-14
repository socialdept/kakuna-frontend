import './app.css'

import { mount } from 'svelte'
import { hydration } from '$lib/hydration'
import { initLocale } from '$lib/i18n.svelte'
import Account from './pages/account.svelte'

// The reference's popup and webview embedding (marked experimental there): with login_hint the page is held to that
// account, and with redirect_uri and nonce, or display=popup, the app is told when the user is done.
const { searchParams } = new URL(window.location.href)
const forcedIdentifier = searchParams.get('login_hint') || undefined
const nonce = searchParams.get('nonce') || undefined
const callbackUrl = searchParams.get('redirect_uri') || undefined
const isPopup = searchParams.get('display') === 'popup'

const leave = forcedIdentifier
	? callbackUrl && nonce
		? () => {
				const url = new URL(callbackUrl)
				url.searchParams.set('nonce', nonce)
				window.location.href = url.toString()
			}
		: isPopup
			? () => {
					window.opener?.postMessage({ nonce, event: 'done' }, '*')
					window.postMessage({ nonce, event: 'done' }, '*')
					window.close()
				}
			: undefined
	: undefined

// The pages wait for the user's language to load, as the reference's LocaleProvider does, so English never flashes.
await initLocale()

mount(Account, {
	target: document.getElementById('root')!,
	props: {
		customization: hydration.__customizationData ?? {},
		sessions: hydration.__deviceSessions ?? [],
		forcedIdentifier,
		isPopup,
		leave,
	},
})
