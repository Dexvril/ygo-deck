import { json } from '@sveltejs/kit';

const YGOPRODECK = 'https://db.ygoprodeck.com/api/v7';
const CACHE_TTL = 2 * 60 * 60 * 1000; // 2 hours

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

export async function GET({ url }) {
	const params = new URLSearchParams();
	const allowed = [
		'fname', 'name', 'type', 'attribute', 'race', 'level',
		'archetype', 'sort', 'num', 'offset', 'staple', 'banlist',
		'atk', 'def', 'link', 'scale', 'format'
	];

	for (const key of allowed) {
		const val = url.searchParams.get(key);
		if (val) params.set(key, val);
	}

	const cacheKey = `cards:${[...params].sort().map(([k, v]) => `${k}=${v}`).join('&')}`;
	const cache = globalThis.__ygoCache;
	const cached = cache.get(cacheKey);

	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return json(cached.data);
	}

	if (!consumeToken()) {
		return json({ error: 'Rate limited. Try again shortly.' }, { status: 429 });
	}

	try {
		const res = await fetch(`${YGOPRODECK}/cardinfo.php?${params.toString()}`);
		if (!res.ok) {
			const text = await res.text();
			return json({ error: text || 'Upstream API error', data: [] }, { status: res.status });
		}
		const data = await res.json();
		cache.set(cacheKey, { data, timestamp: Date.now(), ttl: CACHE_TTL });
		return json(data);
	} catch (err) {
		return json({ error: 'Failed to fetch card data', data: [] }, { status: 500 });
	}
}
