import { json } from '@sveltejs/kit';

const YGOPRODECK = 'https://db.ygoprodeck.com/api/v7';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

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
	const list = url.searchParams.get('list') || 'tcg';
	const cacheKey = `banlist:${list}`;
	const cache = globalThis.__ygoCache;
	const cached = cache.get(cacheKey);

	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return json(cached.data);
	}

	if (!consumeToken()) {
		return json({ error: 'Rate limited' }, { status: 429 });
	}

	try {
		const results = {};

		for (const status of ['Forbidden', 'Limited', 'Semi-Limited']) {
			const res = await fetch(`${YGOPRODECK}/cardinfo.php?banlist=${status.toLowerCase()}`);
			if (res.ok) {
				const data = await res.json();
				if (data.data) {
					for (const card of data.data) {
						results[card.id] = {
							name: card.name,
							status,
							id: card.id
						};
					}
				}
			}
		}

		const data = { banlist: results };
		cache.set(cacheKey, { data, timestamp: Date.now(), ttl: CACHE_TTL });
		return json(data);
	} catch (err) {
		return json({ error: 'Failed to fetch banlist' }, { status: 500 });
	}
}
