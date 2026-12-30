import { prefersReducedMotion } from 'svelte/motion';

const FRAMES_PER_SECOND = 30;

/**
 * Keeps a canvas painted while it is in view, sharp at any size. With less motion wanted, it is
 * painted once. Returns how to repaint it, and how to stop.
 *
 * `fresh` tells the painter to prepare its stored pictures again: after a change of size, and whenever
 * the graphics card may have lost them, such as after the computer was asleep.
 */
export function paintWhileVisible(
	canvas: HTMLCanvasElement,
	paint: (seconds: number, fresh: boolean) => void,
	/** At most this many canvas pixels in one pixel of the page */
	sharpest = 2
) {
	const still = prefersReducedMotion.current;
	let nextFrame = 0;
	let lastPaint = 0;

	let fresh = true;
	const refresh = () => (fresh = true);

	const repaint = () => paint(still ? 0 : performance.now() / 1000, true);

	const loop = (now: number) => {
		nextFrame = requestAnimationFrame(loop);
		if (now - lastPaint < 1000 / FRAMES_PER_SECOND - 4) return;
		lastPaint = now;
		paint(now / 1000, fresh);
		fresh = false;
	};

	const sizes = new ResizeObserver(() => {
		const sharpness = Math.min(devicePixelRatio, sharpest);
		canvas.width = Math.round(canvas.clientWidth * sharpness);
		canvas.height = Math.round(canvas.clientHeight * sharpness);
		repaint();
	});
	const visibility = new IntersectionObserver((entries) => {
		cancelAnimationFrame(nextFrame);
		// A busy page can report several changes at once. Only the last one is true now.
		if (!entries.at(-1)?.isIntersecting) return;
		refresh();
		if (!still) nextFrame = requestAnimationFrame(loop);
	});
	sizes.observe(canvas);
	visibility.observe(canvas);
	const restored = () => (still ? repaint() : refresh());
	canvas.addEventListener('contextrestored', restored);
	document.addEventListener('visibilitychange', restored);

	return {
		repaint,
		stop: () => {
			cancelAnimationFrame(nextFrame);
			sizes.disconnect();
			visibility.disconnect();
			canvas.removeEventListener('contextrestored', restored);
			document.removeEventListener('visibilitychange', restored);
		}
	};
}
