<!-- The game itself: the meanings are closed on the left, the Japanese cards lie open on the right.
     A meaning always comes first. To begin with a Japanese card would only be guessing. -->
<script lang="ts">
	import valley from '#lib/features/landing/artwork/valley.webp';
	import GameCard from '../play/GameCard.svelte';
	import GameTop from '../play/GameTop.svelte';
	import Said from '../play/Said.svelte';
	import { inLines } from '../play/inLines.ts';
	import MeaningFaces from './MeaningFaces.svelte';
	import type { PairCard, PairsGame } from './pairsGame.svelte.ts';

	let { game, name, onstop }: { game: PairsGame; name: string; onstop: () => void } = $props();

	/** In two rows. The last one is in the middle when it is shorter. */
	const columns = $derived(Math.ceil(game.turns / 2));
	/** Then the cards are narrow */
	const many = $derived(game.turns > 7);
	const inLastRow = $derived(game.turns - columns);
	const columnOf = (place: number) =>
		place === columns ? `${columns - inLastRow + 1} / span 2` : 'span 2';

	/** The closed cards rise a little, when a Japanese card was tapped too early */
	let invites = $state(false);

	function tap(card: PairCard) {
		if (game.turned) void game.tap(card);
		else invites = true;
	}

	/** Cards that are laid down have an animation too, so only the rise counts. */
	function riseEnds({ animationName }: AnimationEvent) {
		if (animationName.endsWith('rise')) invites = false;
	}

	const said = $derived.by(() => {
		const last = game.busy ? game.played.at(-1) : undefined;
		if (!last) {
			if (game.turned) return `${game.turned.word.meaning}. Which Japanese card is it?`;
			return invites ? 'Turn over a meaning first.' : '';
		}
		if (!last.right) return 'These two are not a pair.';
		return `Right. ${last.word.written} means ${last.word.meaning}.`;
	});
</script>

<div class="game" style:--columns={columns}>
	<img src={valley} alt="" />
	<GameTop {game} {name} {onstop} />

	<div class={['sides', { many }]}>
		<div class={['side', { invites }]} role="group" aria-label="Meanings" onanimationend={riseEnds}>
			{#each game.meanings as card, place (card)}
				{@const open = card === game.turned || game.cues.get(card) === 'gone'}
				<div class="place" style:--column={columnOf(place)}>
					<GameCard
						cue={game.cues.get(card)}
						{place}
						label={open ? card.word.meaning : `Closed card ${place + 1}`}
						chosen={card === game.turned}
						still={!!game.turned}
						onclick={() => game.turnOver(card)}
					>
						<MeaningFaces meaning={card.word.meaning} {open} />
					</GameCard>
				</div>
			{/each}
		</div>
		<div class={['side', { waits: !game.turned }]} role="group" aria-label="Japanese">
			{#each game.japanese as card, place (card)}
				{@const lines = inLines(card.word.written, many ? 3 : 4)}
				<div class="place" style:--column={columnOf(place)}>
					<GameCard
						cue={game.cues.get(card)}
						{place}
						label={card.word.written}
						still={!game.turned}
						onclick={() => tap(card)}
					>
						<span
							class="word"
							lang="ja"
							style:--letters={Math.max(...lines.map((line) => line.length))}
							style:--lines={lines.length}
						>
							{#each lines as line, at (at)}<span>{line}</span>{/each}
						</span>
					</GameCard>
				</div>
			{/each}
		</div>
	</div>
	<Said text={said} />
</div>

<style>
	.game {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-rows: calc(80 * var(--u)) minmax(0, 1fr);
		height: 100%;
		padding: 0 calc(48 * var(--u)) calc(22 * var(--u));
	}

	img {
		position: absolute;
		z-index: -1;
		inset: auto 0 0;
		width: 100%;
		height: calc(230 * var(--u));
		object-fit: fill;
		opacity: 0.27;
		mask-image: linear-gradient(transparent, #000 45%);
	}

	.sides {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: calc(69 * var(--u));
		min-height: 0;
		padding-top: calc(12 * var(--u));

		/* The thin line between both languages */
		&::before {
			content: '';
			position: absolute;
			inset: calc(10 * var(--u)) auto 0 50%;
			width: 1.5px;
			background-color: var(--color-tile-line);
		}
	}

	.side {
		--largest: calc(82 * var(--u));
		--largest-meaning: calc(28 * var(--u));
		--up: translateY(calc(-14 * var(--u))) scale(1.16);

		/* The look of the cards, for GameCard */
		--corner: calc(12 * var(--u));
		--cue-line: 4px solid var(--color-sun-red);
		--empty-line: rgb(120 105 70 / 28%);
		--card-shadow: 0 calc(5 * var(--u)) calc(12 * var(--u)) rgb(42 28 11 / 18%);

		display: grid;
		grid-template-columns: repeat(calc(var(--columns) * 2), minmax(0, 1fr));
		grid-auto-rows: minmax(0, 1fr);
		gap: calc(18 * var(--u)) calc(14 * var(--u));
		min-height: 0;
	}

	.place {
		container-type: size;
		display: grid;
		grid-column: var(--column);
		min-width: 0;
		min-height: 0;
	}

	/* As large as the word and the card allow */
	.word {
		display: grid;
		justify-items: center;
		font-size: min(calc(84cqw / var(--letters)), calc(76cqh / var(--lines)), var(--largest));
		font-weight: 300;
		line-height: 1.1;
		white-space: nowrap;
		/* The font stands a little high */
		translate: 0 0.08em;
		transition: opacity 500ms ease;
	}

	/* Not their turn yet: first a meaning */
	.waits .word {
		opacity: 0.4;
	}

	.invites .place {
		animation: rise 700ms ease-in-out;
	}

	@keyframes rise {
		40% {
			translate: 0 calc(-8 * var(--u));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.invites .place {
			animation: none;
		}
	}

	/* Still beside each other, but each side is one column of wide cards, or two when there are many */
	@media (max-width: 1023px) {
		.game {
			display: flex;
			flex-direction: column;
			gap: 8px;
			padding: 8px 0 14px;
		}

		.sides {
			flex: 1;
			gap: 20px;
			padding: 0 16px;

			&::before {
				inset-block: 0;
			}
		}

		.side {
			--largest: 52px;
			--largest-meaning: 26px;
			--up: translateY(-6px) scale(1.07);
			--cue-line: 3px solid var(--color-sun-red);

			grid-template-columns: minmax(0, 1fr);
			gap: 9px 8px;
		}

		.many .side {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.place {
			grid-column: auto;
		}

		img {
			height: 150px;
		}
	}
</style>
