import './app.css'

import { mount } from 'svelte'
import type { AuthorizeData } from '$lib/authorize-data'
import { hydration } from '$lib/hydration'
import Authorization from './pages/authorization.svelte'

const authorizeData = hydration.__authorizeData as AuthorizeData

// Keeps the request_uri in the address, so a refresh finds the same request.
const url = new URL(window.location.href)
if (url.pathname === '/oauth/authorize' && !url.searchParams.has('request_uri')) {
	url.search = ''
	url.searchParams.set('client_id', authorizeData.clientId)
	url.searchParams.set('request_uri', authorizeData.requestUri)
	window.history.replaceState(history.state, '', url.pathname + url.search + url.hash)
}

mount(Authorization, {
	target: document.getElementById('root')!,
	props: {
		customization: hydration.__customizationData ?? {},
		authorizeData,
		sessions: hydration.__sessions ?? [],
	},
})
