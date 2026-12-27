import { describe, expect, it, vi } from 'vitest';
import type { ApiError } from './apiError.ts';
import { createApi } from './client.ts';

function setUp(respond: () => Response | Promise<Response>, token: string | null = 'token') {
	const fetch = vi.fn((url: URL, init: RequestInit) => {
		void url;
		void init;
		return Promise.resolve(respond());
	});
	const api = createApi({
		baseUrl: 'http://backend',
		internalKey: 'key',
		visitorAddress: '203.0.113.1',
		getToken: () => Promise.resolve(token),
		fetch: fetch as unknown as typeof globalThis.fetch
	});
	const sent = () => {
		const [url, init] = fetch.mock.calls[0];
		return { url: String(url), ...init, headers: new Headers(init.headers) };
	};
	return { api, sent };
}

const failure = (status: number, code: string, message: string, details?: unknown) =>
	Response.json({ error: { code, message, details } }, { status });

async function problem(request: Promise<unknown>): Promise<ApiError> {
	return request.then(
		() => Promise.reject(new Error('The request should have failed.')),
		(error: ApiError) => error
	);
}

describe('createApi', () => {
	it('sends the token, key and visitor address, and returns the data', async () => {
		const { api, sent } = setUp(() => Response.json([{ id: 1 }]));

		expect(await api.get('/categories')).toEqual([{ id: 1 }]);
		expect(sent().url).toBe('http://backend/api/v1/categories');
		expect(sent().headers.get('Authorization')).toBe('Bearer token');
		expect(sent().headers.get('X-Internal-Key')).toBe('key');
		expect(sent().headers.get('X-Visitor-Address')).toBe('203.0.113.1');
	});

	it('sends no token for a visitor', async () => {
		const { api, sent } = setUp(() => Response.json({}), null);
		await api.get('/health');

		expect(sent().headers.has('Authorization')).toBe(false);
	});

	it('writes filters safely and leaves out empty ones', async () => {
		const { api, sent } = setUp(() => Response.json({}));
		await api.get('/entries', { search: '犬 & %', category_id: null, page: 2, sort: '' });

		expect(new URL(sent().url).searchParams.get('search')).toBe('犬 & %');
		expect([...new URL(sent().url).searchParams.keys()]).toEqual(['search', 'page']);
	});

	it('sends data as JSON and accepts an empty answer', async () => {
		const { api, sent } = setUp(() => new Response(null, { status: 204 }));

		expect(await api.post('/anything', { meaning: 'dog' })).toBeUndefined();
		expect(sent().body).toBe('{"meaning":"dog"}');
		expect(sent().headers.get('Content-Type')).toBe('application/json');
	});

	it('keeps the message beside each field for 422', async () => {
		const details = [{ field: 'kanji', message: 'This field needs kanji.' }];
		const { api } = setUp(() => failure(422, 'VALIDATION_ERROR', 'Invalid data.', details));
		const error = await problem(api.post('/entries', {}));

		expect(error).toMatchObject({ status: 422, code: 'VALIDATION_ERROR', details });
	});

	it.each([
		[401, 'UNAUTHORIZED'],
		[404, 'NOT_FOUND'],
		[409, 'CONFLICT']
	])('keeps the status and message for %i', async (status, code) => {
		const { api } = setUp(() => failure(status, code, 'What happened.'));

		expect(await problem(api.get('/x'))).toMatchObject({ status, code, message: 'What happened.' });
	});

	it('says how long to wait for 429', async () => {
		const { api } = setUp(() =>
			Response.json(
				{ error: { code: 'TOO_MANY_REQUESTS', message: 'Wait.' } },
				{ status: 429, headers: { 'Retry-After': '60' } }
			)
		);

		expect(await problem(api.get('/x'))).toMatchObject({ status: 429, retryAfter: 60 });
	});

	it.each([
		['the backend fails', () => failure(500, 'INTERNAL_SERVER_ERROR', 'An unexpected error.')],
		['the answer is not from our backend', () => new Response('<html>', { status: 502 })]
	])('uses calm words when %s', async (_, respond) => {
		const { api } = setUp(respond);

		expect((await problem(api.get('/x'))).message).toBe('Something went wrong. Please try again.');
	});

	it('explains when the backend cannot be reached', async () => {
		const { api } = setUp(() => Promise.reject(new TypeError('fetch failed')));

		expect(await problem(api.get('/x'))).toMatchObject({ status: 503, code: 'UNREACHABLE' });
	});
});
