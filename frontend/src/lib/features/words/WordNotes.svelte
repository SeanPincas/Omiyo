<!-- What the user wrote to remember a word by: the example with its sound and English, and the note.
	Parts that were left empty are left out. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import type { Word } from '#lib/types/backend.ts';
	import { exampleSound } from './exampleSound.ts';
	import { kanaOf, writingOf } from './wordText.ts';

	let { word }: { word: Word } = $props();

	const sound = $derived(
		exampleSound(word.example_sentence ?? '', [{ written: writingOf(word), kana: kanaOf(word) }])
	);
</script>

{#if word.example_sentence || word.example_meaning}
	<div class="example">
		{#if word.example_sentence}
			<p class="japanese" lang="ja"><Japanese text={word.example_sentence} /></p>
		{/if}
		{#if sound}
			<p class="sound"><span class="kana" lang="ja">{sound.kana}</span> — {sound.romaji}</p>
		{/if}
		{#if word.example_meaning}<p>{word.example_meaning}</p>{/if}
	</div>
{/if}
{#if word.notes}<p class="note">{word.notes}</p>{/if}

<style>
	.example {
		padding-top: var(--space-4);
		border-top: 1px solid var(--color-tile-line);
	}

	.note {
		padding-left: var(--space-4);
		border-left: 2px solid var(--color-sun-red);
		white-space: pre-line;
	}
</style>
