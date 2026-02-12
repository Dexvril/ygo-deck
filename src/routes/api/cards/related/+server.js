import { json } from '@sveltejs/kit';

const YGOPRODECK = 'https://db.ygoprodeck.com/api/v7';
const CACHE_TTL = 2 * 60 * 60 * 1000;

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

async function fetchYgoPro(params, cacheKey) {
	const cache = globalThis.__ygoCache;
	const cached = cache.get(cacheKey);
	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return cached.data;
	}
	if (!consumeToken()) return null;
	const res = await fetch(`${YGOPRODECK}/cardinfo.php?${params.toString()}`);
	if (!res.ok) return null;
	const data = await res.json();
	cache.set(cacheKey, { data, timestamp: Date.now(), ttl: CACHE_TTL });
	return data;
}

export async function GET({ url }) {
	const fname = url.searchParams.get('fname');
	const type = url.searchParams.get('type');
	const attribute = url.searchParams.get('attribute');
	const race = url.searchParams.get('race');
	const level = url.searchParams.get('level');
	const link = url.searchParams.get('link');
	const sort = url.searchParams.get('sort');
	const num = url.searchParams.get('num') || '40';

	if (!fname) {
		return json({ data: [], meta: { total: 0 } });
	}

	try {
		// Step 1: Search by name (fuzzy match)
		const nameParams = new URLSearchParams();
		nameParams.set('fname', fname);
		if (type) nameParams.set('type', type);
		if (attribute) nameParams.set('attribute', attribute);
		if (race) nameParams.set('race', race);
		if (level) nameParams.set('level', level);
		if (link) nameParams.set('link', link);
		if (sort) nameParams.set('sort', sort);
		nameParams.set('num', num);

		const nameKey = `related:name:${[...nameParams].sort().map(([k, v]) => `${k}=${v}`).join('&')}`;
		const nameData = await fetchYgoPro(nameParams, nameKey);
		const nameResults = nameData?.data || [];

		// Step 2: Find archetype from first result
		let archetype = null;
		for (const card of nameResults) {
			if (card.archetype) {
				archetype = card.archetype;
				break;
			}
		}

		// If no archetype found, try exact name match to get archetype
		if (!archetype && fname.length >= 3) {
			const exactParams = new URLSearchParams();
			exactParams.set('fname', fname);
			exactParams.set('num', '5');
			const exactKey = `related:exact:${fname}`;
			const exactData = await fetchYgoPro(exactParams, exactKey);
			const exactResults = exactData?.data || [];
			for (const card of exactResults) {
				if (card.archetype) {
					archetype = card.archetype;
					break;
				}
			}
		}

		// Step 3: Fetch archetype cards if found
		let archResults = [];
		if (archetype) {
			const archParams = new URLSearchParams();
			archParams.set('archetype', archetype);
			if (type) archParams.set('type', type);
			if (attribute) archParams.set('attribute', attribute);
			if (race) archParams.set('race', race);
			if (level) archParams.set('level', level);
			if (link) archParams.set('link', link);
			if (sort) archParams.set('sort', sort);
			archParams.set('num', '100');

			const archKey = `related:arch:${[...archParams].sort().map(([k, v]) => `${k}=${v}`).join('&')}`;
			const archData = await fetchYgoPro(archParams, archKey);
			archResults = archData?.data || [];
		}

		// Step 4: Merge and deduplicate — name matches first, then archetype cards
		const seen = new Set();
		const merged = [];

		for (const card of nameResults) {
			if (!seen.has(card.id)) {
				seen.add(card.id);
				merged.push(card);
			}
		}

		for (const card of archResults) {
			if (!seen.has(card.id)) {
				seen.add(card.id);
				merged.push(card);
			}
		}

		return json({
			data: merged.slice(0, parseInt(num)),
			meta: {
				total: merged.length,
				archetype: archetype || null
			}
		});
	} catch (err) {
		console.error('Related search error:', err);
		return json({ data: [], error: 'Search failed' }, { status: 500 });
	}
}
