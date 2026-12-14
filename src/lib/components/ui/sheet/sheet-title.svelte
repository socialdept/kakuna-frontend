<script lang="ts">
	import { Dialog as P } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), class: className, ...rest }: P.TitleProps = $props()
</script>

<P.Title bind:ref data-slot="sheet-title" class={cn('text-foreground text-base font-medium', className)} {...rest} />
