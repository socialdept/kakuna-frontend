<script lang="ts">
	import { cn } from '$lib/utils'

	// A native checkbox styled as shadcn's, so a click on its label ticks it.
	let {
		name,
		label,
		description,
		checked = false,
		disabled = false,
		class: className,
	}: { name: string; label: string; description?: string; checked?: boolean; disabled?: boolean; class?: string } =
		$props()
</script>

<div class={className}>
	<div class="flex items-start gap-3">
		<input
			id={name}
			type="checkbox"
			{name}
			{checked}
			{disabled}
			class={cn(
				'border-input accent-primary size-4 shrink-0 rounded-[4px] border',
				'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
				'disabled:cursor-not-allowed disabled:opacity-50',
			)}
		/>
		<div class="grid gap-1 leading-none">
			<label for={name} class="text-sm leading-snug font-normal">{label}</label>
			{#if description}<p class="text-muted-foreground text-sm leading-normal font-normal">{description}</p>{/if}
		</div>
	</div>
</div>
