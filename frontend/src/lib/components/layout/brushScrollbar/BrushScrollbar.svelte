<!--
	The page's scrollbar: a black brush that leaves ink behind it while you scroll. The ink dries
	fast. Over a black part of the page the ink is red. At the end of a long page the bar winds up
	into the "Back to top" ball. The page still scrolls by itself, so the keyboard, mouse wheel and touch work as always.
	Phones and tablets keep their own scrollbar.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import BackToTop from './BackToTop.svelte';
	import { barPlace, isAtEnd, pageDistance } from './barPlace.ts';
	import { findDarkParts, isDark } from './darkParts.ts';
	import { flowInk, isDry, noInk } from './inkTrail.ts';
	import { paintInk } from './paintInk.ts';

	const BAR_WIDTH = 10;
	const BAR_WIDTH_HELD = 12;

	let canvas: HTMLCanvasElement;
	let needed = $state(false);
	let near = $state(false);
	let dragging = $state(false);
	let ended = $state(false);
	/** Where the bar's upper end is while it rolls up or is a ball */
	let upperEnd = $state<number | null>(null);

	let above = noInk();
	let below = noInk();
	let speed = 0;
	let lastScroll = 0;
	let lastTime = 0;
	let nextFrame = 0;
	let dragStart = { pointer: 0, scrolled: 0 };

	const readPage = () => ({
		window: innerHeight,
		page: document.documentElement.scrollHeight,
		scrolled: scrollY
	});

	function paint() {
		const page = readPage();
		const place = barPlace(page);
		needed = place !== null;
		ended = isAtEnd(page);
		const context = canvas.getContext('2d');
		if (!place || !context) return;
		const parts = findDarkParts();
		paintInk(
			context,
			{
				...place,
				top: upperEnd ?? place.top,
				width: near || dragging ? BAR_WIDTH_HELD : BAR_WIDTH
			},
			above,
			below,
			(y) => isDark(parts, y),
			upperEnd === null
		);
	}

	function frame(now: number) {
		// The first frame after a rest has no time to compare with
		const seconds = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
		const moved = scrollY - lastScroll;
		speed += (moved / seconds - speed) * (1 - Math.exp(-seconds / 0.04));
		lastScroll = scrollY;
		lastTime = now;

		if (!prefersReducedMotion.current) {
			above = flowInk(above, speed, seconds);
			below = flowInk(below, -speed, seconds);
		}
		paint();

		const resting = Math.abs(speed) < 1 && isDry(above) && isDry(below);
		if (resting) lastTime = 0;
		nextFrame = resting ? 0 : requestAnimationFrame(frame);
	}

	function wake() {
		if (!nextFrame) nextFrame = requestAnimationFrame(frame);
	}

	function resize() {
		const sharpness = Math.min(devicePixelRatio, 2);
		canvas.width = Math.round(canvas.clientWidth * sharpness);
		canvas.height = Math.round(canvas.clientHeight * sharpness);
		paint();
	}

	function rolledBar() {
		const place = barPlace(readPage());
		return place && { ...place, width: BAR_WIDTH };
	}

	// The ball takes over from the bar, and gives it back
	$effect(() => {
		void upperEnd;
		paint();
	});

	const jumpTo = (top: number) => scrollTo({ top, behavior: 'instant' });

	function press(event: PointerEvent) {
		if (event.button !== 0) return;
		const page = readPage();
		const place = barPlace(page);
		if (!place) return;
		event.preventDefault();
		canvas.setPointerCapture(event.pointerId);

		const onBar = event.clientY >= place.top && event.clientY <= place.top + place.height;
		if (!onBar) {
			// Beside the bar: bring its middle here
			const distance = event.clientY - place.top - place.height / 2;
			jumpTo(page.scrolled + pageDistance(distance, place.travel, page));
		}
		dragStart = { pointer: event.clientY, scrolled: scrollY };
		dragging = true;
	}

	function drag(event: PointerEvent) {
		if (!dragging) return;
		const page = readPage();
		const place = barPlace(page);
		if (!place) return;
		const distance = event.clientY - dragStart.pointer;
		jumpTo(dragStart.scrolled + pageDistance(distance, place.travel, page));
	}

	function letGo() {
		dragging = false;
		wake();
	}

	function pointAt(over: boolean) {
		near = over;
		wake();
	}

	onMount(() => {
		lastScroll = scrollY;
		resize();
		const sizes = new ResizeObserver(resize);
		sizes.observe(document.body);
		sizes.observe(canvas);
		return () => {
			sizes.disconnect();
			cancelAnimationFrame(nextFrame);
		};
	});
</script>

<svelte:window onscroll={wake} onresize={resize} />

<canvas
	bind:this={canvas}
	class={['brush-scrollbar', { needed }]}
	aria-hidden="true"
	onpointerdown={press}
	onpointermove={drag}
	onpointerup={letGo}
	onpointercancel={letGo}
	onpointerenter={() => pointAt(true)}
	onpointerleave={() => pointAt(false)}
></canvas>
<BackToTop atEnd={ended && !dragging} bar={rolledBar} bind:upperEnd />

<style>
	.brush-scrollbar {
		display: none;
	}

	/* A mouse or trackpad. Without scripts the browser's own scrollbar stays. */
	@media (hover: hover) and (pointer: fine) and (scripting: enabled) {
		:global(html) {
			scrollbar-width: none;
		}

		.brush-scrollbar {
			position: fixed;
			z-index: 30;
			inset: 0 0 0 auto;
			display: block;
			width: 20px;
			height: 100%;
			visibility: hidden;
			touch-action: none;
		}

		.needed {
			visibility: visible;
		}

		/* In a small window it would lie over the navbar, and the page cannot scroll then */
		@media (max-width: 767px) {
			:global(html:has(dialog.under-navbar[open])) .brush-scrollbar {
				visibility: hidden;
			}
		}
	}
</style>
