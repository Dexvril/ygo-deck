<script>
	let { status = null } = $props();

	const config = {
		Banned: { label: 'F', bg: 'bg-forbidden' },
		Forbidden: { label: 'F', bg: 'bg-forbidden' },
		Limited: { label: 'L', bg: 'bg-limited' },
		'Semi-Limited': { label: 'SL', bg: 'bg-semi-limited' }
	};

	let display = $derived(config[status]);
</script>

{#if display}
	<span
		class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold text-void {display.bg}"
		title={status}
	>
		{display.label}
	</span>
{/if}
