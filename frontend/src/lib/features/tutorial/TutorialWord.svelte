<!-- One word of the tutorial on practice paper, with its place among the three in the corner. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import type { TutorialWord } from './tutorialWords.ts';

	let { word, place, of }: { word: TutorialWord; place: number; of: number } = $props();
</script>

<div class="paper">
	<span class="place" aria-label="Word {place + 1} of {of}">{place + 1}/{of}</span>
	<div class="characters" lang="ja" style:--letters={word.written.length}>
		{#each word.written as character, index (index)}
			<span><Japanese text={character} partOf={word.written} /></span>
		{/each}
	</div>
	<p class="reading">
		<Reading of={word.kana} dash soundOnly={!hasKanji(word.written)} />
	</p>
	<p class="meaning">{word.meaning}</p>
</div>

<style>
	.paper {
		--square: var(--tutorial-square, 112px);

		position: relative;
		display: grid;
		justify-items: center;
		text-align: center;
		line-height: 1.4;
	}

	.place {
		position: absolute;
		top: 0;
		right: 0;
		color: var(--color-faded-ink);
		font-variant-numeric: tabular-nums;
	}

	.characters {
		display: flex;
		margin-bottom: var(--space-2);

		/* A faint cross helps to place the character, as in Japanese schools */
		span {
			display: grid;
			place-items: center;
			width: var(--square);
			height: var(--square);
			margin-left: -1px;
			border: 1px solid var(--color-practice-edge);
			background:
				linear-gradient(var(--color-practice-line) 0 0) 50% 50% / 1px 100% no-repeat,
				linear-gradient(var(--color-practice-line) 0 0) 50% 50% / 100% 1px no-repeat,
				var(--color-practice-paper);
			font-size: calc(var(--square) * 0.72);
			font-weight: 300;
			line-height: 1;
		}
	}

	.reading {
		font-size: 1.15em;
	}
</style>
