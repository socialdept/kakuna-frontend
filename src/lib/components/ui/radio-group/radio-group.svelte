<script lang="ts">
	import { RadioGroup as P } from 'bits-ui'
	import { cn } from '$lib/utils'

	let { ref = $bindable(null), value = $bindable(''), class: className, ...rest }: P.RootProps = $props()
</script>

<P.Root bind:ref bind:value data-slot="radio-group" class={cn('grid w-full gap-2', className)} {...rest} />
