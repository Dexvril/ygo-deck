import { json } from '@sveltejs/kit';

const MDM = 'https://www.masterduelmeta.com/api/v1';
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

async function fetchCached(url, cacheKey) {
	const cache = globalThis.__ygoCache;
	const cached = cache.get(cacheKey);
	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return cached.data;
	}
	if (!consumeToken()) return null;
	const res = await fetch(url);
	if (!res.ok) return null;
	const data = await res.json();
	cache.set(cacheKey, { data, timestamp: Date.now(), ttl: CACHE_TTL });
	return data;
}

export async function GET() {
	try {
		const data = await fetchCached(
			`${MDM}/deck-types?limit=30&power[$gte]=1&sortBy=-power&fields=name,power,powerTrend,masterPopRank`,
			'mdm:tierlist'
		);

		if (!Array.isArray(data)) {
			return json([]);
		}

		const tierlist = data.map((d) => ({
			name: d.name,
			power: d.power || 0,
			trend: d.powerTrend || '',
			popularity: d.masterPopRank || 0
		}));

		return json(tierlist);
	} catch {
		return json([]);
	}
}
