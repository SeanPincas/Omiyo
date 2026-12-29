/**
 * Birds that fly together. Positions and sizes are in units of the flock's own area. The canvas
 * stretches that area over the element around it, so keep the same shape there.
 */
export type Flock = {
	area: { left: number; top: number; width: number; height: number };
	birds: Bird[];
	/** Any number. Two flocks with their own number never fly alike. */
	seed: number;
	/** Below 1 is slower, for large birds */
	pace?: number;
};

/** The hero's birds are measured from the middle of the sun. This many units are its whole picture. */
export const SUN_SIZE = 336;

type Bird = { x: number; y: number; size: number; tilt: number };

/** Beside the sun, as they were first painted. */
const birdsBesideTheSun: Bird[] = [
	{ x: -545, y: -36, size: 12.2, tilt: -0.09 },
	{ x: -468, y: -47, size: 12.7, tilt: 0.24 },
	{ x: -403, y: -50, size: 10.8, tilt: 0.38 },
	{ x: -360, y: -67, size: 14.9, tilt: -0.21 },
	{ x: -319, y: -79, size: 12.7, tilt: 0.09 },
	{ x: -285, y: -102, size: 12.9, tilt: -0.25 },
	{ x: -251, y: -119, size: 10.3, tilt: 0.26 },
	{ x: -157, y: -41, size: 16.2, tilt: -0.32 },
	{ x: -118, y: -62, size: 18.9, tilt: -0.23 },
	{ x: -97, y: -18, size: 12.1, tilt: -0.23 },
	{ x: -73, y: -14, size: 14.7, tilt: -0.2 },
	{ x: -3, y: 12, size: 15.1, tilt: 0.2 }
];

export const besideTheSun: Flock = {
	area: { left: -650, top: -190, width: 760, height: 280 },
	birds: birdsBesideTheSun,
	seed: 0
};

/** On phones only the last five, which are close to the sun. */
export const besideTheSunOnPhones: Flock = {
	...besideTheSun,
	birds: birdsBesideTheSun.slice(-5),
	seed: birdsBesideTheSun.length - 5
};

const beside = { left: 0, top: 0, width: 460, height: 230 };

/** At the end of the page: four at the left of the words and three at the right. */
export const leftOfTheWords: Flock = {
	area: beside,
	birds: [
		{ x: 118, y: 150, size: 14.5, tilt: -0.12 },
		{ x: 196, y: 82, size: 18.5, tilt: 0.2 },
		{ x: 266, y: 138, size: 13, tilt: -0.24 },
		{ x: 334, y: 96, size: 16.5, tilt: 0.14 }
	],
	seed: 30
};

export const rightOfTheWords: Flock = {
	area: beside,
	birds: [
		{ x: 140, y: 92, size: 17, tilt: -0.2 },
		{ x: 232, y: 146, size: 13.5, tilt: 0.16 },
		{ x: 318, y: 84, size: 18.5, tilt: -0.1 }
	],
	seed: 50
};

/** Three cranes over the lake, where the steps are explained */
export const cranesOverTheLake: Flock = {
	area: { left: 0, top: 0, width: 590, height: 220 },
	birds: [
		{ x: 134, y: 100, size: 42, tilt: -0.1 },
		{ x: 300, y: 118, size: 54, tilt: -0.14 },
		{ x: 452, y: 102, size: 46, tilt: 0.08 }
	],
	seed: 70,
	pace: 0.8
};

/** No bird ever goes further than this from its own place. */
export const FARTHEST = 80;

export type Pose = Bird & {
	/** How high the middle of the wing is, and its tip, which follows a moment later. -1 to 1. */
	wing: number;
	tip: number;
	/** Where it is on its ring, as an angle. It flies along the ring. */
	turn: number;
};

const FULL_TURN = Math.PI * 2;

/** A fixed random number from 0 to 1 for each bird and question, so no two fly alike. */
function chance(bird: number, question: number) {
	const value = Math.sin(bird * 127.1 + question * 311.7) * 43758.5453;
	return value - Math.floor(value);
}

const between = (from: number, to: number, part: number) => from + (to - from) * part;

