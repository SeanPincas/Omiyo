<!-- The example and the note of a word, short enough for a row of the table. The whole text is in the
	window of the word. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import type { Word } from '#lib/types/backend.ts';

	let { word }: { word: Word } = $props();
</script>

{#if word.example_sentence}
	<p class="example" lang="ja"><Japanese text={word.example_sentence} /></p>
{/if}
{#if word.example_meaning}<p class="english">{word.example_meaning}</p>{/if}
{#if word.notes}<p class="note">{word.notes}</p>{/if}

<style>
	p {
		display: -webkit-box;
		overflow: hidden;
		line-height: 1.4;
		overflow-wrap: anywhere;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	.example {
		font-size: calc(18 * var(--u));
	}

	.english {
		color: var(--color-faded-ink);
	}

	/* The red line tells the note from the example, as in the window of the word */
	.note {
		padding-left: 9px;
		border-left: 2px solid var(--color-sun-red);

		&:not(:first-child) {
			margin-top: 5px;
		}
	}
</style>
