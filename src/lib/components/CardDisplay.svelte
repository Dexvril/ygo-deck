<script>
	import { getCardImageUrl } from '$lib/services/api.js';
	import BanlistBadge from './BanlistBadge.svelte';
	import FormatBadge from './FormatBadge.svelte';

	let { card, size = 'md', onclick = null, formatLabel = null } = $props();

	const sizes = {
		sm: 'w-16',
		md: 'w-24',
		lg: 'w-32'
	};

	let banStatus = $derived(card.banlist_info?.ban_tcg || card.banlist_info?.ban_ocg || null);
</script>

<button
	class="group relative flex-shrink-0 overflow-hidden rounded-lg border border-border bg-surface transition-all hover:border-gold/50 hover:shadow-lg hover:shadow-gold/10 {sizes[size]}"
	onclick={() => onclick?.(card)}
	title={card.name}
>
	<img
		src={getCardImageUrl(card.id)}
		alt={card.name}
		class="aspect-[59/86] w-full object-cover"
		loading="lazy"
	/>
	{#if banStatus}
		<div class="absolute top-0.5 right-0.5">
			<BanlistBadge status={banStatus} />
		</div>
	{/if}
	{#if formatLabel}
		<div class="absolute bottom-0 left-0 right-0 bg-black/70 py-0.5 text-center">
			<FormatBadge format={formatLabel} />
		</div>
	{/if}
</button>
