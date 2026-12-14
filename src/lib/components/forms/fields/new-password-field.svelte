<script lang="ts">
	import type { ComponentProps } from 'svelte'
	import PasswordStrength from '$lib/components/feedback/password-strength.svelte'
	import { t } from '$lib/i18n.svelte'
	import { MIN_PASSWORD_LENGTH } from '$lib/password'
	import PasswordField from './password-field.svelte'

	// The reference's NewPasswordField: a password field with the strength meter below it.
	let {
		autocomplete = 'new-password',
		minlength = MIN_PASSWORD_LENGTH,
		value = $bindable(''),
		...rest
	}: ComponentProps<typeof PasswordField> = $props()
</script>

<PasswordField
	{...rest}
	bind:value
	placeholder={t('Enter a password')}
	aria-label={t('Enter your new password')}
	title={t('Password with at least {MIN_PASSWORD_LENGTH, plural, other {# characters}}', { MIN_PASSWORD_LENGTH })}
	{minlength}
	{autocomplete}
>
	{#snippet below()}<PasswordStrength password={String(value ?? '')} />{/snippet}
</PasswordField>
