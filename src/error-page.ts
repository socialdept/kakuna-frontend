import './app.css'

import { mount } from 'svelte'
import { parseApiErrorPayload } from '$lib/api'
import { hydration } from '$lib/hydration'
import { initLocale } from '$lib/i18n.svelte'
import ErrorPage from './pages/error.svelte'

// The error data becomes an error instance when it has the shape of an API error response, so the ErrorView shows
// the right details and message for known errors.
const { __errorStatus: status = 500, __errorData: data } = hydration
const error = parseApiErrorPayload(status, new Headers(), data as Parameters<typeof parseApiErrorPayload>[2])

// The pages wait for the user's language to load, as the reference's LocaleProvider does, so English never flashes.
await initLocale()

mount(ErrorPage, {
	target: document.getElementById('root')!,
	props: { customization: hydration.__customizationData ?? {}, error: error ?? data },
})
