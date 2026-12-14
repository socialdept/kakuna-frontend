<script lang="ts" module>
	export type RadioGroupOption<T> = { value: T; label: string; description?: string; disabled?: boolean }
</script>

<script lang="ts" generics="T">
	import { RadioGroup, RadioGroupItem } from '$lib/components/ui/radio-group'
	import { cn } from '$lib/utils'

	// The reference's InputRadioGroup: card-style options, stacked below sm and in up to maxColumns columns above.
	let {
		options,
		value,
		onChange,
		name: nameProp,
		maxColumns = options.length % 3 === 0 ? 3 : 2,
		class: className,
	}: {
		options: ReadonlyArray<RadioGroupOption<T>>
		value?: T
		onChange?: (value: T) => void
		name?: string
		maxColumns?: 1 | 2 | 3 | 4
		class?: string
	} = $props()

	const id = $props.id()
	const name = $derived(nameProp ?? `radio-group-${id}`)
	const columns = $derived(Math.min(maxColumns, options.length))
	const selectedIndex = $derived(options.findIndex((o) => !o.disabled && o.value === value))
</script>

<RadioGroup
	{name}
	bind:value={
		() => (selectedIndex === -1 ? '' : String(selectedIndex)),
		(next) => {
			const option = options[Number(next)]
			if (option && !option.disabled) onChange?.(option.value)
		}
	}
	class={cn(
		'grid grid-cols-1 gap-2',
		columns >= 2 && 'sm:grid-cols-2',
		columns >= 3 && 'md:grid-cols-3',
		columns >= 4 && 'lg:grid-cols-4',
		className,
	)}
>
	{#each options as option, index (index)}
		{@const checked = !option.disabled && option.value === value}
		{@const inputId = `${name}-${index}`}
		<label
			for={inputId}
			class={cn(
				'flex flex-1 items-start gap-3 rounded-md border px-3 py-2.5',
				'transition-colors',
				'has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2',
				option.disabled ? 'text-muted-foreground cursor-not-allowed' : 'cursor-pointer',
				checked ? 'border-primary bg-accent/50' : 'border-input hover:bg-accent/40',
			)}
		>
			<RadioGroupItem
				id={inputId}
				value={String(index)}
				disabled={option.disabled}
				aria-describedby={option.description ? `${inputId}-description` : undefined}
				class="mt-0.5"
			/>
			<span class="flex flex-col gap-0.5">
				<span class="text-sm font-medium">{option.label}</span>
				{#if option.description}
					<span id={`${inputId}-description`} class="text-muted-foreground text-xs leading-snug">{option.description}</span>
				{/if}
			</span>
		</label>
	{/each}
</RadioGroup>
