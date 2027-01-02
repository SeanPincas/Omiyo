<!-- The game itself: the word to find, and the cards on the green mat -->
<script lang="ts">
	import paper from '#lib/components/ui/artwork/scroll-paper.webp';
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import GameTop from '../play/GameTop.svelte';
	import Said from '../play/Said.svelte';
	import GameCard from '../play/GameCard.svelte';
	import type { KarutaGame } from './karutaGame.svelte.ts';

	let { game, name, onstop }: { game: KarutaGame; name: string; onstop: () => void } = $props();

	/** What a screen reader says about the last turn */
	const said = $derived.by(() => {
		const last = game.busy ? game.played.at(-1) : undefined;
		if (!last) return '';
		const { word, right } = last;
		return `${right ? 'Right' : 'Not this one'}. ${word.written} means ${word.meaning}.`;
	});
</script>

<div class="game">
	<GameTop {game} {name} {onstop} />

	<div class="ask">
		<h3>Find this card</h3>
		<div class="clue" style:--paper="url({paper})" aria-live="polite">
			{#key game.turn}
				<p>
					<b>{game.word.meaning}</b>
					{#if hasKanji(game.word.written)}<span lang="ja">{game.word.kana}</span>{/if}
					<small>{game.word.sound}</small>
				</p>
			{/key}
		</div>
	</div>

	<div class="mat" style:--count={game.cards.length}>
		{#each game.cards as card, place (card)}
			<GameCard cue={game.cues.get(card)} {place} onclick={() => void game.tap(card)}>
				<span class="word" lang="ja" style:--letters={card.written.length}>{card.written}</span>
			</GameCard>
		{/each}
	</div>
	<Said text={said} />
</div>

<style>
	.game {
		position: relative;
		display: grid;
		grid-template-columns: calc(270 * var(--u)) minmax(0, 1fr);
		grid-template-rows: calc(80 * var(--u)) minmax(0, 1fr);
		column-gap: calc(40 * var(--u));
		height: 100%;
		padding: 0 calc(48 * var(--u)) calc(18 * var(--u));
	}

	h3 {
		font-size: calc(20 * var(--u));
		font-weight: 600;
		line-height: 1.35;
	}

	.clue {
		display: grid;
		place-items: center;
		height: calc(300 * var(--u));
		margin-top: calc(16 * var(--u));
		padding: calc(10 * var(--u));
		border: calc(7 * var(--u)) solid var(--color-ink);
		border-radius: calc(7 * var(--u));
		background: var(--paper) 0 0 / 360px;
		box-shadow: 0 calc(7 * var(--u)) calc(14 * var(--u)) rgb(40 40 10 / 32%);
		text-align: center;
	}

	/* A new word comes up slowly, like out of water */
	.clue p {
		display: grid;
		justify-items: center;
		animation: surface 900ms ease-out;
	}

	b {
		font-size: calc(42 * var(--u));
		font-weight: 500;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}

	.clue span {
		margin-top: calc(10 * var(--u));
		color: var(--color-kana);
		font-size: calc(38 * var(--u));
		font-weight: 300;
		line-height: 1.25;
	}

	small {
		font-size: calc(26 * var(--u));
	}

	.mat {
		--columns: calc(var(--count) / 2);
		--card: calc((850 * var(--u)) / var(--columns) - 50 * var(--u));
		--largest: calc(92 * var(--u));
		--up: translateY(calc(-14 * var(--u))) scale(1.16);

		/* The look of the cards, for GameCard */
		--corner: calc(7 * var(--u));
		--edge: calc(7 * var(--u)) solid var(--color-karuta);
		--edge-hover: var(--color-karuta-light);
		--cue-rim: var(--color-sun-red-dark);
		--empty-line: rgb(70 80 40 / 35%);
		--card-shadow:
			0 0 0 1px var(--color-karuta-dark),
			0 calc(7 * var(--u)) calc(14 * var(--u)) rgb(40 40 10 / 32%);

		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		grid-auto-rows: calc(192 * var(--u));
		align-content: center;
		gap: calc(18 * var(--u)) calc(22 * var(--u));
		padding: calc(16 * var(--u)) calc(26 * var(--u));
		border-block: calc(16 * var(--u)) solid var(--color-karuta-rim);
		background:
			repeating-linear-gradient(90deg, rgb(80 90 40 / 11%) 0 1.5px, transparent 1.5px 5px),
			linear-gradient(#d9d6ae, #cbc896);
		box-shadow: 0 calc(12 * var(--u)) calc(26 * var(--u)) rgb(42 40 11 / 22%);
	}

	/* As large as the word allows: --card is how wide a card is inside */
	.word {
		font-size: min(calc(var(--card) / var(--letters)), var(--largest));
		font-weight: 300;
		line-height: 1.1;
		white-space: nowrap;
	}

	@keyframes surface {
		from {
			opacity: 0;
			filter: blur(5px);
			transform: translateY(6px);
		}
	}

	/* Under each other: the word above, the mat below with two cards in a row */
	@media (max-width: 1023px) {
		.game {
			display: flex;
			flex-direction: column;
			gap: 8px;
			padding: 8px 0 0;
		}

		.ask {
			padding: 0 16px;
		}

		h3 {
			font-size: 17px;
		}

		.clue {
			height: clamp(58px, 11.5svh, 104px);
			margin-top: 4px;
			padding: 4px 12px;
			border-width: 6px;
		}

		.clue p {
			display: flex;
			flex-wrap: wrap;
			align-items: baseline;
			justify-content: center;
			gap: 0 12px;
		}

		b {
			font-size: clamp(22px, 4.4svh, 34px);
		}

		.clue span {
			margin: 0;
			font-size: clamp(21px, 4svh, 30px);
		}

		small {
			font-size: clamp(17px, 3svh, 22px);
		}

		.mat {
			container-type: size;

			--rows: calc(var(--count) / 2);
			--card: calc(50cqw - 50px);
			--largest: min(60px, calc((100cqh / var(--rows) - 26px) * 0.8));
			--up: translateY(-6px) scale(1.08);

			flex: 1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-rows: minmax(0, 1fr);
			align-content: stretch;
			gap: clamp(7px, 1.5svh, 14px) 12px;
			min-height: 0;
			padding: 10px 14px;
			border-block-width: 10px;
			box-shadow: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.clue p {
			animation-name: none;
		}
	}
</style>
