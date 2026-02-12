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

export async function GET() {
	const cache = globalThis.__ygoCache;
	const cached = cache.get('archetypes');

	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return json(cached.data);
	}

	if (!consumeToken()) {
		return json({ error: 'Rate limited' }, { status: 429 });
	}

	try {
		const res = await fetch(`${YGOPRODECK}/archetypes.php`);
		if (!res.ok) {
			return json({ error: 'Failed to fetch archetypes' }, { status: res.status });
		}
		const data = await res.json();
		cache.set('archetypes', { data, timestamp: Date.now(), ttl: CACHE_TTL });
		return json(data);
	} catch (err) {
		return json({ error: 'Failed to fetch archetypes' }, { status: 500 });
	}
}
