<script lang="ts">
	// The reference's DateAgo and useDateAgo: seconds, minutes, hours or days since `date`, updated every second.
	let { date }: { date: Date | string } = $props()

	let now = $state(Date.now())
	$effect(() => {
		const interval = setInterval(() => (now = Date.now()), 1000)
		return () => clearInterval(interval)
	})

	const text = $derived.by(() => {
		const seconds = Math.floor((now - new Date(date).getTime()) / 1000)
		if (seconds < 60) return 'just now'
		const minutes = Math.floor(seconds / 60)
		if (minutes < 60) return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`
		const hours = Math.floor(minutes / 60)
		if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`
		const days = Math.floor(hours / 24)
		return days === 1 ? 'yesterday' : `${days} days ago`
	})
</script>

{text}
