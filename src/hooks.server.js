// Initialize global in-memory cache and rate limiter
if (!globalThis.__ygoCache) {
	globalThis.__ygoCache = new Map();
}

if (!globalThis.__ygoRateLimiter) {
	globalThis.__ygoRateLimiter = {
		tokens: 50,
		lastRefill: Date.now(),
		refillRate: 50,
		maxTokens: 50
	};
}

// Clean expired cache entries every 30 minutes
if (!globalThis.__ygoCacheCleanup) {
	globalThis.__ygoCacheCleanup = setInterval(() => {
		const cache = globalThis.__ygoCache;
		const now = Date.now();
		for (const [key, entry] of cache) {
			if (now - entry.timestamp > entry.ttl) {
				cache.delete(key);
			}
		}
	}, 30 * 60 * 1000);
}
