import { createServer, type IncomingMessage } from 'node:http';

// A pretend backend, so browser tests need no database and never touch real words.
// It records what it received, keeps what was saved, and can be told to fail.

let failWith: number | null = null;
let lastHeaders: Record<string, unknown> = {};
let saved: { method: string; path: string; body: unknown }[] = [];

const TODAY = '2026-12-27';
const categories = [
	{ id: 1, name: 'Daily Life', icon: 'sun' },
	{ id: 2, name: 'Animals', icon: 'paw-print' }
];
const word = (id: number, kanji: string | null, hiragana: string, meaning: string) => ({
	id,
	category_id: 2,
	kanji,
	hiragana,
	katakana: null,
	meaning
});
const firstWords = [
	word(3, '猫', 'ねこ', 'cat'),
	word(2, '犬', 'いぬ', 'dog'),
	word(1, null, 'すごい', 'amazing')
];
let words = [...firstWords];
let preferences: Record<string, unknown> = {};

function startAgain() {
	failWith = null;
	saved = [];
	words = [...firstWords];
	preferences = {
		words_on_home: 'steady',
		words_of_the_day: 'steady',
		words_per_practice: 'steady',
		words_view: 'list',
		weekly_goal: 10,
		time_zone: 'UTC'
	};
}
startAgain();

function find(url: URL) {
	const search = url.searchParams.get('search') ?? '';
	const items = words.filter(({ meaning }) => meaning.includes(search));
	return { items, total: items.length, page: 1, page_size: 100 };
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
	if (method === 'POST' && path === '/entries') words = [{ id: 9, ...body } as never, ...words];
	const answers: Record<string, () => unknown> = {
		'/categories': () => categories,
		'/entries': () => find(url),
		'/entries/stats': () => ({ by_category: [{ category_id: 2, count: words.length }] }),
		'/preferences': () => preferences,
		'/progress': progress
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
