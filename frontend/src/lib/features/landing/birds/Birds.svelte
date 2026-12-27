<!--
	A flock that flies over the element around it. Each bird flaps a few times, glides, and circles
	slowly around its own place. They keep still for people who want less motion.
-->
<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { drawBird, poseOf, type Flock } from './flock.ts';

	const FRAMES_PER_SECOND = 30;

	let { flock }: { flock: Flock } = $props();

	const fly = (canvas: HTMLCanvasElement) => {
		const pen = canvas.getContext('2d');
		if (!pen) return;
		const still = prefersReducedMotion.current;
		const { area, birds } = flock;
		let nextFrame = 0;
		let lastPaint = 0;

		const paint = (seconds: number) => {
			const scale = canvas.width / area.width;
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, canvas.width, canvas.height);
			pen.setTransform(scale, 0, 0, scale, -area.left * scale, -area.top * scale);
			pen.fillStyle = 'rgb(36 35 33 / 88%)';
			for (const index of birds.keys()) drawBird(pen, poseOf(flock, index, seconds));
		};

		const loop = (now: number) => {
			nextFrame = requestAnimationFrame(loop);
			if (now - lastPaint < 1000 / FRAMES_PER_SECOND - 4) return;
			lastPaint = now;
			paint(now / 1000);
		};

		const sizes = new ResizeObserver(() => {
			const sharpness = Math.min(devicePixelRatio, 2);
			canvas.width = Math.round(canvas.clientWidth * sharpness);
			canvas.height = Math.round(canvas.clientHeight * sharpness);
			paint(performance.now() / 1000);
		});
		const visibility = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(nextFrame);
			if (entry.isIntersecting && !still) nextFrame = requestAnimationFrame(loop);
		});
		sizes.observe(canvas);
		visibility.observe(canvas);

		return () => {
			cancelAnimationFrame(nextFrame);
			sizes.disconnect();
			visibility.disconnect();
		};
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
