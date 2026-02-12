<script>
	let { format = '' } = $props();

	let color = $derived(
		format === 'OCG'
			? 'border-fusion/40 bg-fusion/10 text-fusion'
			: format === 'TCG'
				? 'border-link/40 bg-link/10 text-link'
				: 'border-monster/40 bg-monster/10 text-monster'
	);
</script>

{#if format}
	<span class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold {color}">
		{format}
	</span>
{/if}
