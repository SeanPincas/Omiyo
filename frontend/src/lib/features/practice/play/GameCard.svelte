<!-- One card in any game, on the empty place it leaves behind. Its cue: it floats up when it is right, and
     shakes when it is wrong. The board gives it its look: --edge, --corner, --card-shadow, --empty-line, --up. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import paper from '#lib/components/ui/artwork/scroll-paper.webp';
	import Check from './Check.svelte';
	import type { Cue } from './turnGame.svelte.ts';

	interface Props {
		cue?: Cue;
		/** Its place, so the cards are laid down one after the other */
		place: number;
		/** What a screen reader says, when it is not what the card shows */
		label?: string;
		/** It is part of the question now */
		chosen?: boolean;
		/** A tap does nothing at this moment */
		still?: boolean;
		onclick: () => void;
		children: Snippet;
	}

	let { cue, place, label, chosen, still, onclick, children }: Props = $props();
</script>

<div class="slot">
	<button
		type="button"
		class={['card', cue, { chosen, still }]}
		disabled={cue === 'gone'}
		aria-label={label}
		style:--place={place}
		style:--paper="url({paper})"
		{onclick}
	>
		{@render children()}
		{#if cue === 'up' || cue === 'back' || cue === 'gone'}<Check />{/if}
	</button>
</div>

<style>
	.slot {
		display: grid;
		min-width: 0;
		min-height: 0;
		border: 1.5px dashed var(--empty-line);
		border-radius: var(--corner);
	}

	.card {
		position: relative;
		display: grid;
		place-items: center;
		margin: -1.5px;
		padding: 0;
		border: var(--edge, 0 solid transparent);
		border-radius: var(--corner);
		background: var(--paper) 0 0 / 360px;
		box-shadow: var(--card-shadow);
		color: inherit;
		font: inherit;
		cursor: pointer;
		transition:
			transform 600ms cubic-bezier(0.22, 1, 0.36, 1),
			box-shadow 600ms ease,
			opacity 900ms ease,
			border-color 200ms ease;
		perspective: 1200px;
		animation: laid-down 700ms calc(var(--place) * 70ms) cubic-bezier(0.22, 1, 0.36, 1) backwards;

		&:focus-visible {
			outline: 3px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	@media (hover: hover) and (pointer: fine) {
		.card:not(.up, .back, .gone, .wrong, .shown, .chosen, .still):hover {
			border-color: var(--edge-hover, transparent);
			transform: translateY(calc(-4 * var(--u)));
		}
	}

	.still {
		cursor: default;
	}

	.up,
	.back,
	.gone,
	.wrong,
	.chosen {
		border-color: var(--color-sun-red);
		outline: var(--cue-line, none);
	}

	.up {
		z-index: 20;
		transform: var(--up);
		box-shadow:
			0 0 0 1px var(--cue-rim, transparent),
			0 calc(34 * var(--u)) calc(44 * var(--u)) rgb(30 24 12 / 38%);
	}

	.gone {
		opacity: 0;
		cursor: default;
	}

	.wrong {
		animation: shake 720ms ease;
	}

	/* The right one, after a mistake */
	.shown {
		z-index: 2;
		outline: 4px dashed var(--color-sun-red);
		outline-offset: 4px;
		animation: breathe 1400ms 500ms ease-in-out 2;
	}

	@keyframes laid-down {
		from {
			opacity: 0;
			transform: translateY(calc(-18 * var(--u)));
		}
	}

	@keyframes shake {
		12%,
		48% {
			translate: calc(-11 * var(--u)) 0;
		}

		30%,
		66% {
			translate: calc(11 * var(--u)) 0;
		}

		80% {
			translate: calc(-6 * var(--u)) 0;
		}

		92% {
			translate: calc(3 * var(--u)) 0;
		}
	}

	@keyframes breathe {
		50% {
			scale: 1.05;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			animation: none;
			transition: opacity 400ms ease;
		}

		.up {
			transform: none;
		}
	}
</style>
