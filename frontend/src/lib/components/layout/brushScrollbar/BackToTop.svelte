<!--
	At the end of a page the scrollbar's ink winds up into this ball. Hold it to scroll up, or tap
	it to go all the way. It unwinds into the bar as soon as the page leaves the end.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { ToTopIcon } from '#lib/components/ui/appIcons.ts';
	import { findDarkParts, isDark } from './darkParts.ts';
	import { holdToScroll } from './holdToScroll.ts';
	import {
		BALL_RADIUS,
		BALL_SPACE,
		ballMiddle,
		inkPlace,
		straightBar,
		turnBall,
		type RolledBar
	} from './inkBall.ts';
	import { BLACK, RED } from './inkColors.ts';
	import { paintBall } from './paintBall.ts';

	let {
		atEnd,
		bar,
		upperEnd = $bindable()
	}: {
		atEnd: boolean;
		bar: () => RolledBar | null;
		/** Where the ink's upper end is while this draws it, or null when it is a plain bar */
		upperEnd: number | null;
	} = $props();

	const WIDTH = 80;

	let canvas: HTMLCanvasElement;
	let ready = $state(false);

	let ball = straightBar();
	let lastTime = 0;
	let nextFrame = 0;

	function resize() {
		const sharpness = Math.min(devicePixelRatio, 2);
		canvas.width = Math.round(canvas.clientWidth * sharpness);
		canvas.height = Math.round(canvas.clientHeight * sharpness);
	}

	function paint() {
		const context = canvas.getContext('2d');
		const place = bar();
		if (!context || !place) return;
		const parts = findDarkParts();
		const middle = ballMiddle(WIDTH, innerHeight);
		upperEnd = inkPlace(0, ball, place, middle).y;
		const base = isDark(parts, middle.y) ? RED : BLACK;
		paintBall(
			context,
			ball,
			{ bar: place, middle },
			{
				inkAt: (y) => (isDark(parts, y) ? RED : BLACK),
				base,
				accent: base === RED ? BLACK : RED
			}
		);
	}

	function frame(now: number) {
		const still = prefersReducedMotion.current;
		const seconds = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
		lastTime = now;
		ball = still ? { rolled: atEnd ? 1 : 0, turn: 0 } : turnBall(ball, atEnd, seconds);
		ready = ball.rolled > 0.85;

		const rolled = ball.rolled > 0;
		if (rolled) paint();
		else {
			upperEnd = null;
			canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
		}

		const resting = !rolled || (still && ball.rolled === 1);
		if (resting) lastTime = 0;
		nextFrame = resting ? 0 : requestAnimationFrame(frame);
	}

	function wake() {
		if (!nextFrame) nextFrame = requestAnimationFrame(frame);
	}

	$effect(() => {
		if (atEnd) wake();
		else if (prefersReducedMotion.current) wake();
	});

	const goToTop = () =>
		scrollTo({ top: 0, behavior: prefersReducedMotion.current ? 'instant' : 'smooth' });

	function press(event: PointerEvent) {
		if (event.button !== 0) return;
		event.preventDefault();
		holdToScroll(goToTop);
	}

	function useKeyboard(event: MouseEvent) {
		// A mouse press has already been handled
		if (event.detail === 0) goToTop();
	}

	onMount(() => {
		resize();
		return () => cancelAnimationFrame(nextFrame);
	});
</script>

<svelte:window
	onresize={() => {
		resize();
		if (upperEnd !== null) paint();
	}}
/>

<canvas bind:this={canvas} class="ink-ball" aria-hidden="true"></canvas>
<button
	type="button"
	class={['back-to-top', { ready }]}
	style:--space="{BALL_SPACE}px"
	style:--size="{BALL_RADIUS * 2}px"
	aria-label="Back to top"
	title="Back to top"
	onpointerdown={press}
	onclick={useKeyboard}
>
	<Icon icon={ToTopIcon} size={20} />
</button>

<style>
	.ink-ball,
	.back-to-top {
		display: none;
	}

	/* The same computers that get the brush scrollbar */
	@media (hover: hover) and (pointer: fine) and (scripting: enabled) {
		.ink-ball {
			position: fixed;
			z-index: 31;
			inset: 0 0 0 auto;
			display: block;
			width: 80px;
			height: 100%;
			pointer-events: none;
		}

		.back-to-top {
			position: fixed;
			z-index: 32;
			right: var(--space);
			bottom: var(--space);
			display: grid;
			place-content: center;
			width: var(--size);
			height: var(--size);
			padding: 0;
			border: 0;
			border-radius: 50%;
			background: none;
			color: #fff;
			cursor: pointer;
			opacity: 0;
			visibility: hidden;
			transition:
				opacity 150ms,
				visibility 150ms;
			user-select: none;

			&.ready {
				opacity: 1;
				visibility: visible;
				transition-duration: 300ms;
			}

			&:focus-visible {
				outline: 2px solid #fff;
				outline-offset: 3px;
			}

			& :global(svg) {
				transition: transform 150ms ease;
			}

			&:hover :global(svg) {
				transform: translateY(-2px);
			}
		}
	}
</style>
