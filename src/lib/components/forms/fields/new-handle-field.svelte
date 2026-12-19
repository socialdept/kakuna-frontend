<script lang="ts" module>
	import type { HandleString } from '@atproto/syntax'

	export type NewHandleFieldValues = { handle: string; domain: string }

	/** Joins the `handle` segment and `domain` suffix a NewHandleField submits. */
	export function composeHandle({ handle, domain }: { handle?: string; domain?: string }): undefined | HandleString {
		if (!handle || !domain) return undefined
		return `${handle}${domain}` as HandleString
	}
</script>

<script lang="ts">
	import AtSignIcon from '@lucide/svelte/icons/at-sign'
	import { Input } from '$lib/components/ui/input'
	import { RadioGroup, RadioGroupItem } from '$lib/components/ui/radio-group'
	import { HANDLE_SEGMENT_PATTERN } from '$lib/form-patterns'
	import { MAX_FULL_LENGTH, MAX_LENGTH, MIN_LENGTH, type ValidDomain, isValidDomain, splitHandle } from '$lib/handle'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'
	import { inputSize } from './text-field.svelte'

	// The reference's NewHandleField: a typed segment (`handle`) and a chosen domain (`domain`), joined by
	// composeHandle. The domains stack as full-width radio rows, so any domain fits, and the preview below shows the
	// whole handle. The length and character rules are one line under the input that only changes color.
	let {
		label,
		domains: availableDomains,
		defaultHandle,
		autofocus,
		required,
	}: {
		label?: string
		domains: readonly string[]
		defaultHandle?: string
		autofocus?: boolean
		required?: boolean
	} = $props()

	const id = $props.id()
	const domains = $derived(availableDomains.filter(isValidDomain))

	// svelte-ignore state_referenced_locally
	const initialDomains = availableDomains.filter(isValidDomain)
	// A default handle on none of the domains keeps its first label, on the first domain.
	// svelte-ignore state_referenced_locally
	const initial = defaultHandle ? splitHandle(defaultHandle, initialDomains) : { segment: '', domain: initialDomains[0] ?? null }
	let domain = $state<ValidDomain | null>(initial.domain)
	let segment = $state(initial.segment)

	const maxLength = $derived(domain ? Math.min(MAX_LENGTH, MAX_FULL_LENGTH - domain.length) : MAX_LENGTH)
	const valid = $derived(
		segment.length >= MIN_LENGTH && segment.length <= maxLength && /^[a-z0-9][a-z0-9-]+[a-z0-9]$/.test(segment),
	)
	const exampleSegment = $derived(t('yourname'))
	// The handle preview is placeholder {0} of the message, so the text either side of it is split out.
	const previewParts = $derived(t('Your full username will be: {0}', { 0: '\u0000' }).split('\u0000'))
</script>

{#snippet preview()}
	{previewParts[0]}{#if segment}
		<span class="text-foreground block font-medium break-all">@{segment}{domain}</span>
	{:else}
		<span class="block break-all">@{exampleSegment}{domain}</span>
	{/if}{previewParts[1] ?? ''}
{/snippet}

<div class="flex flex-col gap-2">
	{#if label}
		<label for={`handle_${id}`} class="flex w-fit items-center gap-2 text-sm leading-snug font-medium">{label}</label>
	{/if}

	<div class="relative flex items-center">
		<span aria-hidden="true" class="text-muted-foreground pointer-events-none absolute left-3 flex items-center">
			<AtSignIcon class="size-5" />
		</span>
		<Input id={`handle_${id}`} name="handle" title={t('Type your username')} type="text" placeholder={exampleSegment} inputmode="url" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false" pattern={HANDLE_SEGMENT_PATTERN} minlength={MIN_LENGTH} maxlength={maxLength} dir="auto" {autofocus} {required} aria-describedby={`handle_hint_${id}`} class={cn(inputSize, 'pl-10')} bind:value={() => segment, (v: string) => (segment = v.toLowerCase())} />
	</div>

	<p id={`handle_hint_${id}`} class={cn('text-xs', !segment || valid ? 'text-muted-foreground' : 'text-destructive')}>
		{t('Use {minLength}–{maxLength, plural, one {# letter, number or hyphen} other {# letters, numbers or hyphens}}', { minLength: MIN_LENGTH, maxLength })}
	</p>

	{#if domains.length > 1}
		<RadioGroup
			name="domain"
			bind:value={() => domain ?? '', (v: string) => (domain = v as ValidDomain)}
			aria-label={t('Select domain')}
			class="mt-1 gap-2"
		>
			{#each domains as d (d)}
				<label
					for={`domain-${id}-${d}`}
					class={cn(
						'flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors',
						'has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2',
						d === domain ? 'border-primary bg-accent/50' : 'border-input hover:bg-accent/40',
					)}
				>
					<RadioGroupItem id={`domain-${id}-${d}`} value={d} />
					<span class="text-sm font-medium">{d}</span>
				</label>
			{/each}
		</RadioGroup>
		<p class="text-muted-foreground mt-1 text-sm">{@render preview()}</p>
	{:else}
		<input type="hidden" name="domain" value={domain ?? ''} />
		<p class="bg-muted text-muted-foreground mt-1 rounded-lg px-3 py-2.5 text-sm">{@render preview()}</p>
	{/if}
</div>
