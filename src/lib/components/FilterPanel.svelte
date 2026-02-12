<script>
	import { ATTRIBUTES, RACES, LEVELS, TYPE_CATEGORIES, SORT_OPTIONS } from '$lib/utils/constants.js';

	let { onchange = () => {} } = $props();

	let type = $state('');
	let attribute = $state('');
	let race = $state('');
	let level = $state('');
	let sort = $state('');

	function handleChange() {
		onchange({ type, attribute, race, level, sort });
	}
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
		<option value="">All Races</option>
		{#each RACES as r}
			<option value={r}>{r}</option>
		{/each}
	</select>

	<select
		bind:value={level}
		onchange={handleChange}
		class="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text focus:border-gold/50 focus:outline-none"
	>
		<option value="">All Levels</option>
		{#each LEVELS as l}
			<option value={l}>Level {l}</option>
		{/each}
	</select>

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
