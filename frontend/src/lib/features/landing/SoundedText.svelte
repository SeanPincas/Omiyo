<!-- Japanese with each sound right under its characters, and the kana of a kanji above it. --size is the size of the Japanese,
	and --place: flex-start puts it at the left. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { dashShift, plainText, soundColumns, type Part } from './soundedText.ts';

	let { words }: { words: Part[][] } = $props();

	const hasReadings = $derived(
		words.some((word) => soundColumns(word).some((part) => part.reading))
	);
	const columnsOf = (word: Part[]) =>
		soundColumns(word).map((column, place, all) => ({
			...column,
			dash: place ? dashShift(all[place - 1], column) : 0
		}));
</script>

<!-- Screen readers get the plain sentence, not a sound after every character -->
<div class="sounded" lang="ja" role="img" aria-label={plainText(words)}>
	{#each words as word, place (place)}
		<span class="word">
			{#each columnsOf(word) as { text, reading, sound, dash }, part (part)}
				<span class={['column', { silent: !sound }]} style:--dash="{dash}em">
					{#if hasReadings}<span class="kana">{reading}</span>{/if}
					<span><Japanese {text} /></span>
					<span class="sound" lang="ja-Latn">{sound}</span>
				</span>
			{/each}
		</span>
	{/each}
</div>

<style>
	.sounded {
		display: flex;
		flex-wrap: wrap;
		justify-content: var(--place, center);
		row-gap: var(--space-1);
		font-size: var(--size);
		line-height: 1.3;
	}

	.word {
		display: flex;
	}

	.column {
		display: grid;
		justify-items: center;
		align-content: start;
	}

	/* Every column keeps this line, so the characters stay on one line */
	.kana {
		min-height: 1.2em;
		font-size: max(13px, calc(var(--size) * 0.42));
		line-height: 1.2;
		white-space: nowrap;
	}

	.sound {
		position: relative;
		width: 100%;
		padding: 0 0.42em;
		font-family: var(--font-english);
		font-size: max(15px, calc(var(--size) * 0.54));
		text-align: center;
		white-space: nowrap;
	}

	/* At the left, the first sound starts exactly at the edge */
	.word:first-child .column:first-child .sound {
		padding-left: 0;
	}

	/* The dash between two sounds of one word: i - nu */
	.column + .column:not(.silent) .sound::before {
		content: '-';
		position: absolute;
		left: var(--dash);
		transform: translateX(-50%);
	}

	/* A full stop fills only the left half of its square */
	.silent {
		width: 0.5em;
		justify-items: start;
	}
</style>
