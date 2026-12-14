<script lang="ts">
	import CircleQuestionMarkIcon from '@lucide/svelte/icons/circle-question-mark'
	import type { Snippet } from 'svelte'
	import type { HTMLAttributes } from 'svelte/elements'
	import DialogShell from '$lib/components/dialogs/dialog-shell.svelte'
	import { Button } from '$lib/components/ui/button'
	import { t } from '$lib/i18n.svelte'

	// The reference's DescriptionCard: an icon, a title and a description, with a question mark that opens the
	// details (children, then extra) in a dialog.
	let {
		hint,
		image,
		title,
		titleText,
		description,
		append,
		extra,
		children,
		...attrs
	}: Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
		hint?: string
		image: Snippet
		title: Snippet | string
		/** The dialog's title, when `title` is a snippet. */
		titleText?: string
		description?: Snippet | string
		append?: Snippet
		extra?: Snippet
		children?: Snippet
	} = $props()

	const dialogTitle = $derived(typeof title === 'string' ? title : (titleText ?? ''))
</script>

<div {...attrs}>
	<div class="flex items-center justify-start gap-2">
		<div class="ml-2 flex w-8 flex-grow-0 items-center justify-center" aria-hidden="true">{@render image()}</div>

		<div class="flex flex-1 flex-col">
			<h3>{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}</h3>
			{#if description}
				<p class="text-muted-foreground text-sm">
					{#if typeof description === 'string'}{description}{:else}{@render description()}{/if}
				</p>
			{/if}
		</div>

		<div class="flex shrink-0 grow-0 items-center justify-center">
			{@render append?.()}
			{#if children}
				<DialogShell title={dialogTitle}>
					{#snippet trigger({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon"
							class="rounded-full"
							aria-label={hint ?? t('Expand details')}
							aria-haspopup="dialog"
						>
							<CircleQuestionMarkIcon class="size-4" aria-hidden="true" />
						</Button>
					{/snippet}
					<div class="text-muted-foreground text-sm">{@render children()}</div>
					{@render extra?.()}
				</DialogShell>
			{/if}
		</div>
	</div>
</div>
