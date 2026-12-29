<!--
	A flock that flies over the element around it. Each bird flaps a few times, glides, and circles
	slowly around its own place. They keep still for people who want less motion. `kind` is how a bird
	is drawn. `rippling` is for the flock's reflection, inside an element that is
	turned over.
-->
<script lang="ts">
	import { paintWhileVisible } from '../paintWhileVisible.ts';
	import { boatWidth, drawRippled } from '../ripple.ts';
	import { drawCrane } from './crane.ts';
	import { drawBird, poseOf, type Flock } from './flock.ts';

	interface Props {
		flock: Flock;
		kind?: 'bird' | 'crane';
		rippling?: boolean;
	}

	let { flock, kind = 'bird', rippling = false }: Props = $props();

	const fly = (canvas: HTMLCanvasElement) => {
		const pen = canvas.getContext('2d');
		if (!pen) return;
		const { area, birds } = flock;
		const draw = kind === 'crane' ? drawCrane : drawBird;
		const copy = document.createElement('canvas');
		let boat = 0;

		/** Draws what is on the canvas once more, in swaying strips. */
		const ripple = (seconds: number) => {
			const { width, height } = canvas;
			if (copy.width !== width || copy.height !== height) {
				copy.width = width;
				copy.height = height;
				boat = boatWidth(canvas);
			}
			const copyPen = copy.getContext('2d');
			copyPen?.clearRect(0, 0, width, height);
			copyPen?.drawImage(canvas, 0, 0);
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, width, height);
			const part = { from: 0, to: height, boat, upsideDown: true };
			drawRippled(pen, copy, seconds, part);
		};

		const { stop } = paintWhileVisible(canvas, (seconds) => {
			if (!canvas.width || !canvas.height) return;
			const scale = canvas.width / area.width;
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, canvas.width, canvas.height);
			pen.setTransform(scale, 0, 0, scale, -area.left * scale, -area.top * scale);
			pen.fillStyle = 'rgb(36 35 33 / 88%)';
			for (const index of birds.keys()) draw(pen, poseOf(flock, index, seconds));
			if (rippling) ripple(seconds);
		});
		return stop;
	};
</script>

<canvas {@attach fly} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
