const BASE = '/api';

/**
 * @param {Record<string, string|number|undefined>} params
 */
function buildParams(params) {
	const sp = new URLSearchParams();
	for (const [key, val] of Object.entries(params)) {
		if (val !== undefined && val !== null && val !== '') {
			sp.set(key, String(val));
		}
	}
	return sp;
}

export async function searchCards({
	fname,
	name,
	type,
	attribute,
	level,
	archetype,
	race,
	sort,
	num = 20,
	offset = 0
} = {}) {
	const params = buildParams({ fname, name, type, attribute, level, archetype, race, sort, num, offset });
	const res = await fetch(`${BASE}/cards?${params}`);
	return res.json();
}

export async function getCard(id) {
	const res = await fetch(`${BASE}/card/${id}`);
	return res.json();
}

export async function getArchetypes() {
	const res = await fetch(`${BASE}/archetypes`);
	return res.json();
}

export async function generateDeck(archetype) {
	const res = await fetch(`${BASE}/generate-deck`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ archetype })
	});
	return res.json();
}

export async function getBanlist(list = 'tcg') {
	const res = await fetch(`${BASE}/banlist?list=${list}`);
	return res.json();
}

export async function getMetaTierlist() {
	const res = await fetch(`${BASE}/meta-tierlist`);
	return res.json();
}

export function getCardImageUrl(id) {
	return `https://images.ygoprodeck.com/images/cards_small/${id}.jpg`;
}
