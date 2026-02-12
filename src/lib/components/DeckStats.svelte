<script>
	import { deck } from '$lib/stores/deck.svelte.js';

	let mainCount = $derived(deck.main.length);
	let extraCount = $derived(deck.extra.length);
	let sideCount = $derived(deck.side.length);
	let monsterCount = $derived(deck.main.filter((c) => c.type?.includes('Monster')).length);
	let spellCount = $derived(deck.main.filter((c) => c.type?.includes('Spell')).length);
	let trapCount = $derived(deck.main.filter((c) => c.type?.includes('Trap')).length);
	let isValid = $derived(mainCount >= 40 && mainCount <= 60 && extraCount <= 15 && sideCount <= 15);

	function pct(n) {
		if (mainCount === 0) return 0;
		return Math.round((n / mainCount) * 100);
	}
</script>

<div class="rounded-xl border border-border bg-surface p-4">
	<h3 class="mb-3 font-semibold text-text">Deck Stats</h3>

	<div class="space-y-3">
		<!-- Card counts -->
		<div class="grid grid-cols-3 gap-2 text-center text-sm">
			<div class="rounded-lg bg-surface-2 p-2">
				<div class="font-bold text-monster">{mainCount}</div>
				<div class="text-xs text-text-dim">Main</div>
			</div>
			<div class="rounded-lg bg-surface-2 p-2">
				<div class="font-bold text-fusion">{extraCount}</div>
				<div class="text-xs text-text-dim">Extra</div>
			</div>
			<div class="rounded-lg bg-surface-2 p-2">
				<div class="font-bold text-link">{sideCount}</div>
				<div class="text-xs text-text-dim">Side</div>
			</div>
		</div>

		<!-- Type ratio -->
		{#if mainCount > 0}
			<div class="space-y-1.5">
				<div class="flex items-center gap-2 text-sm">
					<span class="w-16 text-text-dim">Monster</span>
					<div class="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
						<div class="h-full rounded-full bg-monster" style="width: {pct(monsterCount)}%"></div>
					</div>
					<span class="w-8 text-right text-xs text-text-dim">{monsterCount}</span>
				</div>
				<div class="flex items-center gap-2 text-sm">
					<span class="w-16 text-text-dim">Spell</span>
					<div class="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
						<div class="h-full rounded-full bg-spell" style="width: {pct(spellCount)}%"></div>
					</div>
					<span class="w-8 text-right text-xs text-text-dim">{spellCount}</span>
				</div>
				<div class="flex items-center gap-2 text-sm">
					<span class="w-16 text-text-dim">Trap</span>
					<div class="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
						<div class="h-full rounded-full bg-trap" style="width: {pct(trapCount)}%"></div>
					</div>
					<span class="w-8 text-right text-xs text-text-dim">{trapCount}</span>
				</div>
			</div>
		{/if}

		<!-- Valid indicator -->
		<div class="text-center text-sm">
			{#if isValid}
				<span class="font-medium text-spell">Deck is valid</span>
			{:else}
				<span class="font-medium text-forbidden">Deck needs 40-60 main deck cards</span>
			{/if}
		</div>
	</div>
</div>
