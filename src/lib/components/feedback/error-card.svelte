<script lang="ts">
	import CircleAlertIcon from '@lucide/svelte/icons/circle-alert'
	import type { HTMLAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'

	let { class: className, role = 'alert', children, ...rest }: HTMLAttributes<HTMLDivElement> = $props()
</script>

<div {...rest} {role} class={cn('text-destructive flex items-start gap-3 text-sm leading-snug', className)}>
	<CircleAlertIcon aria-hidden="true" class="mt-px size-4 shrink-0" />
	<div class="flex min-w-0 flex-1 flex-col gap-2">{@render children?.()}</div>
</div>
