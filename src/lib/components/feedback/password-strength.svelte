<script lang="ts">
	import { t } from '$lib/i18n.svelte'
	import { PasswordStrength as Strength, getPasswordStrength } from '$lib/password'
	import { cn } from '$lib/utils'

	// The reference's PasswordStrength: a four-part meter and its label.
	let { password, class: className }: { password: string; class?: string } = $props()

	const segmentColor: Record<number, string> = {
		0: 'bg-muted',
		[Strength.weak]: 'bg-destructive',
		[Strength.moderate]: 'bg-warning',
		[Strength.strong]: 'bg-success',
		[Strength.extra]: 'bg-success',
	}
	const strength = $derived(password ? getPasswordStrength(password) : 0)
	const filled = $derived(segmentColor[strength] ?? 'bg-muted')
	const label = $derived(
		strength === Strength.extra
			? t('Extra')
			: strength === Strength.strong
				? t('Strong')
				: strength === Strength.moderate
					? t('Moderate')
					: password
						? t('Weak')
						: t('Missing'),
	)
</script>

<div class={cn('flex items-center gap-3', className)}>
	<div
		class="flex h-1 w-full space-x-2"
		role="meter"
		aria-label={t('Password strength indicator')}
		aria-valuemin={0}
		aria-valuemax={Strength.extra}
		aria-valuenow={strength}
	>
		{#each [0, 1, 2, 3] as i (i)}
			<div class={cn('h-1 w-1/4 rounded-sm', strength > i ? filled : 'bg-muted')}></div>
		{/each}
	</div>
	<span class="text-muted-foreground min-w-max grow text-xs" aria-label={t('Password strength')}>{label}</span>
</div>
