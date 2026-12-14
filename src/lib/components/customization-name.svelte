<script lang="ts">
	import { getCustomization } from '$lib/customization'

	// The reference's CustomizationName: the host's logo and name. The name carries its own color so it reads the
	// same in muted copy and in prose.
	let { class: className }: { class?: string } = $props()
	const { name, logo } = getCustomization()
</script>

<span class={className}>
	{#if logo}
		<img src={logo} alt={name} class="not-prose mr-1 inline-block h-[1em] object-contain align-baseline select-none" />
	{/if}
	<b class="text-foreground">{name}</b>
</span>
