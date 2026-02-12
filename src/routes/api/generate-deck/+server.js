import { json } from '@sveltejs/kit';

const YGOPRODECK = 'https://db.ygoprodeck.com/api/v7';
const MDM = 'https://www.masterduelmeta.com/api/v1';
const CACHE_TTL = 2 * 60 * 60 * 1000;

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

function getMaxCopies(card) {
	const ban = card.banlist_info;
	if (!ban) return 3;
	const status = ban.ban_tcg || ban.ban_ocg;
	if (status === 'Banned') return 0;
	if (status === 'Limited') return 1;
	if (status === 'Semi-Limited') return 2;
	return 3;
}

function scoreCard(card, archetypeName) {
	let score = 0;
	const nameLower = (card.name || '').toLowerCase();
	const descLower = (card.desc || '').toLowerCase();
	const archLower = archetypeName.toLowerCase();

	if (nameLower.includes(archLower)) score += 10;
	if (descLower.includes(archLower)) score += 5;
	if (card.level && card.level <= 4) score += 3;
	if (card.level && card.level > 6) score -= 1;
	if (card.type?.includes('Spell')) score += 2;
	if (card.type?.includes('Trap')) score += 1;

	return score;
}

function addCards(deck, cards, maxTotal) {
	for (const card of cards) {
		if (deck.length >= maxTotal) break;
		const copies = getMaxCopies(card);
		if (copies === 0) continue;
		const existing = deck.filter((c) => c.id === card.id).length;
		const toAdd = Math.min(copies - existing, maxTotal - deck.length);
		for (let i = 0; i < toAdd; i++) {
			deck.push(card);
		}
	}
}

// --- Master Duel Meta integration ---

/** Fetch the deck-type info (tier/power) from MDM */
async function fetchMdmDeckType(archetype) {
	const url = `${MDM}/deck-types?name[$regex]=${encodeURIComponent(archetype)}&limit=1`;
	return fetchCached(url, `mdm:decktype:${archetype}`);
}

/** Fetch recent top decks for this archetype from MDM */
async function fetchMdmTopDecks(archetype) {
	const threeMonthsAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
	const url = `${MDM}/top-decks?limit=10&created[$gte]=${threeMonthsAgo}`;
	return fetchCached(url, `mdm:topdecks:${archetype}:${threeMonthsAgo}`);
}

/** Look up a card by name on ygoprodeck and return full card data with misc info */
async function lookupCardByName(name) {
	const url = `${YGOPRODECK}/cardinfo.php?name=${encodeURIComponent(name)}&misc=yes`;
	const data = await fetchCached(url, `ygopro:name:misc:${name}`, 24 * 60 * 60 * 1000);
	return data?.data?.[0] || null;
}

/** Look up a card by Konami ID on ygoprodeck */
async function lookupCardById(konamiId) {
	const url = `${YGOPRODECK}/cardinfo.php?id=${konamiId}`;
	const data = await fetchCached(url, `ygopro:id:${konamiId}`, 24 * 60 * 60 * 1000);
	return data?.data?.[0] || null;
}

/**
 * Build a deck from MDM top-deck data.
 * Takes the best matching deck and resolves all card names to ygoprodeck card objects.
 */
