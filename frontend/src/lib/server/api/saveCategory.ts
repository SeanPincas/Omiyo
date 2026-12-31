import { textIn } from '#lib/features/words/newWord.ts';
import type { Api } from './client.ts';
import { saved } from './saved.ts';

/** The form action that adds a category, or changes the one with the given ID. */
export async function saveCategory({
	request,
	locals
}: {
	request: Request;
	locals: { api: Api };
}) {
	const form = await request.formData();
	const category = { name: textIn(form, 'name'), icon: textIn(form, 'icon') };
	const id = Number(textIn(form, 'id'));
	return saved(
		id ? locals.api.patch(`/categories/${id}`, category) : locals.api.post('/categories', category)
	);
}
