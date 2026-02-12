<script>
	import { getCardImageUrl } from '$lib/services/api.js';
	import BanlistBadge from './BanlistBadge.svelte';

	let { card = null, onclose = () => {}, onadd = null, onaddside = null } = $props();

	let banStatus = $derived(card?.banlist_info?.ban_tcg || card?.banlist_info?.ban_ocg || null);

	function getTypeColor(type) {
		if (!type) return 'text-text';
		if (type.includes('Fusion')) return 'text-fusion';
		if (type.includes('Synchro')) return 'text-synchro';
		if (type.includes('XYZ')) return 'text-gold';
		if (type.includes('Link')) return 'text-link';
		if (type.includes('Ritual')) return 'text-ritual';
		if (type.includes('Spell')) return 'text-spell';
		if (type.includes('Trap')) return 'text-trap';
		return 'text-monster';
	}
</script>

{#if card}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
		onkeydown={(e) => e.key === 'Escape' && onclose()}
		onclick={(e) => e.target === e.currentTarget && onclose()}
		role="dialog"
		aria-modal="true"
	>
		<div class="w-full max-w-lg rounded-xl border border-border bg-surface p-6">
			<div class="flex gap-4">
				<!-- Card image -->
				<div class="w-32 flex-shrink-0">
					<img
						src={getCardImageUrl(card.id)}
						alt={card.name}
						class="w-full rounded-lg"
					/>
				</div>

				<!-- Card info -->
				<div class="min-w-0 flex-1">
					<div class="mb-1 flex items-start gap-2">
						<h2 class="text-lg font-bold text-text">{card.name}</h2>
						{#if banStatus}
							<BanlistBadge status={banStatus} />
						{/if}
					</div>

					<p class="mb-2 text-sm font-medium {getTypeColor(card.type)}">
						{card.type}
						{#if card.race}
							/ {card.race}
						{/if}
						{#if card.attribute}
							/ {card.attribute}
						{/if}
					</p>

					{#if card.level !== undefined && card.level !== null}
						<p class="mb-1 text-sm text-text-dim">
							{card.type?.includes('XYZ') ? 'Rank' : card.type?.includes('Link') ? 'Link' : 'Level'}: {card.level ?? card.linkval ?? ''}
						</p>
					{/if}

					{#if card.atk !== undefined}
						<p class="mb-2 text-sm text-text-dim">
							ATK: {card.atk}
							{#if card.def !== undefined && !card.type?.includes('Link')}
								/ DEF: {card.def}
							{/if}
						</p>
					{/if}

					{#if card.archetype}
						<p class="mb-2 text-xs text-gold-dim">Archetype: {card.archetype}</p>
					{/if}
				</div>
			</div>

			<!-- Description -->
			<div class="mt-4 max-h-32 overflow-y-auto rounded-lg bg-surface-2 p-3">
				<p class="text-sm leading-relaxed text-text-dim">{card.desc}</p>
			</div>

			<!-- Actions -->
			<div class="mt-4 flex gap-2">
				{#if onadd}
					<button
						class="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-void transition-colors hover:bg-gold-dim"
						onclick={() => onadd(card)}
					>
						Add to Deck
					</button>
				{/if}
				{#if onaddside}
					<button
						class="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-dim transition-colors hover:border-gold/50 hover:text-text"
						onclick={() => onaddside(card)}
					>
						Add to Side
					</button>
				{/if}
				<button
					class="ml-auto rounded-lg border border-border px-4 py-2 text-sm text-text-dim transition-colors hover:border-forbidden hover:text-forbidden"
					onclick={onclose}
				>
					Close
				</button>
			</div>
		</div>
	</div>
{/if}
