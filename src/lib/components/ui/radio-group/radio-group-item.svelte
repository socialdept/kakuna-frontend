<script lang="ts">
	import { RadioGroup as RadioGroupPrimitive } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), class: className, ...rest }: RadioGroupPrimitive.ItemProps = $props()
</script>

<RadioGroupPrimitive.Item bind:ref data-slot="radio-group-item" class={cn("group/radio-group-item border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary peer relative flex aspect-square size-4 shrink-0 rounded-full border outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3", className)} {...rest}>
	{#snippet children({ checked })}
		<span data-slot="radio-group-indicator" class="flex size-4 items-center justify-center">
			{#if checked}
				<span class="bg-primary-foreground absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full"></span>
			{/if}
		</span>
	{/snippet}
</RadioGroupPrimitive.Item>
