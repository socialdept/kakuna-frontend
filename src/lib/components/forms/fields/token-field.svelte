<script lang="ts" module>
	export const OTP_CODE_EXAMPLE = 'XXXXX-XXXXX'
</script>

<script lang="ts">
	import type { ComponentProps } from 'svelte'
	import { OTP_CODE_PATTERN, formatOtpCode } from '$lib/form-patterns'
	import TextField from './text-field.svelte'

	// The reference's TokenField, for the codes the PDS emails: two groups of five, formatted as they are typed.
	let {
		example = OTP_CODE_EXAMPLE,
		title = example,
		value = $bindable(''),
		...rest
	}: Omit<ComponentProps<typeof TextField>, 'type' | 'pattern' | 'minlength' | 'maxlength' | 'placeholder'> & {
		example?: string
	} = $props()
</script>

<TextField
	{...rest}
	bind:value
	type="text"
	autocapitalize="characters"
	autocorrect="off"
	autocomplete="one-time-code"
	spellcheck="false"
	minlength={11}
	maxlength={11}
	dir="auto"
	pattern={OTP_CODE_PATTERN}
	placeholder={example}
	{title}
	oninput={(event) => {
		const input = event.currentTarget
		const before = input.value
		const formatted = formatOtpCode(before)
		if (formatted !== before) {
			const pos = input.selectionEnd ?? input.selectionStart
			input.value = formatted
			value = formatted
			if (pos != null) {
				const caret = formatOtpCode(before.slice(0, pos)).length
				input.setSelectionRange(caret, caret)
			}
		}
	}}
/>
