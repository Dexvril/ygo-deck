<script>
	import { searchCards, searchRelatedCards } from '$lib/services/api.js';
	import CardSearch from '$lib/components/CardSearch.svelte';
	import FilterPanel from '$lib/components/FilterPanel.svelte';
	import CardGrid from '$lib/components/CardGrid.svelte';
	import CardDetail from '$lib/components/CardDetail.svelte';

	let results = $state([]);
	let loading = $state(false);
	let hasMore = $state(false);
	let selectedCard = $state(null);
	let currentQuery = $state('');
	let currentFilters = $state({});
	let offset = $state(0);
	let includeArchetype = $state(false);
	let detectedArchetype = $state('');
	const NUM = 40;

	async function handleSearch(query) {
		currentQuery = query;
		offset = 0;
		await doSearch(false);
	}

	async function handleFilter(filters) {
		currentFilters = filters;
		offset = 0;
		await doSearch(false);
	}

	async function doSearch(append) {
		if (!currentQuery && !currentFilters.type && !currentFilters.attribute && !currentFilters.race && !currentFilters.level && !currentFilters.link) {
			return;
		}
		loading = true;
		detectedArchetype = '';
		try {
			const searchFn = includeArchetype && currentQuery ? searchRelatedCards : searchCards;
			const data = await searchFn({
				fname: currentQuery || undefined,
				type: currentFilters.type || undefined,
				attribute: currentFilters.attribute || undefined,
				race: currentFilters.race || undefined,
				level: currentFilters.level || undefined,
				link: currentFilters.link || undefined,
				sort: currentFilters.sort || undefined,
				num: NUM,
				offset
			});
			if (data.data) {
				results = append ? [...results, ...data.data] : data.data;
				hasMore = data.data.length === NUM;
				if (data.meta?.archetype) {
					detectedArchetype = data.meta.archetype;
				}
			} else {
				if (!append) results = [];
				hasMore = false;
			}
		} catch {
			if (!append) results = [];
			hasMore = false;
		}
		loading = false;
	}

	async function loadMore() {
		offset += NUM;
		await doSearch(true);
	}

	function toggleArchetype() {
		includeArchetype = !includeArchetype;
		if (currentQuery) {
			offset = 0;
			doSearch(false);
		}
	}
</script>

<svelte:head>
	<title>Card Search - YGO Deck</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-8">
	<h1 class="mb-6 text-3xl font-bold text-gold">Card Search</h1>

	<div class="mb-4 space-y-3">
		<CardSearch placeholder="Search by card name..." onsearch={handleSearch} />
		<div class="flex flex-wrap items-center gap-3">
			<FilterPanel onchange={handleFilter} />
			<button
				class="rounded-lg border px-3 py-2 text-sm font-medium transition-colors {includeArchetype
					? 'border-gold/50 bg-gold/10 text-gold'
					: 'border-border bg-surface-2 text-text-dim hover:border-gold/30 hover:text-text'}"
				onclick={toggleArchetype}
				title="Include cards from the same archetype"
			>
				Include Archetype
			</button>
		</div>
	</div>

	{#if detectedArchetype}
		<div class="mb-3 rounded-lg bg-surface-2 px-3 py-2 text-xs text-text-dim">
			Showing results for archetype: <span class="font-medium text-gold">{detectedArchetype}</span>
		</div>
	{/if}

	<CardGrid
		cards={results}
		{loading}
		{hasMore}
		onselect={(card) => (selectedCard = card)}
		onloadmore={loadMore}
	/>
</div>

{#if selectedCard}
	<CardDetail card={selectedCard} onclose={() => (selectedCard = null)} />
{/if}
