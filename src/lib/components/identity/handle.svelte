<script lang="ts" module>
	import { isValidHandle } from '@atproto/syntax'

	export function isInvalidHandle(handle: string): boolean {
		return handle === 'handle.invalid' || !isValidHandle(handle)
	}

	export function stringifyHandle(handle?: string): string | undefined {
		if (!handle) return undefined
		return isInvalidHandle(handle) ? '⚠Invalid Handle' : handle.startsWith('@') ? handle : `@${handle}`
	}
</script>

<script lang="ts">
	import { cn } from '$lib/utils'

	// The "@" or "⚠" prefix is a pseudo element, so selecting the handle copies the handle alone.
	let { handle, class: className, 'aria-label': ariaLabel }: { handle?: string; class?: string; 'aria-label'?: string } =
		$props()
	const invalid = $derived(handle ? isInvalidHandle(handle) : false)
</script>

{#if handle}
	<span
		class={cn(!invalid && 'whitespace-nowrap', invalid ? "before:content-['⚠']" : "before:content-['@']", className)}
		aria-label={ariaLabel ?? 'Account username'}
		title={invalid ? undefined : handle}>{invalid ? 'Invalid Handle' : handle}</span
	>
{/if}
