<!-- Above every game: its name, the turns, the lives, and Stop -->
<script lang="ts">
	import Suns from './Suns.svelte';
	import TurnDots from './TurnDots.svelte';
	import type { TurnGame } from './turnGame.svelte.ts';

	let { game, name, onstop }: { game: TurnGame; name: string; onstop: () => void } = $props();
</script>

<div class="top">
	<h2>{name}</h2>
	<TurnDots answers={game.answers} turns={game.turns} over={game.over} />
	<div class="suns"><Suns lives={game.lives} /></div>
	<button type="button" class={{ over: game.over }} disabled={game.over} onclick={onstop}>
		Stop
	</button>
</div>

<style>
	.top {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: 1fr auto 1fr auto;
		align-items: center;
	}

	h2 {
		font-size: calc(33 * var(--u));
		font-weight: 500;
		line-height: 1.1;
	}

	.suns {
		display: grid;
		justify-self: end;
	}

	button {
		min-height: 44px;
		margin-right: calc(-12 * var(--u));
		padding: 0 calc(12 * var(--u)) 0 calc(26 * var(--u));
		border: 0;
		background: none;
		color: var(--color-sun-red);
		font: inherit;
		font-size: max(15px, calc(17 * var(--u)));
		font-weight: 600;
		cursor: pointer;
		transition: opacity 600ms ease;

		/* The X takes its place */
		&.over {
			opacity: 0;
		}

		&:hover {
			color: var(--color-sun-red-dark);
			text-decoration: underline;
			text-underline-offset: 4px;
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
		}
	}

	/* Two lines on phones and tablets: the name and Stop, then the turns and the lives */
	@media (max-width: 1023px) {
		.top {
			grid-template-columns: 1fr auto;
			padding: 0 16px;
			row-gap: 2px;
		}

		h2 {
			grid-column: 1;
			grid-row: 1;
			font-size: 28px;
		}

		button {
			grid-column: 2;
			grid-row: 1;
			justify-self: end;
			min-height: 40px;
			margin-right: -12px;
			padding: 0 12px;
			font-size: 17px;
		}
	}
</style>
