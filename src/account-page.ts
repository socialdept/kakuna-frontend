import './app.css'

import { mount } from 'svelte'
import { hydration } from '$lib/hydration'
import Placeholder from './pages/placeholder.svelte'

mount(Placeholder, {
	target: document.getElementById('root')!,
	props: { customization: hydration.__customizationData ?? {}, title: 'My Atmosphere Account' },
})
