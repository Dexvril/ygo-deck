<script>
	import { searchCards, searchRelatedCards } from '$lib/services/api.js';
	import {
		deck,
		addCard,
		addToSide,
		removeFromMain,
		removeFromExtra,
		removeFromSide,
		clearDeck
	} from '$lib/stores/deck.svelte.js';
	import CardSearch from '$lib/components/CardSearch.svelte';
	import FilterPanel from '$lib/components/FilterPanel.svelte';
	import CardGrid from '$lib/components/CardGrid.svelte';
	import CardDetail from '$lib/components/CardDetail.svelte';
	import DeckZone from '$lib/components/DeckZone.svelte';
	import DeckStats from '$lib/components/DeckStats.svelte';
	import DeckExport from '$lib/components/DeckExport.svelte';

	let results = $state([]);
	let loading = $state(false);
	let hasMore = $state(false);
	let selectedCard = $state(null);
	let currentQuery = $state('');
	let currentFilters = $state({});
	let offset = $state(0);
	let toast = $state('');
	let includeArchetype = $state(false);
	const NUM = 20;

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
		if (!currentQuery && !currentFilters.type) return;
		loading = true;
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
			} else {
				if (!append) results = [];
				hasMore = false;
			}
		} catch {
			if (!append) results = [];
		}
		loading = false;
	}

	async function loadMore() {
		offset += NUM;
		await doSearch(true);
	}

	function showToast(msg) {
		toast = msg;
		setTimeout(() => (toast = ''), 2000);
	}

	function handleAdd(card) {
		const ok = addCard(card);
		showToast(ok ? `Added ${card.name}` : `Cannot add ${card.name}`);
	}

	function handleAddSide(card) {
		const ok = addToSide(card);
		showToast(ok ? `Added ${card.name} to side` : `Cannot add ${card.name} to side`);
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
	<title>Deck Builder - YGO Deck</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-8">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="text-3xl font-bold text-gold">Deck Builder</h1>
		<div class="flex gap-2">
			<DeckExport />
			<button
				class="rounded-lg border border-forbidden px-4 py-2 text-sm font-medium text-forbidden transition-colors hover:bg-forbidden hover:text-void"
				onclick={clearDeck}
			>
				Clear Deck
			</button>
		</div>
	</div>

	<div class="grid gap-6 lg:grid-cols-[1fr_320px]">
		<!-- Left: Search + Results -->
		<div>
			<div class="mb-4 space-y-3">
				<CardSearch placeholder="Search cards to add..." onsearch={handleSearch} />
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

			<CardGrid
				cards={results}
				{loading}
				{hasMore}
				onselect={(card) => (selectedCard = card)}
				onloadmore={loadMore}
			/>
		</div>

		<!-- Right: Deck zones + Stats -->
		<div class="space-y-4">
			<DeckStats />
			<DeckZone title="Main Deck" cards={deck.main} min={40} max={60} onremove={removeFromMain} />
			<DeckZone title="Extra Deck" cards={deck.extra} max={15} onremove={removeFromExtra} />
			<DeckZone title="Side Deck" cards={deck.side} max={15} onremove={removeFromSide} />
		</div>
	</div>
</div>

<!-- Card detail modal -->
{#if selectedCard}
	<CardDetail
		card={selectedCard}
		onclose={() => (selectedCard = null)}
		onadd={handleAdd}
		onaddside={handleAddSide}
	/>
{/if}

<!-- Toast notification -->
{#if toast}
	<div class="fixed right-4 bottom-4 z-50 rounded-lg bg-surface-2 px-4 py-2 text-sm text-text shadow-lg border border-border">
		{toast}
	</div>
{/if}
