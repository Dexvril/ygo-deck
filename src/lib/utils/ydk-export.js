export function exportToYDK(mainDeck, extraDeck, sideDeck) {
	let ydk = '#created by YGO Deck Generator\n';
	ydk += '#main\n';
	for (const card of mainDeck) ydk += card.id + '\n';
	ydk += '#extra\n';
	for (const card of extraDeck) ydk += card.id + '\n';
	ydk += '!side\n';
	for (const card of sideDeck) ydk += card.id + '\n';
	return ydk;
}

function groupByName(cards) {
	const map = new Map();
	for (const card of cards) {
		map.set(card.name, (map.get(card.name) || 0) + 1);
	}
	return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

export function exportToText(mainDeck, extraDeck, sideDeck) {
	let text = '=== Main Deck ===\n';
	for (const [name, count] of groupByName(mainDeck)) text += `${count}x ${name}\n`;
	text += '\n=== Extra Deck ===\n';
	for (const [name, count] of groupByName(extraDeck)) text += `${count}x ${name}\n`;
	text += '\n=== Side Deck ===\n';
	for (const [name, count] of groupByName(sideDeck)) text += `${count}x ${name}\n`;
	return text;
}

export function downloadFile(content, filename) {
	const blob = new Blob([content], { type: 'text/plain' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
