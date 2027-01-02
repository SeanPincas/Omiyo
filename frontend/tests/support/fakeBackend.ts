import { createServer, type IncomingMessage } from 'node:http';

// A pretend backend, so browser tests need no database and never touch real words.
// It records what it received, keeps what was saved, and can be told to fail.

const dictionary = [
	['橋', 'はし', 'bridge'],
	['箸', 'はし', 'chopsticks'],
	['端', 'はし', 'edge'],
	['梯', 'はし', 'ladder'],
	['嘴', 'はし', 'beak'],
	['階', 'はし', 'stairs'],
	['愛し', 'はし', 'lovely'],
	['白', 'しろ', 'white'],
	['城', 'しろ', 'castle'],
	['鳥', 'とり', 'bird'],
	['好き', 'すき', "liking, being fond of, to one's liking"],
	['隙', 'すき', 'gap, opening, room'],
	['鋤', 'すき', 'spade'],
	['数寄', 'すき', 'refined taste, elegant pursuits'],
	['漉き', 'すき', 'papermaking, a very long meaning that goes on and on until it ends'],
	['犂', 'すき', 'plough'],
	['コーヒー', 'コーヒー', 'coffee']
].map(([written, kana, meaning]) => ({ written, kana, meaning }));
const toHiragana = (text: string) =>
	text.replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));
const sameSound = (a: string, b: string) => a === b || (a === 'こおひい' && b === 'コーヒー');

let failWith: number | null = null;
let lastHeaders: Record<string, unknown> = {};
let saved: { method: string; path: string; body: unknown }[] = [];

const TODAY = '2026-12-27';
const firstCategories = [
	{ id: 1, name: 'Daily Life', icon: 'sun' },
	{ id: 2, name: 'Animals', icon: 'paw-print' }
];
const word = (id: number, kanji: string | null, hiragana: string, meaning: string) => ({
	id,
	category_id: 2,
	kanji,
	hiragana,
	katakana: null,
	meaning,
	notes: null,
	example_sentence: null,
	example_meaning: null,
	created_at: `${TODAY}T0${id}:00:00Z`
});
const firstWords = [
	word(3, '猫', 'ねこ', 'cat'),
	word(2, '犬', 'いぬ', 'dog'),
	word(1, null, 'すごい', 'amazing')
];
let words = [...firstWords];
// Words for later
const firstToLearn = [
	{ ...word(21, '雨', 'あめ', 'rain'), category_id: 1 },
	{ ...word(22, null, 'りんご', 'apple'), category_id: null }
];
let toLearn = [...firstToLearn];
let categories = [...firstCategories];
const noPractice = {
	last_games: [],
	best: ['karuta', 'shiritori', 'pairs', 'odd'].map((game) => ({
		game,
		rank: null,
		category: null,
		category_icon: null
	})),
	see_again: [],
	know_well: [],
	hiragana_percent: 0,
	katakana_percent: 0,
	letters_mastered: [] as string[],
	letters_started: [] as string[],
	kanji: 0,
	perfect_wins: 0,
	games_played: 0,
	wins_in_a_row: 0,
	right_percent: null as number | null,
	not_practiced: 3,
	kanji_drawn: 0,
	words_in_order: 0,
	last_omikuji: null
};
const muchPractice = {
	...noPractice,
	last_games: ['B', 'C', 'A', 'D', 'B', 'A', 'S', 'C', 'A', 'S'].map((rank) => ({
		game: 'karuta',
		rank
	})),
	best: [
		{ game: 'karuta', rank: 'S', category: 'Animals', category_icon: 'paw-print' },
		{ game: 'shiritori', rank: 'B', category: 'Communication', category_icon: 'message-circle' },
		{ game: 'pairs', rank: 'A', category: null, category_icon: null },
		{ game: 'odd', rank: null, category: null, category_icon: null }
	],
	see_again: [word(31, '自動販売機', 'じどうはんばいき', 'vending machine'), ...firstWords],
	know_well: firstWords,
	hiragana_percent: 71,
	katakana_percent: 11,
	letters_mastered: [
		...'あいうえおかきくけこさしすせそたちつてとなにねのはひふまみらりんアイコンテ'
	],
	letters_started: [...'ほもるれやカスト'],
	kanji: 48,
	perfect_wins: 9,
	games_played: 42,
	wins_in_a_row: 2,
	right_percent: 78,
	not_practiced: 23,
	kanji_drawn: 12,
	words_in_order: 8,
	last_omikuji: '大吉'
};
let practiceStats: unknown = noPractice;
let preferences: Record<string, unknown> = {};

function startAgain() {
	failWith = null;
	saved = [];
	words = [...firstWords];
	toLearn = [...firstToLearn];
	categories = [...firstCategories];
	practiceStats = noPractice;
	preferences = {
		words_on_home: 'steady',
		words_of_the_day: 'steady',
		words_per_practice: 'steady',
		questions_on_home: 'steady',
		words_view: 'list',
		words_per_page: 10,
		weekly_goal: 10,
		practice_form: 'hiragana',
		tutorial_done: true,
		time_zone: 'UTC'
	};
}
startAgain();

function find(url: URL) {
	const search = url.searchParams.get('search') ?? '';
	const category = Number(url.searchParams.get('category_id'));
	const items = words.filter(
		({ meaning, category_id }) =>
			meaning.includes(search) && (!category || category === category_id)
	);
	const sort = url.searchParams.get('sort');
	if (sort === 'oldest') items.reverse();
	if (sort?.startsWith('alphabetical')) items.sort((a, b) => a.meaning.localeCompare(b.meaning));
	if (sort?.endsWith('-backwards')) items.reverse();
	const page = Number(url.searchParams.get('page')) || 1;
	const size = Number(url.searchParams.get('page_size')) || 100;
	const shown = items.slice((page - 1) * size, page * size);
	return { items: shown, total: items.length, page, page_size: size };
}

