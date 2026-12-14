<script lang="ts">
	import { DropdownMenu as MenuPrimitive } from 'bits-ui'
	import { cn } from '$lib/utils'

	let {
		ref = $bindable(null),
		class: className,
		variant = 'default',
		inset,
		...rest
	}: MenuPrimitive.ItemProps & { variant?: 'default' | 'destructive'; inset?: boolean } = $props()
</script>

<MenuPrimitive.Item bind:ref data-slot="dropdown-menu-item" data-variant={variant} data-inset={inset ? '' : undefined} class={cn("group/dropdown-menu-item focus:bg-accent focus:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:*:[svg]:text-destructive relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", className)} {...rest} />
