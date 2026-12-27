import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Remembers that a word was practiced. How it went is not saved. */
export const POST: RequestHandler = async ({ request, locals }) => {
	const { wordId } = (await request.json()) as { wordId?: unknown };
	if (!Number.isInteger(wordId)) error(400, 'Which word was practiced?');
	await locals.api.post('/reviews/events', { entry_id: wordId, source: 'home' });
	return new Response(null, { status: 204 });
};
