/** Soft random clouds that repeat at every edge, with four different ones in one picture. */
export const NOISE_SIZE = 256;

const CELLS = 16;
const OCTAVES = 4;

/** The same numbers every time, so the moving painting always starts like the still one. */
function randomNumbers(seed: number) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}

const smooth = (part: number) => part * part * (3 - 2 * part);

export function makeNoise(): Uint8Array {
	const pixels = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);

	for (let channel = 0; channel < 4; channel++) {
		const random = randomNumbers(channel * 97 + 11);
		const total = new Float32Array(NOISE_SIZE * NOISE_SIZE);
		let strength = 1;
		let strengths = 0;

		for (let octave = 0; octave < OCTAVES; octave++) {
			const cells = CELLS << octave;
			const points = Float32Array.from({ length: cells * cells }, random);
			const step = cells / NOISE_SIZE;

			for (let y = 0; y < NOISE_SIZE; y++) {
				const top = Math.floor(y * step);
				const down = smooth(y * step - top);
				const upperRow = top * cells;
				const lowerRow = ((top + 1) % cells) * cells;

				for (let x = 0; x < NOISE_SIZE; x++) {
					const left = Math.floor(x * step);
					const across = smooth(x * step - left);
					const right = (left + 1) % cells;
					const upper = points[upperRow + left] * (1 - across) + points[upperRow + right] * across;
					const lower = points[lowerRow + left] * (1 - across) + points[lowerRow + right] * across;
					total[y * NOISE_SIZE + x] += strength * (upper * (1 - down) + lower * down);
				}
			}
			strengths += strength;
			strength /= 2;
		}

		total.forEach((value, index) => {
			pixels[index * 4 + channel] = Math.round((value / strengths) * 255);
		});
	}
	return pixels;
}
