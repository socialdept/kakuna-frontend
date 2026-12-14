<script lang="ts">
	import type { CustomizationData } from '@atproto/oauth-provider-api'
	import ErrorView from '$lib/components/views/error-view.svelte'
	import { setCustomization } from '$lib/customization'

	// The reference's error page: the error the server answered with, in the ErrorView.
	let { customization, error }: { customization: CustomizationData; error: unknown } = $props()

	// svelte-ignore state_referenced_locally
	setCustomization(customization)
</script>

<ErrorView {error} />
