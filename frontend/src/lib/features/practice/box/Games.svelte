<!-- The last ten games on a branch, and the numbers of all games -->
<script lang="ts">
	import type { PracticeStats } from '#lib/types/backend.ts';
	import LastGames from './LastGames.svelte';

	let { stats }: { stats: PracticeStats } = $props();

	const numbers = $derived([
		{ value: stats.perfect_wins, name: 'perfect' },
		{ value: stats.games_played, name: 'played' },
		{ value: stats.wins_in_a_row, name: 'wins in a row' },
		{ value: stats.right_percent === null ? '–' : `${stats.right_percent}%`, name: 'right' }
	]);
</script>

<div class="games">
	<section>
		<h3>Your last 10 games</h3>
		<LastGames games={stats.last_games} />
	</section>
	<dl>
		{#each numbers as { value, name } (name)}
			<div>
				<dt>{name}</dt>
				<dd>{value}</dd>
			</div>
		{/each}
	</dl>
</div>

<style>
	.games {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: clamp(20px, 4cqi, calc(44 * var(--u)));
		height: 100%;
	}

	h3 {
		font-size: 1em;
		font-weight: 500;
	}

	dl {
		display: grid;
		margin: 0;

		div {
			display: flex;
			flex-direction: row-reverse;
			align-items: center;
			justify-content: flex-end;
			gap: calc(12 * var(--u));

			& + div {
				border-top: 1px solid var(--edge);
			}
		}
	}

	dt {
		color: var(--color-on-lacquer-faded);
		white-space: nowrap;
	}

	dd {
		min-width: calc(64 * var(--u));
		margin: 0;
		color: var(--color-gold);
		font-size: calc(32 * var(--u));
		font-weight: 500;
		line-height: 1.1;
	}

	@media (max-width: 767px) {
		.games {
			grid-template-columns: minmax(0, 1fr);
			gap: 10px;
		}

		dl {
			grid-template-columns: repeat(4, auto);
			justify-content: space-between;

			div {
				flex-direction: column-reverse;
				align-items: start;
				gap: 0;

				& + div {
					border: 0;
				}
			}
		}

		dt {
			font-size: 15px;
		}

		dd {
			min-width: 0;
			font-size: 28px;
		}
	}
</style>
