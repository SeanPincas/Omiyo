<!--
	A picture's reflection in moving water, with the page's one ripple (ripple.ts). It fills the
	positioned element around it. `from` is where the water starts in the picture, in percent from
	its top. `upsideDown` is for inside an element that is turned over. `fade` is where it gets weaker
	and where it is gone, in percent.
-->
<script lang="ts">
	import { fadeCanvas } from './canvasFade.ts';
	import { paintWhileVisible } from './paintWhileVisible.ts';
	import { boatWidth, drawRippled } from './ripple.ts';

	interface Props {
		picture: string;
		from?: number;
		upsideDown?: boolean;
		fade?: [number, number];
	}

	let { picture, from = 0, upsideDown = false, fade }: Props = $props();

	const reflect = (canvas: HTMLCanvasElement) => {
		const pen = canvas.getContext('2d');
		if (!pen) return;
		const image = new Image();
		// The picture at the size of the canvas, so every strip is a plain copy
		const sized = document.createElement('canvas');
		let boat = 0;

		const paint = (seconds: number) => {
			const { width, height } = canvas;
			if (!image.naturalWidth || !width || !height) return;
			if (sized.width !== width || sized.height !== height) {
				sized.width = width;
				sized.height = height;
				boat = boatWidth(canvas);
				const sizedPen = sized.getContext('2d');
				if (sizedPen) sizedPen.imageSmoothingQuality = 'high';
				sizedPen?.drawImage(image, 0, 0, width, height);
			}
			pen.clearRect(0, 0, width, height);
			const part = { from: (from / 100) * height, to: height, boat, upsideDown };
			drawRippled(pen, sized, seconds, part);
			if (fade) {
				const [weaker, gone] = fade.map((place) => (place / 100) * height);
				fadeCanvas(pen, [
					[0, 1],
					[weaker, 1],
					[gone, 0]
				]);
			}
		};

		const painting = paintWhileVisible(canvas, paint);
		image.onload = painting.repaint;
		image.src = picture;
		return painting.stop;
	};
</script>

<canvas {@attach reflect} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
