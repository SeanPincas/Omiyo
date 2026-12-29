// "Don't show again for 6 hours": this browser remembers until when the tutorial stays away.

const PAUSED_UNTIL = 'omiyo-tutorial-paused-until';
export const PAUSE_HOURS = 6;

/** `until` is what the browser remembers: a time in milliseconds, or nothing */
export function stillPaused(until: string | null, now: number): boolean {
	return Number(until) > now;
}

export function pauseTutorial(): void {
	localStorage.setItem(PAUSED_UNTIL, String(Date.now() + PAUSE_HOURS * 3_600_000));
}

export function isTutorialPaused(): boolean {
	return stillPaused(localStorage.getItem(PAUSED_UNTIL), Date.now());
}
