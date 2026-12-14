<script lang="ts">
	import MailIcon from '@lucide/svelte/icons/mail'
	import type { ComponentProps } from 'svelte'
	import { EMAIL_PATTERN } from '$lib/form-patterns'
	import { t } from '$lib/i18n.svelte'
	import TextField from './text-field.svelte'

	// The reference's EmailField. type=email accepts user@host, so the pattern also asks for a domain with a TLD.
	let {
		autocomplete = 'email',
		pattern = EMAIL_PATTERN,
		placeholder,
		title,
		ref = $bindable(null),
		value = $bindable(),
		...rest
	}: Omit<ComponentProps<typeof TextField>, 'type'> = $props()
</script>

<TextField
	{...rest}
	bind:ref
	bind:value
	type="email"
	title={title ?? t('Email address')}
	{autocomplete}
	autocapitalize="none"
	autocorrect="off"
	spellcheck="false"
	dir="auto"
	placeholder={placeholder ?? t('alice@example.com')}
	{pattern}
>
	{#snippet icon()}<MailIcon class="size-5" />{/snippet}
</TextField>
