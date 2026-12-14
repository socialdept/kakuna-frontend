<script lang="ts">
	import AtSignIcon from '@lucide/svelte/icons/at-sign'
	import type { HTMLButtonAttributes } from 'svelte/elements'
	import { ItemTitle } from '$lib/components/ui/item'
	import { t } from '$lib/i18n.svelte'
	import AccountRow from './account-row.svelte'

	let rest: HTMLButtonAttributes = $props()
</script>

<AccountRow disc {...rest}>
	{#snippet media()}<AtSignIcon aria-hidden="true" class="m-[10%] size-[80%]" />{/snippet}
	<ItemTitle class="w-full text-lg leading-tight">
		<span class="text-muted-foreground block min-w-0 truncate font-medium">{t('Another account')}</span>
	</ItemTitle>
</AccountRow>
