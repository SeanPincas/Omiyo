/** A press shorter than this is a tap */
const TAP = 220;
const SLOWEST = 500;
const FASTEST = 2600;
const SECONDS_TO_FASTEST = 1.6;

/** Pixels per second after holding for this long */
export const speedAfter = (seconds: number) =>
	SLOWEST + (FASTEST - SLOWEST) * Math.min(1, seconds / SECONDS_TO_FASTEST);

/** Scrolls up for as long as the button is held. A quick tap calls `onTap` instead. */
export function holdToScroll(onTap: () => void) {
	const started = performance.now();
	let last = started + TAP;
	let place = scrollY;
	let next = requestAnimationFrame(move);

	function move(now: number) {
		if (now > last) {
			place = Math.max(0, place - speedAfter((now - started - TAP) / 1000) * ((now - last) / 1000));
			scrollTo({ top: place, behavior: 'instant' });
			last = now;
		}
		next = requestAnimationFrame(move);
	}

	function stop(event: Event) {
		cancelAnimationFrame(next);
		for (const name of ['pointerup', 'pointercancel', 'blur']) removeEventListener(name, stop);
		if (event.type === 'pointerup' && performance.now() - started < TAP) onTap();
	}
	for (const name of ['pointerup', 'pointercancel', 'blur']) addEventListener(name, stop);
}
