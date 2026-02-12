export const CARD_TYPES = [
	'Effect Monster',
	'Normal Monster',
	'Flip Effect Monster',
	'Fusion Monster',
	'Link Monster',
	'Synchro Monster',
	'XYZ Monster',
	'Ritual Monster',
	'Ritual Effect Monster',
	'Pendulum Effect Monster',
	'Pendulum Normal Monster',
	'Synchro Tuner Monster',
	'Synchro Pendulum Effect Monster',
	'XYZ Pendulum Effect Monster',
	'Fusion Pendulum Effect Monster',
	'Tuner Monster',
	'Gemini Monster',
	'Union Effect Monster',
	'Spirit Monster',
	'Toon Monster',
	'Spell Card',
	'Trap Card'
];

export const MONSTER_TYPES = CARD_TYPES.filter(
	(t) => !t.includes('Spell') && !t.includes('Trap')
);

export const ATTRIBUTES = ['DARK', 'LIGHT', 'FIRE', 'WATER', 'EARTH', 'WIND', 'DIVINE'];

export const RACES = [
	'Aqua',
	'Beast',
	'Beast-Warrior',
	'Cyberse',
	'Dinosaur',
	'Divine-Beast',
	'Dragon',
	'Fairy',
	'Fiend',
	'Fish',
	'Insect',
	'Machine',
	'Plant',
	'Psychic',
	'Pyro',
	'Reptile',
	'Rock',
	'Sea Serpent',
	'Spellcaster',
	'Thunder',
	'Warrior',
	'Winged Beast',
	'Wyrm',
	'Zombie'
];

export const SPELL_TRAP_TYPES = [
	'Normal',
	'Continuous',
	'Equip',
	'Field',
	'Quick-Play',
	'Ritual',
	'Counter'
];

export const EXTRA_DECK_TYPES = [
	'Fusion Monster',
	'Synchro Monster',
	'XYZ Monster',
	'Link Monster',
	'Synchro Tuner Monster',
	'Synchro Pendulum Effect Monster',
	'XYZ Pendulum Effect Monster',
	'Fusion Pendulum Effect Monster'
];

export const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

export const LINK_RATINGS = [1, 2, 3, 4, 5, 6];

export const LEVEL_CATEGORIES = [
	{ value: 'lvl', label: 'Lvl' },
	{ value: 'rank', label: 'Rank' },
	{ value: 'link', label: 'Link' }
];

export const SORT_OPTIONS = [
	{ value: '', label: 'Default' },
	{ value: 'name', label: 'Name' },
	{ value: 'atk', label: 'ATK' },
	{ value: 'def', label: 'DEF' },
	{ value: 'level', label: 'Level' }
];

export const TYPE_CATEGORIES = [
	{ value: '', label: 'All Types' },
	{ value: 'Effect Monster', label: 'Effect Monster' },
	{ value: 'Normal Monster', label: 'Normal Monster' },
	{ value: 'Fusion Monster', label: 'Fusion Monster' },
	{ value: 'Synchro Monster', label: 'Synchro Monster' },
	{ value: 'XYZ Monster', label: 'XYZ Monster' },
	{ value: 'Link Monster', label: 'Link Monster' },
	{ value: 'Ritual Monster', label: 'Ritual Monster' },
	{ value: 'Pendulum Effect Monster', label: 'Pendulum Monster' },
	{ value: 'Spell Card', label: 'Spell Card' },
	{ value: 'Trap Card', label: 'Trap Card' }
];
