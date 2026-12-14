import './app.css'

import { mount } from 'svelte'
import { hydration } from '$lib/hydration'
import CookieErrorPage from './pages/cookie-error.svelte'

mount(CookieErrorPage, {
	target: document.getElementById('root')!,
	props: { customization: hydration.__customizationData ?? {}, continueUrl: hydration.__continueUrl ?? location.href },
})
