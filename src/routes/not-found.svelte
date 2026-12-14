<script lang="ts">
	import ActionButton from '$lib/components/forms/action-button.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
</script>

<AuthShell title="Page not found">
	<ActionButton class="w-full" href="/account" aria-label="Back">Back</ActionButton>
</AuthShell>
