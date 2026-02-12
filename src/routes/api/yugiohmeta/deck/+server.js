import { json } from '@sveltejs/kit';

const YGOPRODECK = 'https://db.ygoprodeck.com/api/v7';
const BASE_URL = 'https://www.yugiohmeta.com';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

const EXTRA_DECK_TYPES = [
	'Fusion Monster',
	'Synchro Monster',
	'XYZ Monster',
	'Link Monster',
	'Synchro Tuner Monster',
	'Synchro Pendulum Effect Monster',
	'XYZ Pendulum Effect Monster',
	'Fusion Pendulum Effect Monster'
];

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

async function fetchCached(url, cacheKey, ttl = CACHE_TTL) {
	const cache = globalThis.__ygoCache;
	const cached = cache.get(cacheKey);
	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return cached.data;
	}
	if (!consumeToken()) return null;
	const res = await fetch(url);
	if (!res.ok) return null;
	const data = await res.json();
	cache.set(cacheKey, { data, timestamp: Date.now(), ttl });
	return data;
}

async function lookupCardByName(name) {
	const url = `${YGOPRODECK}/cardinfo.php?name=${encodeURIComponent(name)}&misc=yes`;
	const data = await fetchCached(url, `ygopro:name:misc:${name}`, CACHE_TTL);
	return data?.data?.[0] || null;
}

function parseDeckPageHtml(html) {
	const sections = { main: [], extra: [], side: [] };
	let currentZone = 'main';

	// Look for card entries with quantities: "3x Card Name", "2x Card Name", "1x Card Name"
	// Also handles lines like just "Card Name" (quantity 1)
	const lines = html.split('\n');

	for (const line of lines) {
		const trimmed = line.trim();

		// Detect zone headers
		const lowerTrimmed = trimmed.toLowerCase();
		if (lowerTrimmed.includes('main deck') || lowerTrimmed.includes('main-deck')) {
			currentZone = 'main';
			continue;
		}
		if (lowerTrimmed.includes('extra deck') || lowerTrimmed.includes('extra-deck')) {
			currentZone = 'extra';
			continue;
		}
		if (lowerTrimmed.includes('side deck') || lowerTrimmed.includes('side-deck')) {
			currentZone = 'side';
			continue;
		}

		// Match card entries like: "3x Ash Blossom &amp; Joyous Spring" or within links
		// Pattern 1: Nx Card Name (plain text)
		const qtyMatch = trimmed.match(/(\d+)x\s+(.+?)(?:<|$)/);
		if (qtyMatch) {
			const qty = parseInt(qtyMatch[1]);
			let name = qtyMatch[2].replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').trim();
			if (name) {
				sections[currentZone].push({ name, quantity: qty });
				continue;
			}
		}
	}

	// Alternative: parse card links from href="/cards/Card%20Name"
	if (sections.main.length === 0) {
		const cardLinkRegex = /\/cards\/([^"\/]+)/g;
		const cardCounts = {};
		let linkMatch;
		let zone = 'main';
		let extraStart = html.indexOf('Extra Deck');
		if (extraStart === -1) extraStart = html.indexOf('extra-deck');
		let sideStart = html.indexOf('Side Deck');
		if (sideStart === -1) sideStart = html.indexOf('side-deck');

		while ((linkMatch = cardLinkRegex.exec(html)) !== null) {
			const pos = linkMatch.index;
			if (sideStart > 0 && pos > sideStart) zone = 'side';
			else if (extraStart > 0 && pos > extraStart) zone = 'extra';

			const cardName = decodeURIComponent(linkMatch[1]).replace(/-/g, ' ').replace(/&amp;/g, '&');
			const key = `${zone}:${cardName}`;
			if (!cardCounts[key]) {
				cardCounts[key] = { name: cardName, quantity: 0, zone };
			}
			cardCounts[key].quantity++;
		}

		for (const entry of Object.values(cardCounts)) {
			sections[entry.zone].push({ name: entry.name, quantity: entry.quantity });
		}
	}

	return sections;
}

export async function GET({ url }) {
	const deckPath = url.searchParams.get('path');
	if (!deckPath) {
		return json({ error: 'Deck path is required' }, { status: 400 });
	}

	const cache = globalThis.__ygoCache;
	const cacheKey = `yugiohmeta:deck:${deckPath}`;
	const cached = cache.get(cacheKey);

	if (cached && Date.now() - cached.timestamp < cached.ttl) {
		return json(cached.data);
	}

	if (!consumeToken()) {
		return json({ error: 'Rate limited' }, { status: 429 });
	}

	try {
		const deckUrl = `${BASE_URL}${deckPath}`;
		const res = await fetch(deckUrl, {
			headers: {
				'User-Agent': 'Mozilla/5.0 (compatible; YGODeckBuilder/1.0)',
				'Accept': 'text/html'
			}
		});

		if (!res.ok) {
			return json({ error: 'Failed to fetch deck page' }, { status: res.status });
		}

		const html = await res.text();
		const parsed = parseDeckPageHtml(html);

		// Resolve card names to full YGOProDeck card data
		async function resolveZone(entries) {
			const lookups = await Promise.all(
				entries.map((e) => lookupCardByName(e.name))
			);
			const resolved = [];
			for (let i = 0; i < entries.length; i++) {
				const card = lookups[i];
				if (!card) continue;
				for (let j = 0; j < entries[i].quantity; j++) {
					resolved.push(card);
				}
			}
			return resolved;
		}

		const [main, extra, side] = await Promise.all([
			resolveZone(parsed.main),
			resolveZone(parsed.extra),
			resolveZone(parsed.side)
		]);

		// If the HTML parser couldn't separate main/extra, do it by card type
		let mainDeck = main;
		let extraDeck = extra;
		if (extraDeck.length === 0 && mainDeck.length > 0) {
			extraDeck = mainDeck.filter((c) => EXTRA_DECK_TYPES.includes(c.type));
			mainDeck = mainDeck.filter((c) => !EXTRA_DECK_TYPES.includes(c.type));
		}

		// Extract deck info from path
		const parts = deckPath.replace(/^\/top-decks\//, '').replace(/\/$/, '').split('/');
		const tournament = decodeURIComponent(parts[0] || '').replace(/-/g, ' ');
		const deckType = decodeURIComponent(parts[1] || '').replace(/-/g, ' ');
		const player = decodeURIComponent(parts[2] || '');

		const result = {
			main: mainDeck,
			extra: extraDeck,
			side,
			deckType,
			tournament,
			player,
			source: 'yugiohmeta',
			sourceUrl: deckUrl
		};

		cache.set(cacheKey, { data: result, timestamp: Date.now(), ttl: CACHE_TTL });
		return json(result);
	} catch (err) {
		console.error('YugioHMeta deck scrape error:', err);
		return json({ error: 'Failed to fetch deck' }, { status: 500 });
	}
}
