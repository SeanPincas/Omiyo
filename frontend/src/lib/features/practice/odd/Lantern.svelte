<!-- One lantern on its string. It comes down and is lit. Right: it shines. Wrong: it sways and its light goes out. -->
<script lang="ts">
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import Check from '../play/Check.svelte';
	import type { GameWord } from '../play/dealWords.ts';
	import { inLines } from '../play/inLines.ts';
	import type { Cue } from '../play/turnGame.svelte.ts';
	import dark from './artwork/lantern-dark.webp';
	import lit from './artwork/lantern-lit.webp';

	interface Props {
		word: GameWord;
		cue?: Cue;
		/** From the left, so they come down one after the other */
		place: number;
		/** A tap does nothing at this moment */
		still: boolean;
		onclick: () => void;
	}

	let { word, cue, place, still, onclick }: Props = $props();

	const lines = $derived(inLines(word.written, 4));
</script>

<button
	type="button"
	class={[cue, { still }]}
	aria-label="{word.written} {word.sound}"
	style:--place={place}
	{onclick}
>
	<i class="string"></i>
	<i class="glow"></i>
	<i class="glow strong"></i>
	<img src={dark} alt="" />
	<img class="lit" src={lit} alt="" />
	<span
		class="text"
		style:--letters={Math.max(...lines.map((line) => line.length))}
		style:--lines={lines.length}
	>
		<b lang="ja">
			{#each lines as line, at (at)}<span>{line}</span>{/each}
		</b>
		<small>
			{#if hasKanji(word.written)}<span lang="ja">{word.kana}</span>{/if}
			{word.sound}
		</small>
	</span>
	{#if cue === 'up' || cue === 'back'}<Check />{/if}
</button>

<style>
	button {
		--come: calc(350ms + var(--place) * 130ms);

		container-type: size;
		position: relative;
		isolation: isolate;
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		border-radius: 12px;
		outline: 4px solid transparent;
		outline-offset: 5px;
		background: none;
		color: var(--color-ink);
		font: inherit;
		cursor: pointer;
		transition:
			transform 700ms cubic-bezier(0.22, 1, 0.36, 1),
			outline-color 300ms ease;
		animation: lowered 1100ms var(--come) cubic-bezier(0.22, 1, 0.36, 1) backwards;

		&:focus-visible {
			outline-color: var(--color-ink);
		}
	}

	.still {
		cursor: default;
	}

	img,
	.glow,
	.string {
		position: absolute;
		pointer-events: none;
	}

	img {
		z-index: -1;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.lit {
		transition:
			opacity 700ms ease,
			filter 600ms ease;
		animation: light 900ms calc(var(--come) + 500ms) ease-out backwards;
	}

	.string {
		bottom: 97%;
		left: calc(50% - 1.5px);
		width: 3px;
		height: var(--string);
		background-color: #3a3631;
		transition: opacity 300ms ease;
	}

	/* The warm light around it, which breathes slowly */
	.glow {
		z-index: -2;
		inset: -9% -15%;
		background: radial-gradient(
			closest-side,
			rgb(255 199 104 / 75%) 30%,
			rgb(255 212 138 / 34%) 60%,
			transparent
		);
		transition: opacity 700ms ease;
		animation:
			light 900ms calc(var(--come) + 500ms) ease-out backwards,
			breathe 3600ms calc(var(--come) + 1400ms) ease-in-out infinite alternate;
	}

	.strong {
		inset: -26% -48%;
		background: radial-gradient(
			closest-side,
			rgb(255 178 58) 34%,
			rgb(255 196 92 / 70%) 58%,
			rgb(255 212 138 / 26%) 80%,
			transparent
		);
		opacity: 0;
		animation: none;
	}

	/* As large as the word and the paper allow */
	.text {
		display: grid;
		justify-items: center;
		text-align: center;
	}

	b {
		font-size: min(calc(56cqw / var(--letters)), calc(38cqh / var(--lines)), 50cqw, 31cqh);
		font-weight: 300;
		line-height: 1.12;
		white-space: nowrap;

		span {
			display: block;
		}
	}

	small {
		max-width: 64cqw;
		margin-top: 1cqh;
		font-size: clamp(15px, 9.4cqw, calc(21 * max(1px, var(--u))));
		line-height: 1.25;

		span {
			color: var(--color-kana);
		}
	}

	/* The smallest phones: room for three lines on the paper */
	@container (max-height: 160px) {
		b {
			font-size: min(calc(56cqw / var(--letters)), calc(36cqh / var(--lines)), 25cqh);
		}

		small {
			line-height: 1.12;
		}
	}

	@media (hover: hover) and (pointer: fine) {
		button:not(.still, .up, .back, .wrong, .shown):hover .lit {
			filter: brightness(1.1) saturate(1.1);
		}
	}

	/* Right: it comes closer and shines */
	.up {
		z-index: 3;
		transform: translateY(calc(-4 * var(--u))) scale(1.09);

		.string {
			opacity: 0;
		}
	}

	.up,
	.back,
	.wrong {
		outline-color: var(--color-sun-red);
	}

	.up,
	.back,
	.shown {
		.lit {
			filter: brightness(1.22) saturate(1.25);
		}
	}

	.up .strong {
		opacity: 1;
		animation: shine 1100ms 700ms ease-in-out infinite alternate;
	}

	/* Wrong: it sways on its string, straight, and the light goes out */
	.wrong {
		animation: sway 1300ms ease-in-out;

		.lit,
		.glow {
			opacity: 0;
			animation: none;
		}
	}

	/* The odd one, after a mistake */
	.shown {
		z-index: 2;
		outline: 4px dashed var(--color-sun-red);
		animation: beat 1400ms 600ms ease-in-out 2;

		.strong {
			opacity: 0.6;
		}
	}

	@keyframes lowered {
		from {
			opacity: 0;
			translate: 0 calc(-46 * var(--u));
		}
	}

	@keyframes light {
		from {
			opacity: 0;
		}
	}

	@keyframes breathe {
		to {
			opacity: 0.72;
		}
	}

	@keyframes shine {
		to {
			opacity: 0.75;
			scale: 0.95;
		}
	}

	@keyframes sway {
		15% {
			translate: -9% -1%;
		}

		38% {
			translate: 7.5% -0.8%;
		}

		60% {
			translate: -4.5% -0.3%;
		}

		80% {
			translate: 2.5% 0;
		}
	}

	@keyframes beat {
		50% {
			scale: 1.05;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		button,
		.lit,
		.glow,
		.up .strong {
			animation: none;
		}

		.up {
			transform: none;
		}
	}
</style>
