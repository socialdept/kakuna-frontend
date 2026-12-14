<script lang="ts">
	import type { Snippet } from 'svelte'
	import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '$lib/components/ui/dialog'
	import { cn } from '$lib/utils'

	// The reference's DialogShell: the frame for the account dialogs. The child form supplies the action row. The
	// height cap keeps a tall dialog's buttons reachable on a short screen.
	let {
		trigger,
		title,
		description,
		open = $bindable(false),
		dismissable = true,
		class: className,
		children,
	}: {
		trigger?: Snippet<[{ props: Record<string, unknown> }]>
		title: string | Snippet
		description?: string | Snippet
		open?: boolean
		dismissable?: boolean
		class?: string
		children?: Snippet
	} = $props()
</script>

<Dialog
	bind:open={() => open, (next) => {
		if (next || dismissable) open = next
	}}
>
	{#if trigger}
		<DialogTrigger>
			{#snippet child({ props })}{@render trigger({ props })}{/snippet}
		</DialogTrigger>
	{/if}
	<DialogContent
		role="dialog"
		class={cn('max-h-[85vh] overflow-y-auto *:min-w-0 sm:max-w-md', className)}
		showCloseButton={dismissable}
		interactOutsideBehavior={dismissable ? 'close' : 'ignore'}
		escapeKeydownBehavior={dismissable ? 'close' : 'ignore'}
	>
		<DialogHeader>
			<DialogTitle>{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}</DialogTitle>
			{#if description}
				<DialogDescription>
					{#if typeof description === 'string'}{description}{:else}{@render description()}{/if}
				</DialogDescription>
			{/if}
		</DialogHeader>
		{@render children?.()}
	</DialogContent>
</Dialog>
