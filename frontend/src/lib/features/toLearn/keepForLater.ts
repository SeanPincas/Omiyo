import { invalidateAll } from '$app/navigation';
import { resolve } from '$app/paths';
import { toast } from '#lib/components/ui/toast.svelte.ts';
import type { NewToLearnWord, ToLearnWord } from '#lib/types/backend.ts';

/** Puts words in the To learn list and says so. Words they already have stay as they are. */
export async function keepForLater(words: NewToLearnWord[]): Promise<void> {
	const response = await fetch(resolve('/(app)/words/to-learn'), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(words)
	}).catch(() => undefined);
	if (!response?.ok) return toast.show('The words did not get into To learn.', 'problem');
	await invalidateAll();
	const { length } = (await response.json()) as ToLearnWord[];
	if (length) toast.show(`${length} ${length === 1 ? 'word is' : 'words are'} in To learn`);
}