async function buildFromMdm(archetype) {
	// 1) Get top decks from MDM
	const topDecks = await fetchMdmTopDecks(archetype);
	if (!Array.isArray(topDecks) || topDecks.length === 0) return null;

	// Find decks matching this archetype
	const archLower = archetype.toLowerCase();
	const matching = topDecks.filter((d) => {
		const deckTypeName = (d.deckType?.name || '').toLowerCase();
		return deckTypeName.includes(archLower) || archLower.includes(deckTypeName);
	});

	if (matching.length === 0) return null;

	// Pick the deck with the highest duel rating, or first one
	const best = matching.sort((a, b) => (b.duelRating || 0) - (a.duelRating || 0))[0];

	// 2) Resolve card names → ygoprodeck card objects
	async function resolveCards(deckZone) {
		if (!Array.isArray(deckZone)) return [];
		const entries = deckZone.filter((e) => e.card?.name);
		const lookups = await Promise.all(
			entries.map((entry) => lookupCardByName(entry.card.name))
		);
		const resolved = [];
		for (let i = 0; i < entries.length; i++) {
			const cardData = lookups[i];
			if (!cardData) continue;
			const amount = entries[i].amount || 1;
			for (let j = 0; j < amount; j++) {
				resolved.push(cardData);
			}
		}
		return resolved;
	}

	const [rawMain, rawExtra, rawSide] = await Promise.all([
		resolveCards(best.main),
		resolveCards(best.extra),
		resolveCards(best.side)
	]);

	// 2.5) Enforce banlist limits on resolved cards
	function enforceBanlist(cards) {
		const counts = {};
		const filtered = [];
		for (const card of cards) {
			const max = getMaxCopies(card);
			if (max === 0) continue; // Skip forbidden cards
			const current = counts[card.id] || 0;
			if (current < max) {
				counts[card.id] = current + 1;
				filtered.push(card);
			}
		}
		return filtered;
	}

	const mainDeck = enforceBanlist(rawMain);
	const extraDeck = enforceBanlist(rawExtra);
	const sideDeck = enforceBanlist(rawSide);

	// 3) Get meta info
	let metaInfo = null;
	const deckTypes = await fetchMdmDeckType(archetype);
	if (Array.isArray(deckTypes) && deckTypes.length > 0) {
		const dt = deckTypes[0];
		metaInfo = {
			power: dt.power || 0,
			powerTrend: dt.powerTrend || '',
			popularity: dt.masterPopRank || 0
		};
	}

	return {
		main: mainDeck,
		extra: extraDeck,
		side: sideDeck,
		archetype,
		source: 'masterduelmeta',
		sourceUrl: best.url ? `https://www.masterduelmeta.com${best.url}` : null,
		author: best.author?.username || null,
		duelRating: best.duelRating || null,
		meta: metaInfo
	};
}

/**
 * Fallback: build deck using ygoprodeck archetype cards + staples (original method).
 */
async function buildFromYgoprodeck(archetype) {
	const archData = await fetchCached(
		`${YGOPRODECK}/cardinfo.php?archetype=${encodeURIComponent(archetype)}`,
		`gen:arch:${archetype}`
	);

	if (!archData?.data?.length) {
		return null;
	}

	const stapleData = await fetchCached(`${YGOPRODECK}/cardinfo.php?staple=yes`, 'gen:staples');

	const archCards = archData.data;
	const stapleCards = stapleData?.data || [];

	const archMain = archCards
		.filter((c) => !EXTRA_DECK_TYPES.includes(c.type) && getMaxCopies(c) > 0)
		.sort((a, b) => scoreCard(b, archetype) - scoreCard(a, archetype));

	const archExtra = archCards
		.filter((c) => EXTRA_DECK_TYPES.includes(c.type) && getMaxCopies(c) > 0)
		.sort((a, b) => scoreCard(b, archetype) - scoreCard(a, archetype));

	const stapleMain = stapleCards.filter(
		(c) => !EXTRA_DECK_TYPES.includes(c.type) && getMaxCopies(c) > 0
	);

	const stapleExtra = stapleCards.filter(
		(c) => EXTRA_DECK_TYPES.includes(c.type) && getMaxCopies(c) > 0
	);

	const mainDeck = [];
	addCards(mainDeck, archMain, 30);
	addCards(mainDeck, stapleMain, 40);

	const extraDeck = [];
	addCards(extraDeck, archExtra, 12);
	addCards(extraDeck, stapleExtra, 15);

	const sideDeck = [];
	const remainingArch = archMain.filter((c) => !mainDeck.some((m) => m.id === c.id));
	addCards(sideDeck, remainingArch, 9);
	const remainingStaples = stapleMain.filter((c) => !mainDeck.some((m) => m.id === c.id));
	addCards(sideDeck, remainingStaples, 15);

	return {
		main: mainDeck,
		extra: extraDeck,
		side: sideDeck,
		archetype,
		source: 'ygoprodeck',
		sourceUrl: null,
		author: null,
		duelRating: null,
		meta: null
	};
}

export async function POST({ request }) {
	try {
		const { archetype } = await request.json();
		if (!archetype) {
			return json({ error: 'Archetype is required' }, { status: 400 });
		}

		// Try Master Duel Meta first for real competitive decks
		let result = await buildFromMdm(archetype);

		// Fallback to ygoprodeck archetype + staples
		if (!result || result.main.length < 20) {
			result = await buildFromYgoprodeck(archetype);
		}

		if (!result) {
			return json({ error: 'No cards found for this archetype' }, { status: 404 });
		}

		return json(result);
	} catch (err) {
		console.error('Deck generation error:', err);
		return json({ error: 'Failed to generate deck' }, { status: 500 });
	}
}
