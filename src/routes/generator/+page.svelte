<svelte:head>
	<title>Deck Generator - YGO Deck</title>
</svelte:head>

<div class="mx-auto max-w-4xl px-4 py-16">
	<section class="mb-12 text-center">
		<h1 class="mb-4 text-4xl font-bold text-gold">Deck Generator</h1>
		<p class="text-text-dim">Choose your format to generate competitive decks.</p>
	</section>

	<div class="grid gap-6 md:grid-cols-2">
		<a
			href="/generator/master-duel"
			class="group rounded-xl border border-border bg-surface p-8 transition-all hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
		>
			<div class="mb-4 flex items-center gap-3">
				<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-link/10">
					<svg class="h-6 w-6 text-link" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
					</svg>
				</div>
				<h2 class="text-2xl font-bold text-text group-hover:text-gold">Master Duel</h2>
			</div>
			<p class="text-sm text-text-dim">
				Generate competitive decks from <span class="text-gold">Master Duel Meta</span> tournament data.
				Real ladder and tournament winning decklists.
			</p>
			<div class="mt-4 text-xs text-text-dim">Source: masterduelmeta.com</div>
		</a>

		<a
			href="/generator/paper"
			class="group rounded-xl border border-border bg-surface p-8 transition-all hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5"
		>
			<div class="mb-4 flex items-center gap-3">
				<div class="flex h-12 w-12 items-center justify-center rounded-lg bg-monster/10">
					<svg class="h-6 w-6 text-monster" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
					</svg>
				</div>
				<h2 class="text-2xl font-bold text-text group-hover:text-gold">Paper (TCG/OCG)</h2>
			</div>
			<p class="text-sm text-text-dim">
				Browse top tournament decks from <span class="text-gold">Yu-Gi-Oh! Meta</span>.
				Real paper tournament winning decklists for TCG and OCG formats.
			</p>
			<div class="mt-4 text-xs text-text-dim">Source: yugiohmeta.com</div>
		</a>
	</div>
</div>
