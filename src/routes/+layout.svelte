<script>
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { children } = $props();
</script>

<div class="flex min-h-screen flex-col bg-void">
	<Header />
	<main class="flex-1">
		{@render children()}
	</main>
	<Footer />
</div>
