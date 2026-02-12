<script>
	import { getYugioHMetaTopDecks, getYugioHMetaDeck } from '$lib/services/api.js';
	import { loadDeck, clearDeck } from '$lib/stores/deck.svelte.js';
	import { goto } from '$app/navigation';
	import DeckZone from '$lib/components/DeckZone.svelte';
	import CardDetail from '$lib/components/CardDetail.svelte';
	import LoadingSpinner from '$lib/components/LoadingSpinner.svelte';
	import { exportToYDK, exportToText, downloadFile } from '$lib/utils/ydk-export.js';

	let topDecks = $state([]);
	let loadingList = $state(false);
	let loadingDeck = $state(false);
	let error = $state('');
	let result = $state(null);
	let selectedCard = $state(null);
	let formatFilter = $state('');

	async function loadTopDecks() {
		loadingList = true;
		error = '';
		try {
			const data = await getYugioHMetaTopDecks(formatFilter);
			if (data.error) {
				error = data.error;
				topDecks = [];
			} else {
				topDecks = Array.isArray(data) ? data : [];
			}
		} catch {
			error = 'Failed to load top decks.';
			topDecks = [];
		}
		loadingList = false;
	}

	async function loadDeckByPath(deck) {
		loadingDeck = true;
		error = '';
		result = null;
		try {
			const data = await getYugioHMetaDeck(deck.path);
			if (data.error) {
				error = data.error;
			} else {
				result = data;
			}
		} catch {
			error = 'Failed to load deck.';
		}
		loadingDeck = false;
	}

	function sendToBuilder() {
		if (!result) return;
		clearDeck();
		loadDeck(result.main, result.extra, result.side);
		goto('/deck-builder');
	}

	function handleExportYDK() {
		if (!result) return;
		const content = exportToYDK(result.main, result.extra, result.side);
		downloadFile(content, `${result.deckType || 'paper'}-deck.ydk`);
	}

	function handleExportText() {
		if (!result) return;
		const content = exportToText(result.main, result.extra, result.side);
		downloadFile(content, `${result.deckType || 'paper'}-deck.txt`);
	}

	function handleFormatChange() {
		loadTopDecks();
	}

	// Load on mount
	$effect(() => {
		loadTopDecks();
	});
</script>

