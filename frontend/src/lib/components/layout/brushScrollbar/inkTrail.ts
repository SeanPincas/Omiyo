/** The ink on one side of the bar. Two of these exist, for scrolling down and for scrolling up. */
export type InkTrail = {
	/** How far the ink reaches from the bar, in pixels */
	length: number;
	/** 0 is fresh ink, 1 has dried away */
	dryness: number;
};

export const LONGEST_TRAIL = 150;

/** Trail length for each pixel per second of scrolling. One turn of a mouse wheel leaves about a third. */
const LENGTH_PER_SPEED = 0.075;
const SLOWEST = 40;

const SECONDS_TO_GROW = 0.07;
const SECONDS_TO_DRY = 0.42;

export const noInk = (): InkTrail => ({ length: 0, dryness: 1 });

export const isDry = (trail: InkTrail) => trail.dryness >= 1;

/** One moment later. `speed` is how fast this side is being painted, or 0 when it is not. */
export function flowInk(trail: InkTrail, speed: number, seconds: number): InkTrail {
	if (speed < SLOWEST) {
		const dryness = Math.min(1, trail.dryness + seconds / SECONDS_TO_DRY);
		return { length: dryness < 1 ? trail.length : 0, dryness };
	}
	const wanted = Math.min(LONGEST_TRAIL, speed * LENGTH_PER_SPEED);
	const change = 1 - Math.exp(-seconds / SECONDS_TO_GROW);
	// It grows fast and never shrinks at once: old ink dries instead
	const length = Math.max(trail.length + (wanted - trail.length) * change, trail.length * 0.985);
	const thinner = Math.min(0.35, Math.max(0, 1 - wanted / Math.max(length, 1)) * 0.6);
	return { length, dryness: trail.dryness + (thinner - trail.dryness) * change };
}
