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
		category: 'Nature & Environment',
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
		category: 'Travel & Transportation',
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
		category: 'Food & Drinks',
		categoryIcon: 'utensils',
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
		category: 'School & Work',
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
		category: 'Home & Family',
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
	{ name: 'Food & Drinks', word: '水', reading: 'みず', icon: 'utensils' },
	{ name: 'Animals', word: '犬', reading: 'いぬ', icon: 'paw-print' },
	{ name: 'Nature & Environment', word: '雨', reading: 'あめ', icon: 'leaf' },
	{ name: 'Travel & Transportation', word: '駅', reading: 'えき', icon: 'train-front' },
	{ name: 'Home & Family', word: '家', reading: 'いえ', icon: 'house' },
	{ name: 'School & Work', word: '本', reading: 'ほん', icon: 'graduation-cap' },
	{ name: 'Culture', word: '祭り', reading: 'まつり', icon: 'drama' },
	{ name: 'Science & Technology', word: '星', reading: 'ほし', icon: 'telescope' }
];
