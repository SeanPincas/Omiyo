/** The files hold one height for every second pixel, kept 32 times larger for accuracy. */
const STEP = 2;
const FILE_SCALE = 32;

/** Averages each height with its neighbours, so small bumps do not bend the flow. */
function soften(heights: Float32Array, reach: number): Float32Array {
	const last = heights.length - 1;
	const at = (index: number) => heights[Math.min(last, Math.max(0, index))];
	let sum = 0;
	for (let offset = -reach; offset <= reach; offset++) sum += at(offset);

	return heights.map((_, index) => {
		const average = sum / (reach * 2 + 1);
		sum += at(index + reach + 1) - at(index - reach);
		return average;
	});
}

/**
 * What the shader needs to follow each mountain: the height of its edge, how far along the
 * edge we have walked, and which way the slope leans.
 */
export function describeRidges(
	file: Uint16Array,
	mountains: number
): { width: number; values: Float32Array } {
	const width = file.length / mountains;
	const values = new Float32Array(file.length * 4);

	for (let mountain = 0; mountain < mountains; mountain++) {
		const start = mountain * width;
		const heights = Float32Array.from(
			file.subarray(start, start + width),
			(value) => value / FILE_SCALE
		);
		const curve = soften(soften(heights, 12), 12);
		const lean = soften(soften(heights, 60), 60);
		let walked = 0;

		for (let x = 0; x < width; x++) {
			const before = Math.max(0, x - 1);
			walked += Math.hypot(STEP, curve[x] - curve[before]);
			const slope = (lean[Math.min(width - 1, x + 1)] - lean[before]) / (STEP * 2);
			const direction = Math.min(0.6, Math.max(-0.6, slope * 1.1));
			values.set([heights[x], walked, direction, 0], (start + x) * 4);
		}
	}
	return { width, values };
}
