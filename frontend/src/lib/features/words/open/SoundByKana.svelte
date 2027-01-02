<!-- Each kana with its English sound under it. A word without kanji already shows its kana, so there only the
	sound is written: a - ka. -->
<script lang="ts">
	import Reading from '#lib/components/ui/Reading.svelte';
	import { splitSounds } from '#lib/japanese/kana.ts';
	import type { Word } from '#lib/types/backend.ts';
	import { kanaOf } from '../wordText.ts';

	let { word }: { word: Word } = $props();

	const kana = $derived(kanaOf(word));
</script>

{#if word.kanji}
	<p class="pairs">
		{#each splitSounds(kana) as { text, romaji }, place (place)}
			<span class="pair">
				<span class="kana" lang="ja">{text}</span>
				<span class="sound" lang="ja-Latn">{romaji}</span>
			</span>
		{/each}
	</p>
{:else}
	<p class="only"><Reading of={kana} spelled /></p>
{/if}

<style>
	.pairs {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 20px;
	}

	.pair {
		display: grid;
		justify-items: center;
		line-height: 1.2;
	}

	.kana {
		font-size: 30px;
	}

	.sound {
		font-family: var(--font-english);
	}

	.only {
		font-size: 24px;
	}

	/* Eight kana still fit beside each other */
	@media (max-width: 767px) {
		.pairs {
			gap: 6px clamp(9px, 3.4vw, 18px);
		}

		.kana {
			font-size: 27px;
		}
	}
</style>
