<script lang="ts">
	import EyeIcon from '@lucide/svelte/icons/eye'
	import EyeOffIcon from '@lucide/svelte/icons/eye-off'
	import KeyIcon from '@lucide/svelte/icons/key'
	import type { ComponentProps } from 'svelte'
	import { Button } from '$lib/components/ui/button'
	import { t } from '$lib/i18n.svelte'
	import TextField from './text-field.svelte'

	// The reference's PasswordField: a show and hide toggle, hidden again when focus leaves the field.
	let {
		autoHide = true,
		autocomplete = 'current-password',
		title,
		ref = $bindable(null),
		value = $bindable(),
		...rest
	}: Omit<ComponentProps<typeof TextField>, 'type'> & { autoHide?: boolean } = $props()

	let visible = $state(false)
</script>

<TextField
	{...rest}
	bind:ref
	bind:value
	title={title ?? t('Password')}
	type={visible ? 'text' : 'password'}
	{autocomplete}
	autocapitalize="none"
	autocorrect="off"
	spellcheck="false"
	dir="auto"
	onblur={(event) => {
		if (autoHide && !event.currentTarget.parentNode?.contains(event.relatedTarget as Node | null)) visible = false
	}}
>
	{#snippet icon()}<KeyIcon class="size-5" />{/snippet}
	{#snippet append()}
		<Button
			type="button"
			variant="ghost"
			size="icon"
			class="size-7"
			aria-label={visible ? t('Hide') : t('Make visible')}
			onclick={() => {
				visible = !visible
				setTimeout(() => {
					ref?.focus()
					ref?.setSelectionRange(ref.value.length, ref.value.length)
				})
			}}
		>
			{#if visible}<EyeIcon aria-hidden="true" class="size-4" />{:else}<EyeOffIcon aria-hidden="true" class="size-4" />{/if}
		</Button>
	{/snippet}
</TextField>
