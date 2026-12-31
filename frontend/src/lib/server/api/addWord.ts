import { fail } from '@sveltejs/kit';
import { readNewWord } from '#lib/features/words/newWord.ts';
import type { Api } from './client.ts';
import { saved } from './saved.ts';

/** The form action that saves a new word. Home and the Words page both have it. */
export async function addWord({ request, locals }: { request: Request; locals: { api: Api } }) {
	const read = readNewWord(await request.formData());
	if ('problems' in read) return fail(422, { message: Object.values(read.problems)[0] });
	return saved(locals.api.post('/entries', read.word));
}
