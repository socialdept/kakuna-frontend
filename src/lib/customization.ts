import { getContext, setContext } from 'svelte'
import type { CustomizationData } from '@atproto/oauth-provider-api'

const key = Symbol('customization')

export function setCustomization(value: CustomizationData) {
	setContext(key, value)
}

export function getCustomization(): CustomizationData {
	return getContext<CustomizationData>(key) ?? {}
}
