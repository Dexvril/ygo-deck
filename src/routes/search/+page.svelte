<script>
	import { searchCards } from '$lib/services/api.js';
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
		if (!currentQuery && !currentFilters.type && !currentFilters.attribute && !currentFilters.race && !currentFilters.level) {
			return;
		}
		loading = true;
		try {
			const data = await searchCards({
				fname: currentQuery || undefined,
				type: currentFilters.type || undefined,
				attribute: currentFilters.attribute || undefined,
				race: currentFilters.race || undefined,
				level: currentFilters.level || undefined,
				sort: currentFilters.sort || undefined,
				num: NUM,
				offset
			});
			if (data.data) {
				results = append ? [...results, ...data.data] : data.data;
				hasMore = data.data.length === NUM;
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
</script>

<svelte:head>
	<title>Card Search - YGO Deck</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-8">
	<h1 class="mb-6 text-3xl font-bold text-gold">Card Search</h1>

	<div class="mb-4 space-y-3">
		<CardSearch placeholder="Search by card name..." onsearch={handleSearch} />
		<FilterPanel onchange={handleFilter} />
	</div>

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