<svelte:head>
	<title>Paper Deck Generator - YGO Deck</title>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-8">
	<div class="mb-6 flex items-center gap-3">
		<a href="/generator" class="text-text-dim hover:text-text">&larr;</a>
		<h1 class="text-3xl font-bold text-gold">Paper Deck (TCG/OCG)</h1>
		<span class="rounded-full border border-monster/30 bg-monster/10 px-2 py-0.5 text-xs font-medium text-monster">Paper</span>
	</div>

	<!-- Format filter -->
	<div class="mb-6 flex gap-2">
		<button
			class="rounded-lg border px-4 py-2 text-sm font-medium transition-colors {formatFilter === ''
				? 'border-gold/50 bg-gold/10 text-gold'
				: 'border-border bg-surface text-text-dim hover:text-text'}"
			onclick={() => { formatFilter = ''; handleFormatChange(); }}
		>
			All
		</button>
		<button
			class="rounded-lg border px-4 py-2 text-sm font-medium transition-colors {formatFilter === 'tcg'
				? 'border-gold/50 bg-gold/10 text-gold'
				: 'border-border bg-surface text-text-dim hover:text-text'}"
			onclick={() => { formatFilter = 'tcg'; handleFormatChange(); }}
		>
			TCG
		</button>
		<button
			class="rounded-lg border px-4 py-2 text-sm font-medium transition-colors {formatFilter === 'ocg'
				? 'border-gold/50 bg-gold/10 text-gold'
				: 'border-border bg-surface text-text-dim hover:text-text'}"
			onclick={() => { formatFilter = 'ocg'; handleFormatChange(); }}
		>
			OCG
		</button>
	</div>

	{#if error}
		<p class="mb-4 text-sm text-forbidden">{error}</p>
	{/if}

	<!-- Loading top decks list -->
	{#if loadingList}
		<div class="flex flex-col items-center gap-3 py-16">
			<LoadingSpinner size="lg" />
			<p class="text-text-dim">Loading top decks from Yu-Gi-Oh! Meta...</p>
		</div>
	{:else if !result}
		<!-- Top decks list -->
		{#if topDecks.length > 0}
			<div class="space-y-2">
				{#each topDecks as deck}
					<button
						class="w-full rounded-lg border border-border bg-surface p-4 text-left transition-all hover:border-gold/40 hover:shadow-lg"
						onclick={() => loadDeckByPath(deck)}
					>
						<div class="flex items-center justify-between">
							<div>
								<span class="font-semibold capitalize text-text">{deck.deckType}</span>
								<span class="ml-2 text-xs text-text-dim">by {deck.player}</span>
							</div>
							<span class="text-xs text-text-dim capitalize">{deck.tournament}</span>
						</div>
					</button>
				{/each}
			</div>
		{:else}
			<p class="py-12 text-center text-text-dim">No top decks found. Try a different format filter.</p>
		{/if}
	{/if}

	<!-- Loading individual deck -->
	{#if loadingDeck}
		<div class="flex flex-col items-center gap-3 py-16">
			<LoadingSpinner size="lg" />
			<p class="text-text-dim">Loading deck...</p>
		</div>
	{/if}

	<!-- Deck display -->
	{#if result}
		<div class="mb-4 flex flex-wrap items-center gap-3">
			<button
				class="text-sm text-text-dim hover:text-text"
				onclick={() => (result = null)}
			>
				&larr; Back to list
			</button>
			<span class="inline-flex items-center gap-1.5 rounded-full border border-monster/30 bg-monster/10 px-3 py-1 text-xs font-medium text-monster">
				Paper Deck
			</span>
			{#if result.player}
				<span class="text-xs text-text-dim">
					by <span class="text-text">{result.player}</span>
				</span>
			{/if}
			{#if result.tournament}
				<span class="text-xs text-text-dim">{result.tournament}</span>
			{/if}
			{#if result.sourceUrl}
				<a
					href={result.sourceUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="text-xs text-gold hover:text-gold-dim"
				>
					View on YugioHMeta &rarr;
				</a>
			{/if}
		</div>

		<!-- Actions -->
		<div class="mb-6 flex flex-wrap gap-2">
			<button
				class="rounded-lg bg-fusion px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-80"
				onclick={sendToBuilder}
			>
				Edit in Deck Builder
			</button>
			<button
				class="rounded-lg bg-gold px-4 py-2 text-sm font-medium text-void transition-colors hover:bg-gold-dim"
				onclick={handleExportYDK}
			>
				Export YDK
			</button>
			<button
				class="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-dim transition-colors hover:border-gold/50 hover:text-text"
				onclick={handleExportText}
			>
				Export Text
			</button>
		</div>

		<!-- Summary -->
		<div class="mb-6 rounded-lg bg-surface-2 px-4 py-3 text-sm text-text-dim">
			<span class="font-medium capitalize text-text">{result.deckType}</span> deck:
			<span class="text-monster">{result.main.length} main</span>,
			<span class="text-fusion">{result.extra.length} extra</span>,
			<span class="text-link">{result.side.length} side</span>
		</div>

		<!-- Deck zones -->
		<div class="space-y-4">
			<DeckZone
				title="Main Deck ({result.main.length})"
				cards={result.main}
				min={40}
				max={60}
				onselect={(card) => (selectedCard = card)}
			/>
			<DeckZone
				title="Extra Deck ({result.extra.length})"
				cards={result.extra}
				max={15}
				onselect={(card) => (selectedCard = card)}
			/>
			<DeckZone
				title="Side Deck ({result.side.length})"
				cards={result.side}
				max={15}
				onselect={(card) => (selectedCard = card)}
			/>
		</div>
	{/if}
</div>

{#if selectedCard}
	<CardDetail card={selectedCard} onclose={() => (selectedCard = null)} />
{/if}
