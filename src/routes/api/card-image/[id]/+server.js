const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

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

export async function GET({ params }) {
	const { id } = params;
	const cacheKey = `img:${id}`;
	const cache = globalThis.__ygoCache;
	const cached = cache.get(cacheKey);

	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return new Response(cached.data, {
			headers: {
				'Content-Type': 'image/jpg',
				'Cache-Control': 'public, max-age=604800'
			}
		});
	}

	if (!consumeToken()) {
		return new Response('Rate limited', { status: 429 });
	}

	try {
		const imageUrl = `https://images.ygoprodeck.com/images/cards_small/${id}.jpg`;
		const res = await fetch(imageUrl);

		if (!res.ok) {
			return new Response('Image not found', { status: 404 });
		}

		const buffer = await res.arrayBuffer();
		cache.set(cacheKey, { data: buffer, timestamp: Date.now(), ttl: CACHE_TTL });

		return new Response(buffer, {
			headers: {
				'Content-Type': 'image/jpg',
				'Cache-Control': 'public, max-age=604800'
			}
		});
	} catch (err) {
		return new Response('Failed to fetch image', { status: 500 });
	}
}
