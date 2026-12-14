<script lang="ts">
	import type { Component, Snippet } from 'svelte'

	// One kind of second factor inside the 2FA row: a small icon, its name, its state, and an action on the right.
	let {
		icon: Icon,
		title,
		value,
		action,
		children,
	}: {
		icon: Component<{ class?: string; 'aria-hidden'?: boolean | 'true' }>
		title: string
		value?: string | Snippet
		action?: Snippet
		children?: Snippet
	} = $props()
</script>

<div data-slot="two-factor-line">
	<div class="flex items-center gap-3 py-2.5">
		<Icon aria-hidden="true" class="text-muted-foreground size-4 shrink-0" />
		<div class="flex min-w-0 flex-1 flex-col">
			<span class="truncate text-sm leading-5 font-medium">{title}</span>
			{#if value != null}
				<span class="text-muted-foreground truncate text-xs leading-4">
					{#if typeof value === 'string'}{value}{:else}{@render value()}{/if}
				</span>
			{/if}
		</div>
		{@render action?.()}
	</div>
	{#if children}<div class="pb-2.5 empty:hidden">{@render children()}</div>{/if}
</div>
