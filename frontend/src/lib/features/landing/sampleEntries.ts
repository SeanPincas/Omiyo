// Made-up entries and the real starting categories, only to show how Omiyo looks.

import type { Part } from './soundedText.ts';

export interface SampleEntry {
	kanji: string;
	meaning: string;
	hiragana: string;
	romaji: string;
	category: string;
	/** A name in categoryIcons.ts */
	categoryIcon: string;
	/** The words of a sentence. は and を are given the sound they have there. */
	example: Part[][];
	exampleMeaning: string;
}

export const sampleEntries: SampleEntry[] = [
	{
		kanji: '犬',
		meaning: 'dog',
		hiragana: 'いぬ',
		romaji: 'inu',
		category: 'Animals',
		categoryIcon: 'paw-print',
		example: [
			[{ text: '犬', kana: 'いぬ' }],
			[{ text: 'が' }],
			[{ text: '好', kana: 'す' }, { text: 'き' }],
			[{ text: 'です。' }]
		],
		exampleMeaning: 'I like dogs.'
	},
	{
		kanji: '雨',
		meaning: 'rain',
		hiragana: 'あめ',
		romaji: 'ame',
		category: 'Nature',
		categoryIcon: 'leaf',
		example: [
			[{ text: '今日', kana: 'きょう' }],
			[{ text: 'は', kana: 'わ' }],
			[{ text: '雨', kana: 'あめ' }],
			[{ text: 'です。' }]
		],
		exampleMeaning: 'It is raining today.'
	},
	{
		kanji: '駅',
		meaning: 'station',
		hiragana: 'えき',
		romaji: 'eki',
		category: 'Transportation',
		categoryIcon: 'train-front',
		example: [
			[{ text: '駅', kana: 'えき' }],
			[{ text: 'は', kana: 'わ' }],
			[{ text: 'どこ' }],
			[{ text: 'です' }],
			[{ text: 'か。' }]
		],
		exampleMeaning: 'Where is the station?'
	},
	{
		kanji: '水',
		meaning: 'water',
		hiragana: 'みず',
		romaji: 'mizu',
		category: 'Drinks',
		categoryIcon: 'cup-soda',
		example: [
			[{ text: '水', kana: 'みず' }],
			[{ text: 'を', kana: 'お' }],
			[{ text: 'ください。' }]
		],
		exampleMeaning: 'Water, please.'
	},
	{
		kanji: '本',
		meaning: 'book',
		hiragana: 'ほん',
		romaji: 'hon',
		category: 'School',
		categoryIcon: 'graduation-cap',
		example: [
			[{ text: 'これ' }],
			[{ text: 'は', kana: 'わ' }],
			[{ text: '私', kana: 'わたし' }],
			[{ text: 'の' }],
			[{ text: '本', kana: 'ほん' }],
			[{ text: 'です。' }]
		],
		exampleMeaning: 'This is my book.'
	},
	{
		kanji: '家',
		meaning: 'house, home',
		hiragana: 'いえ',
		romaji: 'ie',
		category: 'Home',
		categoryIcon: 'house',
		example: [
			[{ text: '家', kana: 'いえ' }],
			[{ text: 'に' }],
			[{ text: '帰', kana: 'かえ' }, { text: 'ります。' }]
		],
		exampleMeaning: 'I am going home.'
	}
];

export function searchEntries(search: string): SampleEntry[] {
	const text = search.trim().toLowerCase();
	return sampleEntries.filter((entry) =>
		[entry.kanji, entry.hiragana, entry.romaji, entry.meaning].some((part) => part.includes(text))
	);
}

/** The ready-made categories of the backend, in the same order. `icon` is a name in categoryIcons.ts. */
export const categories = [
	{ name: 'Daily Life', word: '朝', reading: 'あさ', icon: 'sun' },
	{ name: 'Communication', word: '言葉', reading: 'ことば', icon: 'message-circle' },
	{ name: 'Food', word: '米', reading: 'こめ', icon: 'utensils' },
	{ name: 'Drinks', word: '水', reading: 'みず', icon: 'cup-soda' },
	{ name: 'Animals', word: '犬', reading: 'いぬ', icon: 'paw-print' },
	{ name: 'Nature', word: '森', reading: 'もり', icon: 'leaf' },
	{ name: 'Environment', word: '地球', reading: 'ちきゅう', icon: 'earth' },
	{ name: 'Travel', word: '旅', reading: 'たび', icon: 'plane' },
	{ name: 'Transportation', word: '駅', reading: 'えき', icon: 'train-front' },
	{ name: 'Home', word: '家', reading: 'いえ', icon: 'house' },
	{ name: 'Family', word: '母', reading: 'はは', icon: 'users' },
	{ name: 'School', word: '本', reading: 'ほん', icon: 'graduation-cap' },
	{ name: 'Work', word: '仕事', reading: 'しごと', icon: 'briefcase' },
	{ name: 'Culture', word: '祭り', reading: 'まつり', icon: 'drama' },
	{ name: 'Science', word: '星', reading: 'ほし', icon: 'telescope' },
	{ name: 'Technology', word: '電話', reading: 'でんわ', icon: 'laptop' }
];
