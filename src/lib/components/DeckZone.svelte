<script>
	import CardDisplay from './CardDisplay.svelte';

	let { cards = [], title = 'Main Deck', min = 0, max = 60, onremove = null, onselect = null, formatInfo = null } = $props();

	let count = $derived(cards.length);
	let isValid = $derived(min > 0 ? count >= min && count <= max : count <= max);
</script>

<div class="rounded-xl border border-border bg-surface p-4">
	<div class="mb-3 flex items-center justify-between">
		<h3 class="font-semibold text-text">{title}</h3>
		<span
			class="text-sm font-medium {isValid ? 'text-spell' : 'text-forbidden'}"
		>
			{count}/{max}
			{#if min > 0}
				<span class="text-text-dim">(min {min})</span>
			{/if}
		</span>
	</div>

	{#if cards.length === 0}
		<div class="rounded-lg border border-dashed border-border py-8 text-center text-sm text-text-dim">
			No cards added
		</div>
	{:else}
		<div class="flex flex-wrap gap-1">
			{#each cards as card, i (i)}
				<CardDisplay
					{card}
					size="sm"
					formatLabel={formatInfo ? formatInfo(card) : null}
					onclick={() => {
						if (onselect) onselect(card);
						else if (onremove) onremove(i);
					}}
				/>
			{/each}
		</div>
	{/if}
</div>
