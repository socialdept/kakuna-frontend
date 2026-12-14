<script lang="ts">
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right'
	import AtSignIcon from '@lucide/svelte/icons/at-sign'
	import { type HandleString, isValidHandle, isValidTld, normalizeHandle } from '@atproto/syntax'
	import type { Snippet } from 'svelte'
	import { t } from '$lib/i18n.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import InputHandleCustomInstructions from '$lib/components/forms/input-handle-custom-instructions.svelte'
	import NewHandleField, { composeHandle } from '$lib/components/forms/fields/new-handle-field.svelte'
	import TextField from '$lib/components/forms/fields/text-field.svelte'
	import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '$lib/components/ui/item'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import DialogShell from './dialog-shell.svelte'

	// The reference's UpdateHandleDialog: a choice between a username on one of the server's domains and a domain the
	// user owns, then the form for that choice.
	let {
		did,
		currentHandle,
		domains,
		handler,
		trigger,
	}: {
		did: string
		currentHandle?: string
		domains: string[]
		handler: (data: { handle: HandleString }, signal: AbortSignal) => void | PromiseLike<void>
		trigger: Snippet<[{ props: Record<string, unknown> }]>
	} = $props()

	type View = 'default' | 'custom' | null
	let open = $state(false)
	let view = $state<View>(null)
	let submitting = $state(false)
	let domain = $state('')

	$effect(() => {
		if (!open) view = null
	})

	const isDefault = $derived(Boolean(currentHandle && domains.some((d) => currentHandle.endsWith(d))))
	const defaultHandle = $derived(isDefault ? currentHandle : undefined)
	const customHandle = $derived(isDefault ? undefined : currentHandle)

	/** Normalizes typed input into a handle, or undefined while it is not one yet. */
	function parseHandle(value: string): HandleString | undefined {
		const trimmed = normalizeHandle(value.trim())
		return trimmed.length && isValidHandle(trimmed) && isValidTld(trimmed) ? (trimmed as HandleString) : undefined
	}
	const customParsed = $derived(parseHandle(domain))

	const finish = async (handle: HandleString, signal: AbortSignal) => {
		await handler({ handle }, signal)
		open = false
	}
</script>

{#snippet chooseDescription()}
	<Trans
		message="If you have your own domain, you can use that as your handle. This lets you self-verify your identity. <0>Learn more here</0>."
		components={{ 0: learnMore }}
	/>
{/snippet}

{#snippet learnMore(children: Snippet)}
	<LinkExternal href="https://bsky.social/about/blog/4-28-2023-domain-handle-tutorial" class="text-foreground hover:underline">
		{@render children()}
	</LinkExternal>
{/snippet}

{#snippet em(children: Snippet)}<em>{@render children()}</em>{/snippet}

{#snippet defaultExample()}
	<Trans message="e.g. <0>alice{0}</0>" values={{ 0: domains[0] ?? '' }} components={{ 0: em }} />
{/snippet}

{#snippet customExample()}
	<Trans message="e.g. <0>alice.com</0>" components={{ 0: em }} />
{/snippet}

{#snippet option(label: string, example: Snippet, onclick: () => void, disabled = false)}
	<Item
		element="button"
		variant="outline"
		{disabled}
		{onclick}
		class="hover:bg-muted disabled:text-muted-foreground w-full text-left disabled:pointer-events-none"
	>
		<ItemContent>
			<ItemTitle><span>{label}</span></ItemTitle>
			<ItemDescription>{@render example()}</ItemDescription>
		</ItemContent>
		<ItemActions>
			<ChevronRightIcon aria-hidden="true" class="text-muted-foreground size-4 shrink-0" />
		</ItemActions>
	</Item>
{/snippet}

<DialogShell
	bind:open
	{trigger}
	dismissable={!submitting}
	title={t('Update your username')}
	description={view === 'default' && domains.length
		? t('Choose a new default username.')
		: view === 'custom'
			? t('Update your username to a domain name you own to self-verify your identity.')
			: chooseDescription}
>
	{#if view === 'default' && domains.length}
		<FormShell
			onBack={() => (view = null)}
			onLoadingChange={(v) => (submitting = v)}
			handler={(values, signal) => {
				const handle = composeHandle({ handle: String(values.handle ?? ''), domain: String(values.domain ?? '') })
				// The domain is checked again, so a submit cannot send a handle outside the server's domains.
				if (!handle || !domains.some((d) => handle.endsWith(d))) throw new Error(t('Invalid handle'))
				return finish(handle, signal)
			}}
		>
			<NewHandleField {domains} defaultHandle={defaultHandle} required autofocus />
		</FormShell>
	{:else if view === 'custom'}
		<FormShell
			submitLabel={t('Verify and Save')}
			submittable={customParsed != null}
			onBack={() => (view = null)}
			onLoadingChange={(v) => (submitting = v)}
			handler={(values, signal) => {
				const handle = parseHandle(String(values.domain ?? ''))
				if (!handle) throw new Error(t('Invalid handle'))
				return finish(handle, signal)
			}}
		>
			<TextField
				name="domain"
				bind:value={domain}
				label={t('Enter the domain you want to use')}
				type="text"
				title={t('Type your domain')}
				placeholder="alice.com"
				autocapitalize="none"
				autocomplete="off"
				autocorrect="off"
				dir="auto"
				required
				autofocus
				enterkeyhint="done"
			>
				{#snippet icon()}<AtSignIcon class="size-5" />{/snippet}
			</TextField>
			<InputHandleCustomInstructions class="text-sm" handle={customParsed} {did} />
		</FormShell>
	{:else}
		<div role="list" data-slot="item-group" class="group/item-group flex w-full flex-col gap-3">
			{@render option(t('Use a default username'), defaultExample, () => (view = 'default'), !domains.length)}
			{@render option(t('Use a domain name I own'), customExample, () => {
				domain = customHandle ?? ''
				view = 'custom'
			})}
		</div>
	{/if}
</DialogShell>
