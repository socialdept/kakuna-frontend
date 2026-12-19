<script lang="ts">
	import CircleQuestionMarkIcon from '@lucide/svelte/icons/circle-question-mark'
	import OctagonAlertIcon from '@lucide/svelte/icons/octagon-alert'
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert'
	import type { Snippet } from 'svelte'
	import type { HTMLAttributes } from 'svelte/elements'
	import DialogShell from '$lib/components/dialogs/dialog-shell.svelte'
	import { Button } from '$lib/components/ui/button'
	import { t } from '$lib/i18n.svelte'
	import type { PermissionLevel } from '$lib/permission-level'
	import { cn } from '$lib/utils'

	// The reference's DescriptionCard: an icon, a title and a description, with a question mark that opens the
	// details (children, then extra) in a dialog. A raised `level` tints the icon's disc and shows `warning` under the
	// description, so the warning sits next to the access it is about.
	let {
		hint,
		image,
		title,
		titleText,
		description,
		append,
		extra,
		children,
		level = 'default',
		warning,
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
		level?: PermissionLevel
		/** Why the level is raised, in one short line. Ignored at `default`. */
		warning?: Snippet | string
	} = $props()

	// Color means severity and nothing else: every row's icon sits in the same disc, tinted only when its level is
	// raised.
	const discStyles: Record<PermissionLevel, string> = {
		default: 'bg-muted text-foreground ring-border',
		caution: 'bg-warning/15 text-warning ring-warning/40',
		danger: 'bg-destructive/12 text-destructive ring-destructive/40',
	}
	const warningStyles: Record<PermissionLevel, string> = {
		default: '',
		caution: 'text-warning',
		danger: 'text-destructive',
	}

	const dialogTitle = $derived(typeof title === 'string' ? title : (titleText ?? ''))
</script>

<div {...attrs}>
	<div class="flex items-start gap-3">
		<div
			class={cn(
				'flex size-9 shrink-0 items-center justify-center rounded-full ring-1 [&_svg]:size-4.5',
				discStyles[level],
			)}
			aria-hidden="true"
		>
			{@render image()}
		</div>

		<div class="flex min-w-0 flex-1 flex-col pt-px">
			<h3 class="leading-snug">{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}</h3>
			{#if description}
				<p class="text-muted-foreground text-sm leading-snug">
					{#if typeof description === 'string'}{description}{:else}{@render description()}{/if}
				</p>
			{/if}
			{#if warning && level !== 'default'}
				<p class={cn('mt-1 flex items-start gap-1.5 text-sm leading-snug font-medium', warningStyles[level])}>
					{#if level === 'danger'}
						<OctagonAlertIcon class="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
					{:else}
						<TriangleAlertIcon class="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
					{/if}
					<span>{#if typeof warning === 'string'}{warning}{:else}{@render warning()}{/if}</span>
				</p>
			{/if}
		</div>

		<div class="flex shrink-0 grow-0 items-center justify-center self-center">
			{@render append?.()}
			{#if children}
				<DialogShell title={dialogTitle}>
					{#snippet trigger({ props })}
						<Button
							{...props}
							variant="ghost"
							size="icon"
							class="text-muted-foreground rounded-full"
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
