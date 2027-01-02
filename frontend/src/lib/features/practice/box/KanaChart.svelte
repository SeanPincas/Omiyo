<!-- All letters of one kana alphabet. A mastered letter glows, and one that was right once or twice glows a
	little. -->
<script lang="ts">
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import { glowOf } from './kanaChart.ts';

	interface Props {
		name: string;
		percent: number;
		/** Ten columns of five */
		chart: string[];
		mastered: string[];
		started: string[];
	}

	let { name, percent, chart, mastered, started }: Props = $props();

	const count = $derived(chart.filter((letter) => mastered.includes(letter)).length);
</script>

<section>
	<div class="top">
		<h3>{name}</h3>
		<strong>{percent}%</strong>
	</div>
	<div class="chart" lang="ja" role="img" aria-label="{name}: {count} letters mastered">
		{#each chart as letter, place (place)}
			<span class={glowOf(letter, mastered, started)} title={letter && kanaToRomaji(letter)}>
				{letter}
			</span>
		{/each}
	</div>
</section>

<style>
	section {
		min-width: 0;
	}

	.top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-bottom: calc(6 * var(--u));
		padding-bottom: calc(3 * var(--u));
		border-bottom: 1px solid var(--edge);
	}

	h3 {
		font-size: 1em;
		font-weight: 500;
	}

	strong {
		color: var(--color-gold);
		font-size: calc(22 * var(--u));
		font-weight: 500;
		line-height: 1.2;
	}

	.chart {
		display: grid;
		grid-template-rows: repeat(5, auto);
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		justify-items: center;
		font-family: var(--font-japanese);
		font-size: min(calc(24 * var(--u)), var(--letter-fits, 100px));
		font-weight: 400;
		line-height: 1.32;
	}

	.waiting {
		color: rgb(from var(--color-on-lacquer) r g b / 27%);
	}

	.started {
		color: rgb(from var(--color-gold) r g b / 78%);
	}

	.mastered {
		color: var(--color-glow);
		text-shadow:
			0 0 5px rgb(from var(--color-lamp) r g b / 75%),
			0 0 14px rgb(from var(--color-lamp) r g b / 60%);
	}

	@media (min-width: 1200px) and (max-height: 730px) {
		.chart {
			line-height: 1.24;
		}
	}
</style>
