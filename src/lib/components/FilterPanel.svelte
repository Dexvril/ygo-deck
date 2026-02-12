<script>
	import { ATTRIBUTES, RACES, LEVELS, LINK_RATINGS, TYPE_CATEGORIES, SORT_OPTIONS } from '$lib/utils/constants.js';

	let { onchange = () => {} } = $props();

	let type = $state('');
	let attribute = $state('');
	let race = $state('');
	let levelCategory = $state('');
	let levelValue = $state('');
	let sort = $state('');

	function handleChange() {
		let level = '';
		let link = '';
		let filterType = type;

		if (levelCategory === 'rank' && levelValue) {
			level = levelValue;
			if (!filterType) filterType = 'XYZ Monster';
		} else if (levelCategory === 'link' && levelValue) {
			link = levelValue;
			if (!filterType) filterType = 'Link Monster';
		} else if (levelCategory === 'lvl' && levelValue) {
			level = levelValue;
		}

		onchange({ type: filterType, attribute, race, level, link, sort });
	}

	function selectLevelCategory(cat) {
		if (levelCategory === cat) {
			levelCategory = '';
			levelValue = '';
		} else {
			levelCategory = cat;
			levelValue = '';
		}
		handleChange();
	}

	let levelOptions = $derived(
		levelCategory === 'link' ? LINK_RATINGS : LEVELS
	);

	let levelLabel = $derived(
		levelCategory === 'rank' ? 'Rank' : levelCategory === 'link' ? 'Link' : 'Level'
	);
</script>

<div class="flex flex-wrap gap-2">
	<select
		bind:value={type}
		onchange={handleChange}
		class="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-gold/50 focus:outline-none"
	>
		{#each TYPE_CATEGORIES as opt}
			<option value={opt.value}>{opt.label}</option>
		{/each}
	</select>

	<select
		bind:value={attribute}
		onchange={handleChange}
		class="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-gold/50 focus:outline-none"
	>
		<option value="">All Attributes</option>
		{#each ATTRIBUTES as attr}
			<option value={attr}>{attr}</option>
		{/each}
	</select>

	<select
		bind:value={race}
		onchange={handleChange}
		class="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-gold/50 focus:outline-none"
	>
		<option value="">All Types</option>
		{#each RACES as r}
			<option value={r}>{r}</option>
		{/each}
	</select>

	<!-- Lvl / Rank / Link category buttons -->
	<div class="flex items-center gap-1">
		{#each ['lvl', 'rank', 'link'] as cat}
			<button
				class="rounded-lg border px-3 py-2 text-sm font-medium transition-colors {levelCategory === cat
					? 'border-gold/50 bg-gold/10 text-gold'
					: 'border-border bg-surface-2 text-text-dim hover:border-gold/30 hover:text-text'}"
				onclick={() => selectLevelCategory(cat)}
			>
				{cat === 'lvl' ? 'Lvl' : cat === 'rank' ? 'Rank' : 'Link'}
			</button>
		{/each}

		{#if levelCategory}
			<select
				bind:value={levelValue}
				onchange={handleChange}
				class="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-gold/50 focus:outline-none"
			>
				<option value="">{levelLabel} All</option>
				{#each levelOptions as l}
					<option value={l}>{levelLabel} {l}</option>
				{/each}
			</select>
		{/if}
	</div>

	<select
		bind:value={sort}
		onchange={handleChange}
		class="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-gold/50 focus:outline-none"
	>
		{#each SORT_OPTIONS as opt}
			<option value={opt.value}>{opt.label}</option>
		{/each}
	</select>
</div>
