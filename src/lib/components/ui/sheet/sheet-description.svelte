<script lang="ts">
	import { Dialog as P } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), class: className, ...rest }: P.DescriptionProps = $props()
</script>

<P.Description bind:ref data-slot="sheet-description" class={cn('text-muted-foreground text-sm', className)} {...rest} />
