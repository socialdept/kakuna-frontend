<script lang="ts">
	import { Dialog as P } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), class: className, ...rest }: P.TitleProps = $props()
</script>

<P.Title bind:ref data-slot="dialog-title" class={cn('text-base leading-none font-medium', className)} {...rest} />
