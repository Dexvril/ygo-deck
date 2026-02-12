<script>
	let { placeholder = 'Search cards...', onsearch = () => {} } = $props();

	let query = $state('');
	let timeout = $state(null);

	function handleInput() {
		clearTimeout(timeout);
		timeout = setTimeout(() => {
			onsearch(query);
		}, 400);
	}

	function handleKeydown(e) {
		if (e.key === 'Enter') {
			clearTimeout(timeout);
			onsearch(query);
		}
	}
</script>

<div class="relative">
	<svg
		class="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-dim"
		fill="none"
		stroke="currentColor"
		viewBox="0 0 24 24"
	>
		<path
			stroke-linecap="round"
			stroke-linejoin="round"
			stroke-width="2"
			d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
		/>
	</svg>
	<input
		type="text"
		bind:value={query}
		oninput={handleInput}
		onkeydown={handleKeydown}
		{placeholder}
		class="w-full rounded-lg border border-border bg-surface-2 py-2.5 pr-4 pl-10 text-sm text-text placeholder:text-text-dim focus:border-gold/50 focus:outline-none"
	/>
</div>
