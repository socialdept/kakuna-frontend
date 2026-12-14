<script lang="ts">
	import { Dialog as P } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), class: className, ...rest }: P.DescriptionProps = $props()
</script>

<P.Description bind:ref data-slot="dialog-description" class={cn('text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3', className)} {...rest} />
