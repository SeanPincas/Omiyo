import type { NewPracticeGame } from '#lib/types/backend.ts';
import type { RequestHandler } from './$types';

/** Saves a finished game. The backend checks it and works out the rank. */
export const POST: RequestHandler = async ({ request, locals }) => {
	await locals.api.post('/practice/games', (await request.json()) as NewPracticeGame);
	return new Response(null, { status: 204 });
};
