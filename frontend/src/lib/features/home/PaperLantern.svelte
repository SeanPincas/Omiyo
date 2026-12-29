<!--
	A square paper lantern (andon) seen from the front, with something written on its paper. It is as
	wide as the element around it. The picture is painted twice, dark and lit, and `lit` fades
	between them.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import FadingInk from '#lib/components/ui/FadingInk.svelte';
	import dark from './artwork/lantern-dark.webp';
	import light from './artwork/lantern-lit.webp';

	interface Props {
		lit: boolean;
		/** What the children show */
		written: unknown;
		children: Snippet;
	}

	let { lit, written, children }: Props = $props();
</script>

<div class={['lantern', { lit }]}>
	<div class="glow"></div>
	<img src={dark} alt="" width="750" height="925" loading="lazy" />
	<img class="light" src={light} alt="" width="750" height="925" loading="lazy" />
	<div class="paper"><FadingInk {written}>{@render children()}</FadingInk></div>
</div>

<style>
	.lantern {
		--on: 0;

		position: relative;
		isolation: isolate;
		container-type: inline-size;
		aspect-ratio: 750 / 925;

		&.lit {
			--on: 1;
		}
	}

	img,
	.glow {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.light,
	.glow {
		opacity: var(--on);
		transition: opacity 1.4s ease-in-out;
	}

	/* The light in the air around it. A candle is never still. */
	.glow {
		z-index: -1;
		pointer-events: none;
		inset: -16% -30%;
		width: auto;
		height: auto;
		background: radial-gradient(
			closest-side,
			rgb(255 199 104 / 72%) 30%,
			rgb(255 212 138 / 34%) 60%,
			rgb(255 226 173 / 0%)
		);
		animation: flicker 5s ease-in-out infinite;
	}

	@keyframes flicker {
		0%,
		100% {
			transform: scale(1);
		}
		22% {
			transform: scale(1.03);
		}
		38% {
			transform: scale(0.99);
		}
		64% {
			transform: scale(1.045);
		}
		80% {
			transform: scale(1.01);
		}
	}

	/* Between the two bars of the frame */
	.paper {
		position: absolute;
		inset: 27% 19% 26%;
		color: var(--color-ink);
	}

	@media (prefers-reduced-motion: reduce) {
		.glow {
			animation: none;
		}

		.light,
		.glow {
			transition: none;
		}
	}
</style>
