<script lang="ts">
	import { Select, SelectContent, SelectItem, SelectTrigger } from '$lib/components/ui/select'
	import { getLocale, isLocale, locales, setLocale, t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'

	// The reference's LocaleSelector.
	let { class: className }: { class?: string } = $props()

	const label = (key: keyof typeof locales) => `${locales[key].flag} ${locales[key].name}`
</script>

<Select type="single" bind:value={() => getLocale(), (next) => isLocale(next) && setLocale(next)}>
	<SelectTrigger size="sm" class={cn('rounded-full', className)} aria-label={t('Interface language selector')}>
		<span data-slot="select-value" class="flex flex-1 text-left">{label(getLocale())}</span>
	</SelectTrigger>
	<SelectContent>
		{#each Object.keys(locales) as key (key)}
			<SelectItem value={key} label={locales[key as keyof typeof locales].name}>{label(key as keyof typeof locales)}</SelectItem>
		{/each}
	</SelectContent>
</Select>
