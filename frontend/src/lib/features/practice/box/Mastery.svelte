<!-- The kana charts beside each other, or one of them, and how many kanji are mastered: a number that only
	grows. -->
<script lang="ts">
	import type { PracticeStats } from '#lib/types/backend.ts';
	import { hiraganaChart, katakanaChart } from './kanaChart.ts';
	import KanaChart from './KanaChart.svelte';

	interface Props {
		stats: PracticeStats;
		show?: 'both' | 'hiragana' | 'katakana';
	}

	let { stats, show = 'both' }: Props = $props();

	const letters = $derived({ mastered: stats.letters_mastered, started: stats.letters_started });
</script>

<div class={['mastery', show]}>
	{#if show !== 'katakana'}
		<KanaChart
			name="Hiragana"
			percent={stats.hiragana_percent}
			chart={hiraganaChart}
			{...letters}
		/>
	{/if}
	{#if show !== 'hiragana'}
		<KanaChart
			name="Katakana"
			percent={stats.katakana_percent}
			chart={katakanaChart}
			{...letters}
		/>
	{/if}
	<p class={{ none: !stats.kanji }}>
		<span class="sign" lang="ja" aria-hidden="true">漢</span>
		<strong>{stats.kanji}</strong>
		<span>kanji</span>
	</p>
</div>

<style>
	.mastery {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) calc(78 * var(--u));
		gap: clamp(20px, 4cqi, calc(34 * var(--u)));
	}

	p {
		display: grid;
		align-content: center;
		justify-items: center;
		color: var(--color-on-lacquer-faded);
		line-height: 1.15;
	}

	.sign {
		color: var(--color-glow);
		font-family: var(--font-japanese);
		font-size: calc(60 * var(--u));
		line-height: 1.1;
		text-shadow: 0 0 16px rgb(from var(--color-lamp) r g b / 55%);
	}

	.none .sign {
		color: rgb(from var(--color-on-lacquer) r g b / 27%);
		text-shadow: none;
	}

	strong {
		color: var(--color-on-lacquer);
		font-size: calc(34 * var(--u));
		font-weight: 500;
	}

	/* Not wide enough for two charts. The page may still say "both" for a moment. */
	@media (max-width: 767px) {
		.mastery {
			grid-template-columns: minmax(0, 1fr);
			gap: 8px;
		}

		.both :global(section + section) {
			display: none;
		}

		p {
			display: flex;
			align-items: baseline;
			justify-content: center;
			gap: 9px;
		}

		.sign {
			font-size: 28px;
		}

		strong {
			font-size: 25px;
		}
	}
</style>
