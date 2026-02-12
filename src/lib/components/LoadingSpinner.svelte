<script>
	let { size = 'md' } = $props();

	const sizes = {
		sm: 'h-4 w-4',
		md: 'h-8 w-8',
		lg: 'h-12 w-12'
	};
</script>

<div class="flex items-center justify-center">
	<div class="animate-spin rounded-full border-2 border-border border-t-gold {sizes[size]}"></div>
</div>
