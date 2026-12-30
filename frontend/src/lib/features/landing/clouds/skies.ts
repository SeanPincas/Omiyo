import type { CloudPlace } from './cloudLife.ts';

export interface Sky {
	/** How many units high the element around the clouds is */
	height: number;
	clouds: CloudPlace[];
}

/** Around the sun of the valley, clear of the title and the birds */
export const aroundTheSun: Sky = {
	height: 268,
	clouds: [
		{ x: 0.17, y: 72, size: 0.68, seed: 2 },
		{ x: 0.35, y: 196, size: 0.62, seed: 4 },
		{ x: 0.83, y: 178, size: 1, seed: 3 }
	]
};

/** Phones have only the sky above the sun */
export const aboveTheSun: Sky = { height: 88, clouds: [{ x: 0.5, y: 44, size: 0.72, seed: 3 }] };

/** Over the lake with the torii */
export const overTheTorii: Sky = {
	height: 240,
	clouds: [
		{ x: 0.4, y: 42, size: 0.8, seed: 4 },
		{ x: 0.72, y: 88, size: 0.95, seed: 5 },
		{ x: 0.93, y: 34, size: 0.72, seed: 6 }
	]
};

/** Behind the high mountains at the end of the page */
export const behindTheMountains: Sky = {
	height: 640,
	clouds: [
		{ x: 0.2, y: 150, size: 1.05, seed: 6 },
		{ x: 0.79, y: 104, size: 1.15, seed: 8 }
	]
};

/** Phones and tablets: in the open sky between the words and the peaks */
export const underTheWords: Sky = {
	height: 640,
	clouds: [
		{ x: 0.14, y: 262, size: 0.66, seed: 6 },
		{ x: 0.82, y: 236, size: 0.74, seed: 8 }
	]
};

/** Bands of mist in front of their two highest peaks */
export const beforeTheMountains: Sky = {
	height: 640,
	clouds: [
		{ x: 0.1, y: 250, size: 1.35, seed: 9 },
		{ x: 0.88, y: 226, size: 1.5, seed: 5 }
	]
};
