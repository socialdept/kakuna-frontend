import './app.css'

import { mount } from 'svelte'
import { hydration } from '$lib/hydration'
import Account from './pages/account.svelte'

const forcedIdentifier = new URL(window.location.href).searchParams.get('login_hint') || undefined

mount(Account, {
	target: document.getElementById('root')!,
	props: {
		customization: hydration.__customizationData ?? {},
		sessions: hydration.__deviceSessions ?? [],
		forcedIdentifier,
	},
})
