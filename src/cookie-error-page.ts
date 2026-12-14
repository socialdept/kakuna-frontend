import './app.css'

import { mount } from 'svelte'
import { hydration } from '$lib/hydration'
import { initLocale } from '$lib/i18n.svelte'
import CookieErrorPage from './pages/cookie-error.svelte'

// The pages wait for the user's language to load, as the reference's LocaleProvider does, so English never flashes.
await initLocale()

mount(CookieErrorPage, {
	target: document.getElementById('root')!,
	props: { customization: hydration.__customizationData ?? {}, continueUrl: hydration.__continueUrl ?? location.href },
})
