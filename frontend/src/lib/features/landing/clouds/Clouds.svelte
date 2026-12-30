<!--
	Flat Japanese clouds that flow, melt and come back in a new form. They fill the positioned element
	around them, in the text color. They keep still for people who want less motion. `rippling` is for
	their reflection, inside an element that is turned over.
-->
<script lang="ts">
	import { paintWhileVisible } from '../paintWhileVisible.ts';
	import { rippler } from '../ripple.ts';
	import { cloudAt } from './cloudLife.ts';
	import { drawCloud } from './drawCloud.ts';
	import type { Sky } from './skies.ts';

	let { sky, rippling = false }: { sky: Sky; rippling?: boolean } = $props();

	const flow = (canvas: HTMLCanvasElement) => {
		const pen = canvas.getContext('2d');
		if (!pen) return;
		const { height, clouds } = sky;
		const ripple = rippling ? rippler(canvas, pen, true) : undefined;
		const { color } = getComputedStyle(canvas);

		return paintWhileVisible(canvas, (seconds) => {
			if (!canvas.width || !canvas.height) return;
			const unit = canvas.height / height;
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, canvas.width, canvas.height);
			pen.fillStyle = color;
			for (const place of clouds) {
				const scale = unit * place.size;
				pen.setTransform(scale, 0, 0, scale, place.x * canvas.width, place.y * unit);
				drawCloud(pen, cloudAt(place, seconds));
			}
			ripple?.(seconds);
		}).stop;
	};
</script>

<canvas {@attach flow} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
