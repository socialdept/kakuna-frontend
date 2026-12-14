<script lang="ts">
	import { DropdownMenu as P } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), class: className, ...rest }: P.SeparatorProps = $props()
</script>

<P.Separator bind:ref data-slot="dropdown-menu-separator" class={cn('bg-border -mx-1 my-1 h-px', className)} {...rest} />
