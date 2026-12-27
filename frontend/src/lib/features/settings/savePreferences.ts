import { invalidateAll } from '$app/navigation';
import { resolve } from '$app/paths';
import type { PreferenceChanges, Preferences } from '#lib/types/backend.ts';

/** Saves right away, and shows the page with the new choice. Returns whether it worked. */
export async function savePreferences(changes: PreferenceChanges): Promise<boolean> {
	const response = await fetch(resolve('/(app)/preferences'), {
		method: 'PATCH',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(changes)
	}).catch(() => undefined);
	if (response?.ok) await invalidateAll();
	return !!response?.ok;
}

/** The browser knows where the user is, so nobody has to choose a time zone. */
export async function keepTimeZone(preferences: Preferences): Promise<void> {
	const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
	if (here && here !== preferences.time_zone) await savePreferences({ time_zone: here });
}
