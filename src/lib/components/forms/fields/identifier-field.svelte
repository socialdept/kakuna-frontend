<script lang="ts">
	import AtSignIcon from '@lucide/svelte/icons/at-sign'
	import type { ComponentProps } from 'svelte'
	import { DOMAIN_LESS_IDENTIFIER_PATTERN, IDENTIFIER_PATTERN, normalizeIdentifier } from '$lib/form-patterns'
	import { t } from '$lib/i18n.svelte'
	import TextField from './text-field.svelte'

	// The reference's IdentifierField: a handle, an email address or a DID, normalized as it is typed (lowercase, no
	// leading "@"), and given the first user domain on blur and Enter when it is a bare name.
	let {
		domains = [],
		label,
		title,
		placeholder,
		readonly,
		...rest
	}: Omit<ComponentProps<typeof TextField>, 'type' | 'pattern'> & { domains?: readonly string[] } = $props()

	const normalize = (input: HTMLInputElement) => (input.value = normalizeIdentifier(input.value, domains))
</script>

<TextField
	{...rest}
	type="text"
	label={label ?? t('Username or Email')}
	title={title ?? t('Username or email address')}
	{readonly}
	pattern={`\\s*(?:${domains.length > 0 ? DOMAIN_LESS_IDENTIFIER_PATTERN : IDENTIFIER_PATTERN})\\s*`}
	placeholder={placeholder ?? (domains.length > 0 ? t('you{0}', { 0: domains[0] }) : t('alice@example.com'))}
	autocapitalize="none"
	autocorrect="off"
	autocomplete="username"
	spellcheck="false"
	dir="auto"
	onkeydown={readonly
		? undefined
		: (event) => {
				if (event.key === 'Tab' || event.key === 'Escape' || event.key === 'Enter') normalize(event.currentTarget)
			}}
	oninput={readonly
		? undefined
		: (event) => {
				const input = event.currentTarget
				const front = input.value.match(/^[\s@]*/)?.[0].length ?? 0
				const start = input.selectionStart! - front
				const end = input.selectionEnd! - front
				input.value = normalizeIdentifier(input.value, undefined)
				input.setSelectionRange(start, end)
			}}
	onblur={readonly ? undefined : (event) => normalize(event.currentTarget)}
>
	{#snippet icon()}<AtSignIcon class="size-5" />{/snippet}
</TextField>
