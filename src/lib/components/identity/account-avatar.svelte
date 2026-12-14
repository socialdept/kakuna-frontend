<script lang="ts" module>
	const sizeMap = {
		xs: 'size-3',
		sm: 'size-5',
		md: 'size-6',
		lg: 'size-8',
		xl: 'size-12',
		'2xl': 'size-16',
		'3xl': 'size-24',
	} as const

	const badgeSizeMap = {
		xs: 'size-1.5 ring-1 [&>svg]:hidden',
		sm: 'size-2 ring-1 [&>svg]:hidden',
		md: 'size-2.5 ring-1 [&>svg]:size-1.5',
		lg: 'size-3 ring-2 [&>svg]:size-2',
		xl: 'size-4 ring-2 [&>svg]:size-2.5',
		'2xl': 'size-5 ring-2 [&>svg]:size-3',
		'3xl': 'size-7 ring-4 [&>svg]:size-4',
	} as const

	export type AccountAvatarSize = keyof typeof sizeMap
</script>

<script lang="ts">
	import MoonIcon from '@lucide/svelte/icons/moon'
	import UserIcon from '@lucide/svelte/icons/user'
	import type { Account } from '@atproto/oauth-provider-api'
	import { Avatar } from '$lib/components/ui/avatar'
	import { t } from '$lib/i18n.svelte'
	import { cn } from '$lib/utils'

	let { account, size = 'md', class: className }: { account?: Account; size?: AccountAvatarSize; class?: string } =
		$props()
</script>

<div class={cn('relative flex-none', className)}>
	<Avatar src={account?.picture} alt={t('Account avatar')} class={sizeMap[size]}>
		{#snippet fallback()}<UserIcon class="m-[10%] size-[80%]" />{/snippet}
		{#snippet badge()}
			{#if account?.deactivated}
				<span
					data-slot="avatar-badge"
					aria-hidden="true"
					title={t('Deactivated account')}
					class={cn(
						'bg-primary text-primary-foreground ring-background absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none',
						'bg-muted-foreground text-background top-0 right-0 bottom-auto',
						badgeSizeMap[size],
					)}><MoonIcon /></span
				>
			{/if}
		{/snippet}
	</Avatar>
</div>
