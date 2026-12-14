<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'

	let { class: className, children, ...rest }: HTMLAttributes<HTMLParagraphElement> = $props()
</script>

<p data-slot="item-description" class={cn('text-muted-foreground [&>a:hover]:text-primary line-clamp-2 text-left text-sm leading-normal font-normal group-data-[size=xs]/item:text-xs [&>a]:underline [&>a]:underline-offset-4', className)} {...rest}>
	{@render children?.()}
</p>
