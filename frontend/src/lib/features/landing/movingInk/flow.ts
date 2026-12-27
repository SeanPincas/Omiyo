import type { Painting } from './mountains.ts';
import type { Painter } from './painter.ts';
import { shownPart, type View } from './view.ts';

type Artwork = { ridges: string; trees: string };

type Options = {
	/** The still picture. The moving one copies its size and crop. */
	still: HTMLImageElement;
	painting: Painting;
	artwork: Artwork;
	mirrored: boolean;
	/** Told when the moving painting is showing, and when it has to give the still one back. */
	onflowing: (flowing: boolean) => void;
};

const FRAMES_PER_SECOND = 30;
const WIDEST = 1920;

/** After this many frames we check if the device keeps up. */
const FRAMES_TO_JUDGE = 40;
const TOO_SLOW = 1.5;
const LOWEST_QUALITY = 0.5;

/** A longer wait means the browser is resting a hidden tab, not that the device is slow. */
const RESTING = 400;

/** One clock, so the lake always mirrors the valley at the same moment. */
let clockStart: number | undefined;

async function loadPainter(canvas: HTMLCanvasElement, options: Options) {
	const { painting, artwork, mirrored } = options;
	const trees = new Image();
	trees.src = artwork.trees;
	// The painter is only downloaded by devices that will use it
	const [{ createPainter }, ridges] = await Promise.all([
		import('./painter.ts'),
		fetch(artwork.ridges).then((response) => response.arrayBuffer()),
		trees.decode()
	]);
	return createPainter(canvas, painting, new Uint16Array(ridges), trees, { mirrored });
}

/** Paints on the canvas until the returned function is called. */
export function flowInk(canvas: HTMLCanvasElement, options: Options): () => void {
	const { still, painting, mirrored, onflowing } = options;
	// The water blurs what it mirrors, so fewer pixels look the same there
	const detail = mirrored ? 0.5 : 1;

	let painter: Painter | null = null;
	let view: View = { x: 0, y: 0, width: painting.width, height: painting.height };
	let quality = 1;
	let onScreen = false;
	let stopped = false;
	let nextFrame = 0;
	let lastPaint = 0;
	let frames = 0;
	let framesStart = 0;

	const measure = () => {
		const { clientWidth, clientHeight } = still;
		if (!clientWidth || !clientHeight) return;
		const style = getComputedStyle(still);
		view = shownPart(
			painting,
			clientWidth,
			clientHeight,
			style.objectFit,
			parseFloat(style.objectPosition) || 0
		);
		const sharpness = Math.min(devicePixelRatio, 1.5, WIDEST / clientWidth) * detail * quality;
		canvas.width = Math.round(clientWidth * sharpness);
		canvas.height = Math.round(clientHeight * sharpness);
		lastPaint = 0;
	};

	const stop = () => {
		stopped = true;
		cancelAnimationFrame(nextFrame);
		sizes.disconnect();
		visibility.disconnect();
		coming.disconnect();
		canvas.removeEventListener('webglcontextlost', giveUp);
		painter?.stop();
	};

	const giveUp = () => {
		onflowing(false);
		stop();
	};

	/** Fewer pixels when the device is slow, and the still picture when that is not enough. */
	const keepUp = (now: number) => {
		if (frames++ === 0) framesStart = now;
		if (frames <= FRAMES_TO_JUDGE) return;
		const slowness = (now - framesStart) / FRAMES_TO_JUDGE / (1000 / FRAMES_PER_SECOND);
		frames = 0;
		if (slowness < TOO_SLOW) return;
		if (quality <= LOWEST_QUALITY) return giveUp();
		quality = Math.max(LOWEST_QUALITY, quality * 0.7);
		measure();
	};

	const loop = (now: number) => {
		if (stopped || !onScreen || !painter) return;
		nextFrame = requestAnimationFrame(loop);
		// A little early is fine, or a 60 Hz screen would skip every third frame
		if (now - lastPaint < 1000 / FRAMES_PER_SECOND - 4) return;
		if (now - lastPaint > RESTING) frames = 0;
		lastPaint = now;
		clockStart ??= now;
		painter.paint(view, Math.max(0, now - clockStart) / 1000);
		keepUp(now);
	};

	const restart = () => {
		cancelAnimationFrame(nextFrame);
		frames = 0;
		nextFrame = requestAnimationFrame(loop);
	};

	const sizes = new ResizeObserver(() => {
		measure();
		restart();
	});
	const visibility = new IntersectionObserver(
		([entry]) => {
			onScreen = entry.isIntersecting;
			if (onScreen) restart();
		},
		{ rootMargin: '80px' }
	);
	const comeBack = () => {
		if (!document.hidden) restart();
	};

	document.addEventListener('visibilitychange', comeBack);
	canvas.addEventListener('webglcontextlost', giveUp);

	const start = () =>
		loadPainter(canvas, options)
			.then((ready) => {
				if (stopped) return ready?.stop();
				if (!ready) return;
				painter = ready;
				sizes.observe(still);
				visibility.observe(still);
				onflowing(true);
			})
			// The still picture is already there, so a failed download needs no message
			.catch(() => {});

	// Nothing is downloaded before the painting is less than two windows away
	const coming = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			coming.disconnect();
			void start();
		},
		{ rootMargin: '200%' }
	);
	coming.observe(still);

	return () => {
		document.removeEventListener('visibilitychange', comeBack);
		stop();
	};
}
