<script lang="ts">
	import { t } from '$lib/i18n.svelte'

	// The reference's DateAgo and useDateAgo: seconds, minutes, hours or days since `date`, updated every second.
	let { date }: { date: Date | string } = $props()

	let now = $state(Date.now())
	$effect(() => {
		const interval = setInterval(() => (now = Date.now()), 1000)
		return () => clearInterval(interval)
	})

	const text = $derived.by(() => {
		const seconds = Math.floor((now - new Date(date).getTime()) / 1000)
		if (seconds < 60) return t('just now')
		const minutes = Math.floor(seconds / 60)
		if (minutes < 60) return t('{0, plural, one {# minute ago} other {# minutes ago}}', { 0: minutes })
		const hours = Math.floor(minutes / 60)
		if (hours < 24) return t('{0, plural, one {# hour ago} other {# hours ago}}', { 0: hours })
		const days = Math.floor(hours / 24)
		return t('{0, plural, one {yesterday} other {# days ago}}', { 0: days })
	})
</script>

{text}
