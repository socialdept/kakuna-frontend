<script lang="ts" module>
	export type FormValues = Record<string, FormDataEntryValue>

	/**
	 * Layout for a row of form actions: stacked where a row would crowd, then a right-aligned group from `sm` up,
	 * primary last.
	 */
	export const actionRow = 'flex flex-col items-stretch gap-2 sm:flex-row-reverse sm:flex-wrap sm:items-center sm:justify-start'

	export function getFormValues(form: HTMLFormElement): FormValues {
		return Object.fromEntries(new FormData(form))
	}
</script>

<script lang="ts" generics="TValues extends FormValues">
	import Loader2Icon from '@lucide/svelte/icons/loader-2'
	import type { Snippet } from 'svelte'
	import type { HTMLFormAttributes } from 'svelte/elements'
	import { AsyncAction } from '$lib/async-action.svelte'
	import ErrorNotice from '$lib/components/feedback/error-notice.svelte'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'
	import ActionButton from './action-button.svelte'

	// The reference's FormShell: the action row and the form's error. Validation is the browser's own, so an invalid
	// submit is blocked with the browser's message in the browser's locale. Submission aborts a run it supersedes,
	// and the last error stays until a later submit succeeds.
	let {
		ref = $bindable(null),
		handler,
		onValues,
		submitLabel: submitLabelProp,
		submitIcon,
		submitVariant = 'default',
		submittable = true,
		onCancel,
		cancelLabel: cancelLabelProp,
		onBack,
		backLabel: backLabelProp,
		actions,
		extra,
		loading = false,
		disabled = false,
		onLoadingChange,
		renderError = true,
		class: className,
		children,
		...rest
	}: Omit<HTMLFormAttributes, 'onsubmit'> & {
		ref?: HTMLFormElement | null
		handler: (values: TValues, signal: AbortSignal) => void | PromiseLike<void>
		onValues?: (values: Partial<TValues>) => void
		submitLabel?: string | null
		/** Drawn after the submit label, as the reference's labels that carry an icon. */
		submitIcon?: Snippet
		submitVariant?: 'default' | 'destructive' | 'secondary'
		submittable?: boolean
		onCancel?: () => void
		cancelLabel?: string
		onBack?: () => void
		backLabel?: string
		actions?: Snippet
		/** Shown under the fields and above the error, as the reference's rate limit and captcha notices are. */
		extra?: Snippet
		loading?: boolean
		disabled?: boolean
		onLoadingChange?: (loading: boolean) => void
		/** False hides the error, a snippet renders it in place of the default notice. */
		renderError?: boolean | Snippet<[Error]>
	} = $props()

	const action = new AsyncAction<[TValues]>(
		(signal, values) => handler(values, signal),
		(v) => onLoadingChange?.(v),
	)

	// The default labels are read here so they follow the locale. Null or an empty label hides the button.
	const submitLabel = $derived(submitLabelProp === undefined ? t('Submit') : submitLabelProp)
	const cancelLabel = $derived(cancelLabelProp ?? t('Cancel'))
	const backLabel = $derived(backLabelProp ?? t('Back'))

	const busy = $derived(action.loading || loading)
	const off = $derived(Boolean(disabled || busy))

	export function reset() {
		action.reset()
	}
</script>

<form
	{...rest}
	bind:this={ref}
	inert={off}
	class={cn('flex flex-col gap-4', className)}
	onreset={(event) => {
		event.preventDefault()
		action.reset()
	}}
	onsubmit={(event) => {
		event.preventDefault()
		if (submittable) void action.run(getFormValues(event.currentTarget) as TValues)
	}}
	oninput={(event) => onValues?.(getFormValues(event.currentTarget) as Partial<TValues>)}
>
	<div class="space-y-4">
		{@render children?.()}
		{@render extra?.()}
	</div>

	{#if action.error != null && renderError}
		{#if typeof renderError === 'function'}{@render renderError(action.error)}{:else}<ErrorNotice error={action.error} />{/if}
	{/if}

	<div class={actionRow}>
		{#if submitLabel}
			<ActionButton type="submit" variant={submitVariant} disabled={off || !submittable}>
				{#if busy}<Loader2Icon class="animate-spin" aria-hidden="true" />{/if}
				{submitLabel}
				{@render submitIcon?.()}
			</ActionButton>
		{/if}
		{@render actions?.()}
		{#if onCancel && cancelLabel}
			<ActionButton type="button" variant="secondary" onclick={onCancel}>{cancelLabel}</ActionButton>
		{/if}
		{#if onBack && backLabel}
			<ActionButton type="button" variant="secondary" onclick={onBack}>{backLabel}</ActionButton>
		{/if}
	</div>
</form>