const progress = () => ({
	today: TODAY,
	total_words: words.length,
	words_this_week: 3,
	weekly_goal: preferences.weekly_goal,
	practiced_words: 1,
	current_streak: 2,
	longest_streak: 4,
	activity: [{ day: TODAY, count: 3 }],
	practice_days: [{ day: TODAY, count: 1 }],
	words_by_month: [{ day: '2026-12-01', count: words.length }],
	hiragana: ['い', 'こ', 'ぬ', 'ね'],
	katakana: [],
	kanji: [{ character: '猫', reading: 'ねこ', word: '猫', word_reading: 'ねこ' }]
});

function answerFor(method: string, path: string, url: URL, body: Record<string, unknown>) {
	if (method === 'PATCH' && path === '/preferences') Object.assign(preferences, body);
	if (method === 'POST' && path === '/entries') {
		const id = 9 + saved.length;
		words = [{ id, created_at: `${TODAY}T09:00:00Z`, ...body } as never, ...words];
		toLearn = toLearn.filter(({ hiragana }) => hiragana !== body.hiragana);
	}
	if (method === 'POST' && path === '/categories') {
		categories = [...categories, { id: 50 + saved.length, ...body } as never];
	}
	const id = Number(/^\/entries\/(\d+)$/.exec(path)?.[1]);
	if (method === 'PATCH' && id) words = words.map((w) => (w.id === id ? { ...w, ...body } : w));
	if (method === 'DELETE' && id) words = words.filter((w) => w.id !== id);
	const later = Number(/^\/to-learn\/(\d+)$/.exec(path)?.[1]);
	if (method === 'DELETE' && later) toLearn = toLearn.filter(({ id }) => id !== later);
	if (method === 'POST' && path === '/to-learn') {
		const added = (body.words as object[]).map((word, index) => ({ ...word, id: 900 + index }));
		toLearn = [...added, ...toLearn] as typeof toLearn;
		return added;
	}
	const answers: Record<string, () => unknown> = {
		'/categories': () => categories,
		'/entries': () => find(url),
		'/entries/stats': () => ({
			total: words.length,
			by_category: [{ category_id: 2, count: words.length }]
		}),
		'/dictionary/words': () =>
			dictionary.filter(({ written, kana }) =>
				url.searchParams.has('sound')
					? sameSound(toHiragana(url.searchParams.get('sound')!), kana)
					: written === url.searchParams.get('writing')
			),
		'/preferences': () => preferences,
		'/to-learn': () => ({ items: toLearn, total: toLearn.length, page: 1, page_size: 100 }),
		'/progress': progress,
		'/practice/stats': () => practiceStats,
		'/practice/games': () => ({ rank: 'S', turns: 5, right_turns: 5, lives_lost: 0 })
	};
	return answers[path]?.() ?? {};
}

async function read(request: IncomingMessage) {
	let text = '';
	for await (const part of request) text += String(part);
	return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

createServer((request, response) => {
	const answer = (status: number, data: unknown) => {
		response.writeHead(status, { 'Content-Type': 'application/json' });
		response.end(JSON.stringify(data));
	};
	const url = new URL(request.url ?? '/', 'http://backend');

	if (url.pathname === '/test/fail-with') {
		startAgain();
		failWith = Number(url.searchParams.get('status')) || null;
		return answer(200, {});
	}
	if (url.pathname === '/test/new-user') {
		startAgain();
		words = [];
		toLearn = [];
		preferences.tutorial_done = false;
		return answer(200, {});
	}
	// As many as a real account starts with
	if (url.pathname === '/test/all-categories') {
		// With `more` there are enough for the picker to scroll
		const more = Number(url.searchParams.get('more'));
		const names =
			'Communication,Culture,Drinks,Environment,Family,Food,Home,Nature,School,Science,Technology,Transportation,Travel,Work';
		const others = names.split(',').map((name, index) => ({ id: 3 + index, name, icon: 'tag' }));
		const extra = Array.from({ length: more }, (_, index) => ({
			id: 50 + index,
			name: `Extra ${index + 1}`,
			icon: 'tag'
		}));
		categories = [...firstCategories, ...others, ...extra];
		return answer(200, {});
	}
	if (url.pathname === '/test/much-practice') {
		practiceStats = muchPractice;
		return answer(200, {});
	}
	// Enough for some pages
	if (url.pathname === '/test/many-words') {
		words = Array.from({ length: Number(url.searchParams.get('count')) || 64 }, (_, index) => ({
			...firstWords[index % 3],
			id: 100 + index
		}));
		return answer(200, {});
	}
	if (url.pathname === '/test/last-headers') return answer(200, lastHeaders);
	if (url.pathname === '/test/saved') return answer(200, saved);
	if (!url.pathname.startsWith('/api/v1/')) return answer(200, {});

	lastHeaders = request.headers;
	if (failWith) {
		return answer(failWith, { error: { code: 'TEST', message: 'The backend said no.' } });
	}
	const method = request.method ?? 'GET';
	const path = url.pathname.replace('/api/v1', '');
	void read(request).then((body) => {
		if (method !== 'GET') saved.push({ method, path, body });
		answer(method === 'POST' ? 201 : 200, answerFor(method, path, url, body));
	});
}).listen(4174);
