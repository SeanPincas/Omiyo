import { invalidateAll } from '$app/navigation';
import { resolve } from '$app/paths';
import { toast } from '#lib/components/ui/toast.svelte.ts';
import type { NewPracticeGame } from '#lib/types/backend.ts';

/** Saves a finished game for the stats. The key makes sure that trying again never saves it twice. */
export async function saveGame(game: NewPracticeGame): Promise<void> {
	const send = () =>
		fetch(resolve('/(app)/practice/games'), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(game)
		}).then(
			({ ok }) => ok,
			() => false
		);
	if ((await send()) || (await send())) await invalidateAll();
	else toast.show('This game did not get into your stats.', 'problem');
}
