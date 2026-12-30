// The one ripple that every reflection on the page has, first made for the boat. A reflection is cut
// into thin strips that sway one after another, wider the farther they are from the thing itself.
// All sizes come from the boat's width (`--boat`), so every ripple in the same lake is alike.

/** From one side to the other */
const SWAY_SECONDS = 2.1;
/** Each strip follows the one before it, so the ripple travels away */
const SECONDS_BETWEEN = 0.34;
/** In boat widths: the height of a strip, and how far the first and the last one sway */
const STRIP = 0.0143;
const FIRST_SWAY = 0.0035;
const LAST_SWAY = 0.0275;

export interface Strip {
	top: number;
	height: number;
	/** How far it is from its place at this moment */
	aside: number;
}

/**
 * The strips between two heights of a picture, in canvas pixels. `upsideDown` is for a picture that
 * is turned over: there the thing itself is at the lower end.
 */
export function stripsAt(
	seconds: number,
	{ from, to, boat, upsideDown = false }: RippledPart
): Strip[] {
	const count = Math.max(1, Math.round((to - from) / Math.max(1, boat * STRIP)));
	return Array.from({ length: count }, (_, index) => {
		const top = Math.round(from + ((to - from) * index) / count);
		const bottom = Math.round(from + ((to - from) * (index + 1)) / count);
		const away = upsideDown ? count - 1 - index : index;
		const sway = FIRST_SWAY + (LAST_SWAY - FIRST_SWAY) * (away / count);
		const moment = (Math.PI * (seconds - away * SECONDS_BETWEEN)) / SWAY_SECONDS;
		return { top, height: bottom - top, aside: -Math.cos(moment) * sway * boat };
	});
}

export interface RippledPart {
	from: number;
	to: number;
	/** How wide the boat is on this screen, in the same pixels */
	boat: number;
	upsideDown?: boolean;
}

/** Draws a picture that has the size of the canvas, rippled. */
export function drawRippled(
	pen: CanvasRenderingContext2D,
	picture: CanvasImageSource,
	seconds: number,
	part: RippledPart
) {
	const { width } = pen.canvas;
	for (const { top, height, aside } of stripsAt(seconds, part)) {
		if (height > 0) pen.drawImage(picture, 0, top, width, height, aside, top, width, height);
	}
}

/** The boat's width in canvas pixels. `--boat` is a registered length: styles/scenery.scss. */
export function boatWidth(canvas: HTMLCanvasElement): number {
	const width = parseFloat(getComputedStyle(canvas).getPropertyValue('--boat')) || 112;
	return (width * canvas.width) / Math.max(1, canvas.clientWidth);
}

/** For a canvas that draws its own picture: ripples what is on it. Call it after every drawing. */
export function rippler(canvas: HTMLCanvasElement, pen: CanvasRenderingContext2D) {
	const copy = document.createElement('canvas');
	const copyPen = copy.getContext('2d');
	let boat = 0;

	return (seconds: number) => {
		const { width, height } = canvas;
		if (copy.width !== width || copy.height !== height) {
			copy.width = width;
			copy.height = height;
			boat = boatWidth(canvas);
		}
		copyPen?.clearRect(0, 0, width, height);
		copyPen?.drawImage(canvas, 0, 0);
		pen.setTransform(1, 0, 0, 1, 0, 0);
		pen.clearRect(0, 0, width, height);
		drawRippled(pen, copy, seconds, { from: 0, to: height, boat, upsideDown: true });
	};
}
