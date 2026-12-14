<script lang="ts">
	import type { HTMLAnchorAttributes } from 'svelte/elements'
	import { cn } from '$lib/utils'

	// The reference's LinkExternal: a new tab, no referrer, and the UTM parameters it adds unless noUtm is set.
	let {
		href: hrefInput,
		noUtm = false,
		role = 'link',
		target = '_blank',
		rel = 'noopener noreferrer',
		class: className,
		children,
		...rest
	}: HTMLAnchorAttributes & { noUtm?: boolean } = $props()

	const href = $derived.by(() => {
		if (noUtm || !hrefInput) return hrefInput || undefined
		try {
			const url = new URL(hrefInput)
			url.searchParams.set('utm_source', window.location.host)
			url.searchParams.set('utm_medium', 'referral')
			url.searchParams.set('utm_campaign', 'external_link')
			return url.href
		} catch {
			return hrefInput
		}
	})
</script>

<a
	{href}
	{target}
	{rel}
	{role}
	aria-disabled={!hrefInput}
	class={cn(!href && 'cursor-not-allowed opacity-50', className)}
	{...rest}
>
	{@render children?.()}
</a>
