<script>
	import { deck } from '$lib/stores/deck.svelte.js';
	import { exportToYDK, exportToText, downloadFile } from '$lib/utils/ydk-export.js';

	function handleExportYDK() {
		const content = exportToYDK(deck.main, deck.extra, deck.side);
		downloadFile(content, 'deck.ydk');
	}

	function handleExportText() {
		const content = exportToText(deck.main, deck.extra, deck.side);
		downloadFile(content, 'deck.txt');
	}
</script>

<div class="flex gap-2">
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
