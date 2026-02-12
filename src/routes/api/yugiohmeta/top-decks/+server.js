import { json } from '@sveltejs/kit';

const CACHE_TTL = 2 * 60 * 60 * 1000; // 2 hours
const BASE_URL = 'https://www.yugiohmeta.com';

function consumeToken() {
	const rl = globalThis.__ygoRateLimiter;
	const now = Date.now();
	const elapsed = (now - rl.lastRefill) / 1000;
	rl.tokens = Math.min(rl.maxTokens, rl.tokens + elapsed * rl.refillRate);
	rl.lastRefill = now;
	if (rl.tokens < 1) return false;
	rl.tokens -= 1;
	return true;
}

function parseTopDecksHtml(html) {
	const decks = [];

	// Match deck links: /top-decks/{tournament}/{deck-type}/{player}/{id}/
	const linkRegex = /href="(\/top-decks\/[^"]+?)"/g;
	const seen = new Set();
	let match;

	while ((match = linkRegex.exec(html)) !== null) {
		const path = match[1];
		// Must have at least 4 path segments after /top-decks/
		const parts = path.replace(/^\/top-decks\//, '').replace(/\/$/, '').split('/');
		if (parts.length < 4) continue;

		const key = path;
		if (seen.has(key)) continue;
		seen.add(key);

		const tournament = decodeURIComponent(parts[0]).replace(/-/g, ' ');
		const deckType = decodeURIComponent(parts[1]).replace(/-/g, ' ');
		const player = decodeURIComponent(parts[2]);

		decks.push({
			path,
			tournament,
			deckType,
			player,
			url: `${BASE_URL}${path}`
		});
	}

	// Try to extract format info (TCG/OCG) from surrounding context
	// Look for format indicators near deck entries
	const formatRegex = /(?:TCG|OCG)/g;
	const formats = [];
	let fmatch;
	while ((fmatch = formatRegex.exec(html)) !== null) {
		formats.push({ index: fmatch.index, format: fmatch[0] });
	}

	return decks.slice(0, 50); // Limit to 50 most recent
}

export async function GET({ url }) {
	const format = url.searchParams.get('format') || ''; // tcg, ocg, or empty for all

	const cache = globalThis.__ygoCache;
	const cacheKey = `yugiohmeta:topdecks:${format}`;
	const cached = cache.get(cacheKey);

	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return json(cached.data);
	}

	if (!consumeToken()) {
		return json({ error: 'Rate limited' }, { status: 429 });
	}

	try {
		const res = await fetch(`${BASE_URL}/top-decks`, {
			headers: {
				'User-Agent': 'Mozilla/5.0 (compatible; YGODeckBuilder/1.0)',
				'Accept': 'text/html'
			}
		});

		if (!res.ok) {
			return json({ error: 'Failed to fetch from yugiohmeta' }, { status: res.status });
		}

		const html = await res.text();
		let decks = parseTopDecksHtml(html);

		// Filter by format if requested
		if (format) {
			const fLower = format.toLowerCase();
			decks = decks.filter((d) => {
				const tournLower = d.tournament.toLowerCase();
				return tournLower.includes(fLower);
			});
		}

		cache.set(cacheKey, { data: decks, timestamp: Date.now(), ttl: CACHE_TTL });
		return json(decks);
	} catch (err) {
		console.error('YugioHMeta scrape error:', err);
		return json({ error: 'Failed to fetch top decks' }, { status: 500 });
	}
}
