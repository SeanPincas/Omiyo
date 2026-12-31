<!-- A word at the top of a small window: large, with its meaning and sound beside it. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import type { ToLearnWord, Word } from '#lib/types/backend.ts';
	import { kanaOf, writingOf } from './wordText.ts';

	let { word }: { word: Word | ToLearnWord } = $props();
</script>

<div class={['title', !word.kanji && 'no-kanji']} style:--letters={writingOf(word).length}>
	<span class="writing"><Japanese text={writingOf(word)} /></span>
	<div>
		<p class="meaning">{word.meaning}</p>
		<p class="reading"><Reading of={kanaOf(word)} soundOnly={!word.kanji} dash /></p>
	</div>
</div>

<style>
	.title {
		container-type: inline-size;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-5);
		overflow-wrap: anywhere;

		> div {
			flex: 1 1 150px;
			min-width: 0;
		}
	}

	.writing {
		font-size: clamp(26px, 94cqi / var(--letters), 68px);
		font-weight: 300;
		line-height: 1.15;
	}

	.meaning {
		font-size: 24px;
		line-height: 1.25;
	}

	.reading > :global(.reading) {
		justify-content: flex-start;
	}
</style>
