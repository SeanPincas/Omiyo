import { json } from '@sveltejs/kit';
import type { WordPage } from '#lib/types/backend.ts';
import type { RequestHandler } from './$types';

/** Finds the user's words while they type in a search box. Without a text, the newest ones. */
export const GET: RequestHandler = async ({ url, locals }) => {
	const search = url.searchParams.get('text')?.slice(0, 100);
	return json(await locals.api.get<WordPage>('/entries', { search, page_size: search ? 8 : 100 }));
};
