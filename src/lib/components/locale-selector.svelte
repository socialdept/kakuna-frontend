<script lang="ts">
	import { Select, SelectContent, SelectItem, SelectTrigger } from '$lib/components/ui/select'
	import { cn } from '$lib/utils'

	// The reference's LocaleSelector. kakuna's pages are English only, so it lists English, and it is kept so the
	// pages have the reference's layout.
	let { class: className }: { class?: string } = $props()

	const locales = { en: { name: 'English', flag: '🇺🇸' } } as const
	let value = $state('en')
</script>

<Select type="single" bind:value>
	<SelectTrigger size="sm" class={cn('rounded-full', className)} aria-label="Interface language selector">
		<span data-slot="select-value" class="flex flex-1 text-left">{locales.en.flag} {locales.en.name}</span>
	</SelectTrigger>
	<SelectContent>
		{#each Object.entries(locales) as [key, { name, flag }] (key)}
			<SelectItem value={key} label={name}>{flag} {name}</SelectItem>
		{/each}
	</SelectContent>
</Select>
