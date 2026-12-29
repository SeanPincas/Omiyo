<!--
	Light that moves over the water: the same picture twice, drifting against each other. It fills the
	positioned element around it, which needs `scenery` for `--land`, the height of the picture.
	`fadeIn` is how many pixels it takes to appear at the top, `fadeOut` where it disappears.
-->
<script lang="ts">
	import ripples from './artwork/ripples.webp';
	import { fadeCanvas } from './canvasFade.ts';
	import { paintWhileVisible } from './paintWhileVisible.ts';

	interface Props {
		fadeIn?: number;
		/** From where to where, as parts of the height */
		fadeOut?: [number, number];
	}

	let { fadeIn = 0, fadeOut }: Props = $props();

	/** The picture's width, in heights */
	const WIDE = 1.0667;
	/** Seconds for one whole picture sideways and down, and where each layer starts */
	const layers = [
		{ drift: -46, roll: 170, x: 0, y: 0, opacity: 1 },
		{ drift: 30, roll: 125, x: 0.4, y: 0.3, opacity: 0.75 }
	];

	const shine = (canvas: HTMLCanvasElement) => {
		const pen = canvas.getContext('2d');
		if (!pen) return;
		const image = new Image();
		const tile = document.createElement('canvas');
		let pattern: CanvasPattern | null = null;

		let scale = 1;
		let preparedFor = 0;

		/** One picture at the size it is shown, to repeat over the water. Only after a change of size. */
		const prepare = () => {
			if (preparedFor === canvas.width) return;
			preparedFor = canvas.width;
			scale = canvas.width / canvas.clientWidth;
			const land = parseFloat(getComputedStyle(canvas).getPropertyValue('--land')) || 560;
			const height = Math.round(land * scale);
			tile.height = height;
			tile.width = Math.round(height * WIDE);
			tile.getContext('2d')?.drawImage(image, 0, 0, tile.width, tile.height);
			pattern = pen.createPattern(tile, 'repeat');
		};

		const paint = (seconds: number) => {
			const { width, height } = canvas;
			if (!image.naturalWidth || !width || !height) return;
			prepare();
			if (!pattern) return;
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, width, height);
			pen.fillStyle = pattern;
			for (const { drift, roll, x, y, opacity } of layers) {
				const aside = ((x + seconds / drift) % 1) * tile.width;
				const down = ((y + seconds / roll) % 1) * tile.height;
				pen.globalAlpha = opacity;
				pen.setTransform(1, 0, 0, 1, aside, down);
				pen.fillRect(-aside, -down, width, height);
			}
			const stops: [number, number][] = [
				[0, fadeIn ? 0 : 1],
				[fadeIn * scale, 1]
			];
			if (fadeOut) stops.push([fadeOut[0] * height, 1], [fadeOut[1] * height, 0]);
			if (fadeIn || fadeOut) fadeCanvas(pen, stops);
		};

		// Soft light does not need the sharpest screen
		const painting = paintWhileVisible(canvas, paint, 1);
		image.onload = painting.repaint;
		image.src = ripples;
		return painting.stop;
	};
</script>

<canvas {@attach shine} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
