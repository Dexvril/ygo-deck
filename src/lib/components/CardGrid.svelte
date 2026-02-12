<script>
	import CardDisplay from './CardDisplay.svelte';
	import LoadingSpinner from './LoadingSpinner.svelte';

	let { cards = [], loading = false, hasMore = false, onselect = () => {}, onloadmore = () => {} } = $props();
</script>

{#if loading && cards.length === 0}
	<div class="flex justify-center py-12">
		<LoadingSpinner />
	</div>
{:else if cards.length === 0}
	<div class="py-12 text-center text-text-dim">
		<p>No cards found. Try a different search.</p>
	</div>
{:else}
	<div class="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
		{#each cards as card (card.id)}
			<CardDisplay {card} onclick={onselect} />
		{/each}
	</div>

	{#if hasMore}
		<div class="mt-4 flex justify-center">
			<button
				class="rounded-lg border border-border bg-surface px-6 py-2 text-sm text-text-dim transition-colors hover:border-gold/50 hover:text-text"
				onclick={onloadmore}
				disabled={loading}
			>
				{#if loading}
					Loading...
				{:else}
					Load More
				{/if}
			</button>
		</div>
	{/if}
{/if}