/** Wanders between -1 and 1 and takes very long to repeat */
function wander(seconds: number, start: number) {
	return (
		(Math.sin(seconds * 0.37 + start * 6.1) +
			Math.sin(seconds * 0.83 + start * 13.7) * 0.6 +
			Math.sin(seconds * 0.19 + start * 3.3) * 0.8) /
		2.4
	);
}

const ease = (value: number) => {
	const part = Math.min(1, Math.max(0, value));
	return part * part * (3 - 2 * part);
};

/** Wings held still, a little raised */
const GLIDE = 0.35;

/**
 * The wings at a moment. Time is cut into rounds of a few seconds. In each one the bird flaps
 * 2 to 4 times, starting at a random moment, and glides for the rest.
 */
export function wingsOf(bird: number, seconds: number) {
	const round = between(5, 8, chance(bird, 8));
	const time = seconds + chance(bird, 9) * round;
	const count = Math.floor(time / round);
	const pick = (question: number) => chance(bird, 100 + count * 3 + question);

	const flaps = 2 + Math.floor(pick(0) * 3);
	const oneFlap = between(0.85, 1.1, pick(1));
	const start = pick(2) * (round - flaps * oneFlap);
	const done = (time - count * round - start) / oneFlap;

	const strength = ease(done / 0.3) * ease((flaps - done) / 0.45);
	const beat = done * FULL_TURN;
	const wobble = wander(seconds * 1.7, chance(bird, 10)) * 0.07;
	return {
		strength,
		wing: between(GLIDE + wobble, Math.sin(beat), strength),
		tip: between(GLIDE * 0.4 + wobble, Math.sin(beat - 0.9), strength)
	};
}

/** Where one bird is and what its wings do at a moment. */
export function poseOf({ birds, seed, pace = 1 }: Flock, index: number, time: number): Pose {
	const seconds = time * pace;
	const { x, y, size, tilt } = birds[index];
	const bird = seed + index;
	const pick = (question: number) => chance(bird, question);

	// The flock circles one way, each bird on its own flat ring, with a little swinging added
	const angle = (seconds / between(13, 19, pick(2)) + pick(3)) * FULL_TURN;
	const wide = between(42, 62, pick(4));
	const high = between(15, 24, pick(5));
	const swingX = wander(seconds, pick(6)) * 10;
	const swingY = wander(seconds, pick(7) + 1) * 8;
	const { strength, wing, tip } = wingsOf(bird, seconds);

	return {
		x: x + Math.cos(angle) * wide + swingX,
		// The body sinks a little when the wings go up
		y: y + Math.sin(angle) * high + swingY - wing * strength * size * 0.12,
		// Larger on the near side of the ring
		size: size * (1 + 0.14 * Math.sin(angle)),
		// Leans into the turn
		tilt: tilt * 0.4 + Math.cos(angle) * 0.2 + wander(seconds, pick(11) + 3) * 0.14,
		wing,
		tip,
		turn: angle
	};
}

export type Pen = Pick<
	CanvasRenderingContext2D,
	'save' | 'restore' | 'translate' | 'rotate' | 'beginPath' | 'moveTo' | 'bezierCurveTo' | 'fill'
>;

/** Two brush strokes, thick at the body and thin at the tips */
export function drawBird(pen: Pen, { x, y, size, tilt, wing, tip }: Pose) {
	pen.save();
	pen.translate(x, y);
	pen.rotate(tilt);
	const bend = (0.26 + 0.44 * wing) * size;
	const end = (0.02 + 0.6 * tip) * size;
	const reach = (1 - 0.14 * Math.abs(tip)) * size;
	const middle = (bend + end) / 2;

	pen.beginPath();
	for (const side of [-1, 1]) {
		pen.moveTo(0, 0);
		pen.bezierCurveTo(
			side * reach * 0.24,
			-bend * 1.15 - size * 0.05,
			side * reach * 0.68,
			-middle - size * 0.2,
			side * reach,
			-end
		);
		pen.bezierCurveTo(
			side * reach * 0.62,
			-middle - size * 0.02,
			side * reach * 0.28,
			-bend * 0.7 + size * 0.12,
			0,
			size * 0.17
		);
	}
	pen.fill();
	pen.restore();
}
