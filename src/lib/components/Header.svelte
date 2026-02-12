<script>
	import { page } from '$app/stores';

	let mobileOpen = $state(false);

	const nav = [
		{ label: 'Search', href: '/search' },
		{ label: 'Deck Builder', href: '/deck-builder' },
		{ label: 'Master Duel', href: '/generator/master-duel' },
		{ label: 'Paper', href: '/generator/paper' }
	];
</script>

<header class="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-md">
	<div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
		<a href="/" class="flex items-center gap-2 text-gold no-underline hover:text-gold-dim">
			<span class="text-xl font-bold tracking-tight">YGO Deck</span>
		</a>

		<!-- Desktop nav -->
		<nav class="hidden items-center gap-6 md:flex">
			{#each nav as item}
				<a
					href={item.href}
					class="text-sm font-medium transition-colors {$page.url.pathname === item.href
						? 'text-gold'
						: 'text-text-dim hover:text-text'}"
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<!-- Mobile toggle -->
		<button
			class="text-text-dim hover:text-text md:hidden"
			onclick={() => (mobileOpen = !mobileOpen)}
			aria-label="Toggle menu"
		>
			<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				{#if mobileOpen}
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				{:else}
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
				{/if}
			</svg>
		</button>
	</div>

	<!-- Mobile nav -->
	{#if mobileOpen}
		<nav class="border-t border-border px-4 pb-4 md:hidden">
			{#each nav as item}
				<a
					href={item.href}
					class="block py-2 text-sm font-medium {$page.url.pathname === item.href
						? 'text-gold'
						: 'text-text-dim hover:text-text'}"
					onclick={() => (mobileOpen = false)}
				>
					{item.label}
				</a>
			{/each}
		</nav>
	{/if}
</header>
