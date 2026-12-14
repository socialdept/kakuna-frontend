<script lang="ts">
	import MailIcon from '@lucide/svelte/icons/mail'
	import type { ComponentProps } from 'svelte'
	import { EMAIL_PATTERN } from '$lib/form-patterns'
	import TextField from './text-field.svelte'

	// The reference's EmailField. type=email accepts user@host, so the pattern also asks for a domain with a TLD.
	let {
		autocomplete = 'email',
		pattern = EMAIL_PATTERN,
		placeholder = 'alice@example.com',
		title = 'Email address',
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
	{title}
	{autocomplete}
	autocapitalize="none"
	autocorrect="off"
	spellcheck="false"
	dir="auto"
	{placeholder}
	{pattern}
>
	{#snippet icon()}<MailIcon class="size-5" />{/snippet}
</TextField>
