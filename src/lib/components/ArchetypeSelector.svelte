<script>
	import { onMount } from 'svelte';
	import { getArchetypes } from '$lib/services/api.js';

	let { onselect = () => {} } = $props();

	let archetypes = $state([]);
	let query = $state('');
	let selected = $state('');
	let open = $state(false);
	let loading = $state(true);

	let filtered = $derived(
		query
			? archetypes.filter((a) => a.archetype_name.toLowerCase().includes(query.toLowerCase())).slice(0, 50)
			: archetypes.slice(0, 50)
	);

	onMount(async () => {
		try {
			const data = await getArchetypes();
			archetypes = Array.isArray(data) ? data : [];
		} catch {
			archetypes = [];
		}
		loading = false;
	});

	function select(name) {
		selected = name;
		query = name;
		open = false;
		onselect(name);
	}
</script>

<div class="relative">
	<label class="mb-1 block text-sm font-medium text-text-dim">Select Archetype</label>
	<input
		type="text"
		bind:value={query}
		onfocus={() => (open = true)}
		oninput={() => (open = true)}
		placeholder={loading ? 'Loading archetypes...' : 'Type to search archetypes...'}
		disabled={loading}
		class="w-full rounded-lg border border-border bg-surface-2 px-4 py-2.5 text-sm text-text placeholder:text-text-dim focus:border-gold/50 focus:outline-none disabled:opacity-50"
	/>

	{#if open && filtered.length > 0}
		<div class="absolute z-40 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-border bg-surface shadow-xl">
			{#each filtered as arch}
				<button
					class="w-full px-4 py-2 text-left text-sm transition-colors hover:bg-surface-2 {arch.archetype_name === selected
						? 'text-gold'
						: 'text-text'}"
					onclick={() => select(arch.archetype_name)}
				>
					{arch.archetype_name}
				</button>
			{/each}
		</div>
	{/if}
</div>

<!-- Close dropdown on outside click -->
<svelte:window onclick={() => setTimeout(() => (open = false), 150)} />
