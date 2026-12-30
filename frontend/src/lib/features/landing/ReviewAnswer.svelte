<!-- One answer at a time: how the word sounds, then what it means. It keeps its room while it is empty,
	so nothing on the page moves. -->
<script lang="ts">
	import FadingInk from '#lib/components/ui/FadingInk.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { splitSounds } from '#lib/japanese/kana.ts';

	import { FADE, type Answer } from './answerShow.svelte.ts';

	interface Props {
		word: { written: string; kana: string; meaning: string };
		shown?: Answer;
	}

	let { word, shown }: Props = $props();

	const sound = $derived(
		splitSounds(word.kana)
			.map(({ romaji }) => romaji)
			.join(' - ')
	);
</script>

<div class="room" role="status">
	<FadingInk written={shown} fade={FADE} wait={0}>
		{#if shown === 'sound'}
			<p>Answer: <span class="kana" lang="ja">{word.kana}</span> means <b>{sound}</b></p>
		{:else if shown === 'meaning'}
			<p>Answer: <Japanese text={word.written} /> means <b>{word.meaning}</b></p>
		{/if}
	</FadingInk>
</div>

<style>
	.room {
		height: 1.6em; /* Exact, because Japanese letters are higher and would move the sun */
		font-size: clamp(18px, 2.9svh, 23px);
		line-height: 1.6;
		white-space: nowrap;
	}

	/* A plain patch with soft edges, so the waves do not run through the words */
	p {
		border-radius: 20px;
		background-color: var(--color-old-white);
		box-shadow: 0 0 14px 12px var(--color-old-white);
	}

	b {
		font-weight: 600;
	}
</style>
