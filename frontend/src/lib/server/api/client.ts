import { ApiError } from './apiError.ts';

const TIME_LIMIT_MS = 10_000;

type Query = Record<string, string | number | null | undefined>;

export interface ApiOptions {
	baseUrl: string;
	internalKey: string;
	visitorAddress: string;
	/** Gives the signed-in person's Clerk token, or null for a visitor. */
	getToken: () => Promise<string | null>;
	fetch?: typeof fetch;
}

/** The only way the website talks to the backend. Every failure is an ApiError. */
export function createApi(options: ApiOptions) {
	const send = options.fetch ?? fetch;

	async function request<T>(method: string, path: string, body?: unknown, query: Query = {}) {
		const url = new URL(`${options.baseUrl}/api/v1${path}`);
		for (const [name, value] of Object.entries(query)) {
			if (value !== null && value !== undefined && value !== '') {
				url.searchParams.set(name, String(value));
			}
		}

		const headers = new Headers({
			'X-Internal-Key': options.internalKey,
			'X-Visitor-Address': options.visitorAddress
		});
		const token = await options.getToken();
		if (token) headers.set('Authorization', `Bearer ${token}`);
		if (body !== undefined) headers.set('Content-Type', 'application/json');

		try {
			const response = await send(url, {
				method,
				headers,
				body: body === undefined ? undefined : JSON.stringify(body),
				signal: AbortSignal.timeout(TIME_LIMIT_MS)
			});
			if (!response.ok) throw await ApiError.fromResponse(response);
			return (response.status === 204 ? undefined : await response.json()) as T;
		} catch (error) {
			throw error instanceof ApiError ? error : ApiError.unreachable(error);
		}
	}

	return {
		get: <T>(path: string, query?: Query) => request<T>('GET', path, undefined, query),
		post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
		patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
		delete: (path: string) => request<undefined>('DELETE', path)
	};
}

export type Api = ReturnType<typeof createApi>;
