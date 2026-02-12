<svelte:head>
	<title>YGO Deck - Yu-Gi-Oh! Deck Generator</title>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-16">
	<!-- Hero -->
	<section class="relative mb-20 text-center">
		<div class="absolute inset-0 -top-8 mx-auto h-64 w-96 rounded-full bg-gold/10 blur-[100px]"></div>
		<h1 class="relative mb-4 text-5xl font-bold tracking-tight text-text md:text-6xl">
			YGO <span class="text-gold">Deck</span> Generator
		</h1>
		<p class="relative mx-auto max-w-2xl text-lg text-text-dim">
			Build, search, and generate optimal decks for Yu-Gi-Oh!
			Powered by <span class="text-gold">Master Duel Meta</span>, <span class="text-gold">Yu-Gi-Oh! Meta</span> & <span class="text-gold">YGOProDeck</span> data.
		</p>
	</section>

	<!-- Features -->
	<section class="grid gap-6 md:grid-cols-2">
		<a
			href="/search"
			class="group rounded-xl border border-border bg-surface p-6 transition-all hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
		>
			<div class="mb-3 text-3xl">
				<svg class="h-8 w-8 text-spell" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
			</div>
			<h2 class="mb-2 text-xl font-semibold text-text group-hover:text-gold">Card Search</h2>
			<p class="text-sm text-text-dim">
				Browse and search the entire card database. Filter by type, attribute, archetype, and more.
			</p>
		</a>

		<a
			href="/deck-builder"
			class="group rounded-xl border border-border bg-surface p-6 transition-all hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
		>
			<div class="mb-3">
				<svg class="h-8 w-8 text-monster" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
				</svg>
			</div>
			<h2 class="mb-2 text-xl font-semibold text-text group-hover:text-gold">Deck Builder</h2>
			<p class="text-sm text-text-dim">
				Manually build your deck with Main, Extra, and Side zones. Validates banlist and copy limits.
			</p>
		</a>

		<a
			href="/generator/master-duel"
			class="group rounded-xl border border-gold/20 bg-surface p-6 transition-all hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
		>
			<div class="mb-3">
				<svg class="h-8 w-8 text-link" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
				</svg>
			</div>
			<h2 class="mb-2 text-xl font-semibold text-text group-hover:text-gold">Master Duel</h2>
			<p class="text-sm text-text-dim">
				Auto-generate competitive decks from Master Duel Meta tournament data.
			</p>
		</a>

		<a
			href="/generator/paper"
			class="group rounded-xl border border-gold/20 bg-surface p-6 transition-all hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
		>
			<div class="mb-3">
				<svg class="h-8 w-8 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
				</svg>
			</div>
			<h2 class="mb-2 text-xl font-semibold text-text group-hover:text-gold">Paper (TCG/OCG)</h2>
			<p class="text-sm text-text-dim">
				Browse top tournament winning decklists from Yu-Gi-Oh! Meta for TCG and OCG formats.
			</p>
		</a>
	</section>
</div>
