<script>
	import { generateDeck } from '$lib/services/api.js';
	import { loadDeck, clearDeck } from '$lib/stores/deck.svelte.js';
	import { goto } from '$app/navigation';
	import ArchetypeSelector from '$lib/components/ArchetypeSelector.svelte';
	import DeckZone from '$lib/components/DeckZone.svelte';
	import CardDetail from '$lib/components/CardDetail.svelte';
	import LoadingSpinner from '$lib/components/LoadingSpinner.svelte';
	import FormatBadge from '$lib/components/FormatBadge.svelte';
	import { exportToYDK, exportToText, downloadFile } from '$lib/utils/ydk-export.js';

	let selectedArchetype = $state('');
	let generating = $state(false);
	let error = $state('');
	let result = $state(null);
	let selectedCard = $state(null);

	async function handleGenerate() {
		if (!selectedArchetype) {
			error = 'Please select an archetype first.';
			return;
		}
		error = '';
		generating = true;
		result = null;

		try {
			const data = await generateDeck(selectedArchetype);
			if (data.error) {
				error = data.error;
			} else {
				result = data;
			}
		} catch {
			error = 'Failed to generate deck. Please try again.';
		}
		generating = false;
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
		downloadFile(content, `${selectedArchetype}-deck.ydk`);
	}

	function handleExportText() {
		if (!result) return;
		const content = exportToText(result.main, result.extra, result.side);
		downloadFile(content, `${selectedArchetype}-deck.txt`);
	}

	function getTrendIcon(trend) {
		if (trend === 'up') return '↑';
		if (trend === 'down') return '↓';
		return '→';
	}

	function getTrendColor(trend) {
		if (trend === 'up') return 'text-spell';
		if (trend === 'down') return 'text-forbidden';
		return 'text-text-dim';
	}

	function getCardFormatInfo(card) {
		const formats = card.misc_info?.[0]?.formats || [];
		const inMD = formats.includes('Master Duel');
		if (inMD) return null;
		const inTCG = formats.includes('TCG');
		const inOCG = formats.includes('OCG');
		if (inOCG && !inTCG) return 'OCG';
		if (inTCG && !inOCG) return 'TCG';
		if (inOCG && inTCG) return 'OCG/TCG';
		return null;
	}
</script>

<svelte:head>
	<title>Master Duel Generator - YGO Deck</title>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-8">
	<div class="mb-6 flex items-center gap-3">
		<a href="/generator" class="text-text-dim hover:text-text">&larr;</a>
		<h1 class="text-3xl font-bold text-gold">Master Duel Generator</h1>
		<span class="rounded-full border border-link/30 bg-link/10 px-2 py-0.5 text-xs font-medium text-link">Master Duel</span>
	</div>

	<div class="mb-6 rounded-xl border border-border bg-surface p-6">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end">
			<div class="flex-1">
				<ArchetypeSelector onselect={(name) => (selectedArchetype = name)} />
			</div>
			<button
				class="rounded-lg bg-gold px-6 py-2.5 text-sm font-semibold text-void transition-colors hover:bg-gold-dim disabled:opacity-50"
				onclick={handleGenerate}
				disabled={generating || !selectedArchetype}
			>
				{generating ? 'Generating...' : 'Generate Deck'}
			</button>
		</div>

		{#if error}
			<p class="mt-3 text-sm text-forbidden">{error}</p>
		{/if}
	</div>

	{#if generating}
		<div class="flex flex-col items-center gap-3 py-16">
			<LoadingSpinner size="lg" />
			<p class="text-text-dim">Fetching meta data for {selectedArchetype}...</p>
		</div>
	{/if}

	{#if result}
		<!-- Source info badge -->
		<div class="mb-4 flex flex-wrap items-center gap-3">
			{#if result.source === 'masterduelmeta'}
				<span class="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold">
					<svg class="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
						<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
					</svg>
					Meta Deck
				</span>
			{:else}
				<span class="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-text-dim">
					Generated
				</span>
			{/if}

			{#if result.author}
				<span class="text-xs text-text-dim">
					by <span class="text-text">{result.author}</span>
				</span>
			{/if}

			{#if result.duelRating}
				<span class="text-xs text-text-dim">
					Rating: <span class="font-medium text-accent">{Math.round(result.duelRating)}</span>
				</span>
			{/if}

			{#if result.sourceUrl}
				<a
					href={result.sourceUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="text-xs text-gold hover:text-gold-dim"
				>
					View on MDM &rarr;
				</a>
			{/if}
		</div>

		<!-- Meta power info -->
		{#if result.meta}
			<div class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
				<div class="rounded-lg border border-border bg-surface p-3 text-center">
					<div class="text-xs text-text-dim">Power</div>
					<div class="mt-1 text-lg font-bold text-gold">{result.meta.power.toFixed(1)}</div>
					{#if result.meta.powerTrend}
						<div class="text-xs {getTrendColor(result.meta.powerTrend)}">
							{getTrendIcon(result.meta.powerTrend)} {result.meta.powerTrend}
						</div>
					{/if}
				</div>
				<div class="rounded-lg border border-border bg-surface p-3 text-center">
					<div class="text-xs text-text-dim">Popularity</div>
					<div class="mt-1 text-lg font-bold text-accent">{result.meta.popularity.toFixed(1)}</div>
				</div>
				<div class="rounded-lg border border-border bg-surface p-3 text-center sm:col-span-1 col-span-2">
					<div class="text-xs text-text-dim">Source</div>
					<div class="mt-1 text-sm font-medium text-text">
						{result.source === 'masterduelmeta' ? 'Master Duel Meta' : 'YGOProDeck'}
					</div>
				</div>
			</div>
		{/if}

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
			Generated <span class="font-medium text-text">{result.archetype}</span> deck:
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
				formatInfo={getCardFormatInfo}
			/>
			<DeckZone
				title="Extra Deck ({result.extra.length})"
				cards={result.extra}
				max={15}
				onselect={(card) => (selectedCard = card)}
				formatInfo={getCardFormatInfo}
			/>
			<DeckZone
				title="Side Deck ({result.side.length})"
				cards={result.side}
				max={15}
				onselect={(card) => (selectedCard = card)}
				formatInfo={getCardFormatInfo}
			/>
		</div>
	{/if}
</div>

{#if selectedCard}
	<CardDetail card={selectedCard} onclose={() => (selectedCard = null)} formatLabel={getCardFormatInfo(selectedCard)} />
{/if}
