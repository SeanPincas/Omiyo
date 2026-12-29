<!--
	Leaves that fall from the pine branch. Put it at the branch's upper left corner. `--pine` is how
	wide the branch is. There are none for people who want less motion.
-->
<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { paintWhileVisible } from '../paintWhileVisible.ts';
	import { area, BRANCH_WIDTH, drawLeaf, leafAt, LEAVES } from './fallingLeaves.ts';

	const fall = (canvas: HTMLCanvasElement) => {
		const pen = canvas.getContext('2d');
		if (!pen || prefersReducedMotion.current) return;
		const { stop } = paintWhileVisible(canvas, (seconds) => {
			const scale = canvas.width / area.width;
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, canvas.width, canvas.height);
			pen.setTransform(scale, 0, 0, scale, 0, 0);
			for (let leaf = 0; leaf < LEAVES; leaf++) drawLeaf(pen, leafAt(leaf, seconds));
		});
		return stop;
	};
</script>

<canvas
	{@attach fall}
	aria-hidden="true"
	style:--wide={area.width / BRANCH_WIDTH}
	style:aspect-ratio="{area.width} / {area.height}"
></canvas>

<style>
	canvas {
		position: absolute;
		top: 0;
		left: 0;
		width: calc(var(--pine) * var(--wide));
		pointer-events: none;
	}
</style>
