import { BLACK, css, RED, type Ink } from './inkColors.ts';
import { isDry, type InkTrail } from './inkTrail.ts';

export type Bar = { top: number; height: number; width: number };

function random(x: number, y: number) {
	let mixed = Math.imul(x + 1013, 374761393) ^ Math.imul(y + 7919, 668265263);
	mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
	mixed = Math.imul(mixed ^ (mixed >>> 16), 2246822519);
	return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296;
}

const smooth = (from: number, to: number, value: number) => {
	const part = Math.min(1, Math.max(0, (value - from) / (to - from)));
	return part * part * (3 - 2 * part);
};

/** Soft random values. The paper is the same everywhere, so ink dries in place. */
function grain(x: number, y: number) {
	const left = Math.floor(x);
	const top = Math.floor(y);
	const across = smooth(0, 1, x - left);
	const down = smooth(0, 1, y - top);
	const upper = random(left, top) * (1 - across) + random(left + 1, top) * across;
	const lower = random(left, top + 1) * (1 - across) + random(left + 1, top + 1) * across;
	return upper * (1 - down) + lower * down;
}

/** How dark the ink is at one point. `away` is the distance from the bar, `y` the place on the paper. */
export function inkAt(across: number, away: number, y: number, trail: InkTrail, width: number) {
	const along = away / trail.length;
	if (along >= 1) return 0;

	// The hand presses a little harder just after the bar, then lifts, with a slight sway
	const sway = Math.sin(y * 0.032) * 1.1 * along;
	const pressed = 1 + 0.2 * Math.sin(Math.min(1, along * 1.6) * Math.PI) - 0.42 * along ** 1.8;
	const side = across < sway ? 3 : 11;
	const rough = (grain(side, y * 0.07) - 0.5) * 1.5 + (grain(side + 20, y * 0.3) - 0.5) * 0.7;
	const half = (width / 2) * pressed + rough * Math.min(1, along * 6);
	const edge = smooth(half + 0.6, half - 0.6, Math.abs(across - sway));
	if (edge === 0) return 0;

	// Bristles: long streaks that lose their ink one after another
	const bristle =
		grain(across * 0.95 + 40, y * 0.022) * 0.72 + grain(across * 2.1, y * 0.07) * 0.28;
	const dry = along ** 1.5 * 1.04 + trail.dryness * 0.95;
	return edge * smooth(dry - 0.14, dry + 0.1, bristle + 0.16) * (1 - trail.dryness ** 3);
}

/**
 * Draws the bar and the ink above and below it, red where the page is dark. Sizes are in CSS
 * pixels. Without `showBar` only the drying ink is drawn.
 */
export function paintInk(
	context: CanvasRenderingContext2D,
	bar: Bar,
	above: InkTrail,
	below: InkTrail,
	isDarkAt: (y: number) => boolean,
	showBar = true
) {
	const { canvas } = context;
	const sharpness = canvas.width / canvas.clientWidth;
	const middle = canvas.clientWidth / 2;
	context.clearRect(0, 0, canvas.width, canvas.height);

	// The ink starts under the rounded end of the bar
	const start = bar.width / 2;
	const drawTrail = (trail: InkTrail, goesUp: boolean) => {
		if (isDry(trail) || trail.length < 2) return;
		const from = goesUp ? bar.top + start - trail.length : bar.top + bar.height - start;
		const first = Math.max(0, Math.floor(from * sharpness));
		const last = Math.min(canvas.height, Math.ceil((from + trail.length) * sharpness));
		if (last <= first) return;

		const pixels = context.createImageData(canvas.width, last - first);
		for (let row = 0; row < pixels.height; row++) {
			const y = (first + row + 0.5) / sharpness;
			const ink: Ink = isDarkAt(y) ? RED : BLACK;
			const away = goesUp ? from + trail.length - y : y - from;
			for (let column = 0; column < pixels.width; column++) {
				const across = (column + 0.5) / sharpness - middle;
				const dark = inkAt(across, Math.max(0, away), y, trail, bar.width);
				if (dark === 0) continue;
				const at = (row * pixels.width + column) * 4;
				pixels.data.set(ink, at);
				pixels.data[at + 3] = dark * 255;
			}
		}
		context.putImageData(pixels, 0, first);
	};
	drawTrail(above, true);
	drawTrail(below, false);

	if (!showBar) return;
	context.save();
	context.beginPath();
	context.roundRect(
		(middle - bar.width / 2) * sharpness,
		bar.top * sharpness,
		bar.width * sharpness,
		bar.height * sharpness,
		(bar.width / 2) * sharpness
	);
	context.clip();
	// One color at a time, from each edge of a dark part to the next
	const end = Math.ceil(bar.top + bar.height);
	let from = Math.floor(bar.top);
	for (let y = from + 1; y <= end; y++) {
		if (y < end && isDarkAt(y) === isDarkAt(from)) continue;
		context.fillStyle = css(isDarkAt(from) ? RED : BLACK);
		context.fillRect(0, from * sharpness, canvas.width, (y - from) * sharpness);
		from = y;
	}
	context.restore();
}
