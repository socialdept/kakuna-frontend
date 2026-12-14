<script lang="ts" module>
	export const OTP_CODE_EXAMPLE = 'XXXXX-XXXXX'
</script>

<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import { OTP_CODE_PATTERN, formatOtpCode } from '$lib/form-patterns'
	import RequestCodeButton from '../request-code-button.svelte'
	import TextField from './text-field.svelte'

	// The reference's TokenField, for the codes the PDS emails: two groups of five, formatted as they are typed. With
	// onResend, a link under the field sends a new code, after the cooldown of the one just sent.
	let {
		example = OTP_CODE_EXAMPLE,
		title = example,
		value = $bindable(''),
		onResend,
		ref = $bindable(null),
		...rest
	}: Omit<ComponentProps<typeof TextField>, 'type' | 'pattern' | 'minlength' | 'maxlength' | 'placeholder' | 'below'> & {
		example?: string
		onResend?: () => void | PromiseLike<void>
	} = $props()
</script>

<TextField
	{...rest}
	bind:ref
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
>
	{#snippet below()}
		{#if onResend}
			<span class="inline-flex items-center text-xs">
				<Trans message="Didn't receive a code? <0>Click here to resend.</0>" components={{ 0: resend }} />
				{#snippet resend(children: Snippet)}<RequestCodeButton
					action={async () => {
						await onResend()
						if (rest.autofocus) setTimeout(() => ref?.focus())
					}}
					variant="link"
					size="sm"
					class="text-foreground h-auto gap-1 px-1 py-0 text-xs underline-offset-2 disabled:opacity-100 [&_[data-slot=request-code-label]]:underline [&_svg]:hidden"
					startWithCooldown>{@render children()}</RequestCodeButton
				>{/snippet}
			</span>
		{/if}
	{/snippet}
</TextField>
