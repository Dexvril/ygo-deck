import { EXTRA_DECK_TYPES } from '$lib/utils/constants.js';

// Use a single state object so we never reassign the exported binding
export const deck = $state({
	main: [],
	extra: [],
	side: []
});

export function getMainDeck() {
	return deck.main;
}
export function getExtraDeck() {
	return deck.extra;
}
export function getSideDeck() {
	return deck.side;
}

export function getCardCount(cardId) {
	return [...deck.main, ...deck.extra, ...deck.side].filter((c) => c.id === cardId).length;
}

export function getMaxCopies(card) {
	const ban = card.banlist_info;
	if (!ban) return 3;
	const status = ban.ban_tcg || ban.ban_ocg;
	if (status === 'Banned') return 0;
	if (status === 'Limited') return 1;
	if (status === 'Semi-Limited') return 2;
	return 3;
}

export function addCard(card) {
	const current = getCardCount(card.id);
	const max = getMaxCopies(card);
	if (current >= max) return false;

	if (EXTRA_DECK_TYPES.includes(card.type)) {
		if (deck.extra.length >= 15) return false;
		deck.extra = [...deck.extra, card];
	} else {
		if (deck.main.length >= 60) return false;
		deck.main = [...deck.main, card];
	}
	return true;
}

export function addToSide(card) {
	const current = getCardCount(card.id);
	const max = getMaxCopies(card);
	if (current >= max) return false;
	if (deck.side.length >= 15) return false;
	deck.side = [...deck.side, card];
	return true;
}

export function removeFromMain(index) {
	deck.main = deck.main.filter((_, i) => i !== index);
}

export function removeFromExtra(index) {
	deck.extra = deck.extra.filter((_, i) => i !== index);
}

export function removeFromSide(index) {
	deck.side = deck.side.filter((_, i) => i !== index);
}

export function clearDeck() {
	deck.main = [];
	deck.extra = [];
	deck.side = [];
}

export function loadDeck(main, extra, side) {
	deck.main = [...main];
	deck.extra = [...extra];
	deck.side = [...side];
}
