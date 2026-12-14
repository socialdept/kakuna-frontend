<script lang="ts" module>
	/**
	 * Size for every text control in the auth forms: 44px tall for a comfortable tap target, and 16px text at every
	 * breakpoint, which also stops iOS zooming into a focused field.
	 */
	export const inputSize = 'h-11 text-base md:text-base'
</script>

<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLInputAttributes } from 'svelte/elements'
	import { Input } from '$lib/components/ui/input'
	import { cn } from '$lib/utils'

	// The reference's TextField. The constraints are HTML attributes, so a failure blocks the submit with the
	// browser's own message.
	let {
		name,
		label,
		labelAction,
		description,
		icon,
		append,
		below,
		ref = $bindable(null),
		value = $bindable(),
		class: className,
		...rest
	}: Omit<HTMLInputAttributes, 'name'> & {
		name: string
		label?: string
		labelAction?: Snippet
		description?: string | Snippet
		icon?: Snippet
		append?: Snippet
		below?: Snippet
		ref?: HTMLInputElement | null
	} = $props()

	const id = $props.id()
</script>

<div class="flex flex-col gap-2">
	{#if label}
		<div class="flex items-center gap-2">
			<label for={id} class="flex w-fit items-center gap-2 text-sm leading-snug font-medium">{label}</label>
			{#if labelAction}<div class="ml-auto">{@render labelAction()}</div>{/if}
		</div>
	{/if}

	<div class="relative flex items-center">
		{#if icon}
			<span aria-hidden="true" class="text-muted-foreground pointer-events-none absolute left-3 flex items-center">
				{@render icon()}
			</span>
		{/if}
		<Input {...rest} {id} {name} bind:ref bind:value class={cn(inputSize, icon && 'pl-10', append && 'pr-10', className)} />
		{#if append}<span class="absolute right-1 flex items-center">{@render append()}</span>{/if}
	</div>

	{@render below?.()}

	{#if description}
		<p class="text-muted-foreground mt-1 text-sm leading-normal font-normal">
			{#if typeof description === 'string'}{description}{:else}{@render description()}{/if}
		</p>
	{/if}
</div>
