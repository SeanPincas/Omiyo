/**
 * Fades what is on a canvas. Every stop is [place from the top in pixels, strength from 0 to 1].
 * This is much lighter than a CSS mask, which the browser works out again for every frame.
 */
export function fadeCanvas(pen: CanvasRenderingContext2D, stops: [number, number][]) {
	const { width, height } = pen.canvas;
	const fade = pen.createLinearGradient(0, 0, 0, height);
	for (const [place, strength] of stops) {
		fade.addColorStop(Math.min(1, Math.max(0, place / height)), `rgb(0 0 0 / ${strength})`);
	}
	pen.save();
	pen.setTransform(1, 0, 0, 1, 0, 0);
	pen.globalAlpha = 1;
	pen.globalCompositeOperation = 'destination-in';
	pen.fillStyle = fade;
	pen.fillRect(0, 0, width, height);
	pen.restore();
}
