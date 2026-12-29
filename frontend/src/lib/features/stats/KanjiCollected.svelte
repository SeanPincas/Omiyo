<!-- The kanji in the user's words, each in a writing square with its sound. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import type { Progress } from '#lib/types/backend.ts';

	let { kanji }: { kanji: Progress['kanji'] } = $props();

	const ONE_ROW = 12;

	let showsAll = $state(false);
</script>

<section>
	<div class="top">
		<h3>Kanji collected</h3>
		{#if kanji.length > ONE_ROW}
			<MoreLink expanded={showsAll} onclick={() => (showsAll = !showsAll)}>
				{showsAll ? 'Show fewer' : `See all ${kanji.length}`}
			</MoreLink>
		{/if}
	</div>
	{#if kanji.length}
		<ul>
			{#each showsAll ? kanji : kanji.slice(0, ONE_ROW) as { character, reading, word, word_reading } (character)}
				<li>
					<span class="square" lang="ja">{character}</span>
					<!-- With other kanji beside it, only the sound of the whole word is known -->
					{#if !reading}<span class="word"><Japanese text={word ?? ''} /></span>{/if}
					<span class="kana" lang="ja">{reading ?? word_reading}</span>
					<span class="sound">{kanaToRomaji(reading ?? word_reading ?? '')}</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p>The kanji in your words will be collected here.</p>
	{/if}
</section>

<style>
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
		gap: calc(10 * var(--u)) 12px;
		margin: calc(6 * var(--u)) 0 0;
		padding: 0;
		list-style: none;

		@media (min-width: 1024px) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
	}

	li {
		display: grid;
		align-content: start;
		justify-items: center;
		line-height: 1.25;
		text-align: center;
		overflow-wrap: anywhere;
	}

	.square {
		display: grid;
		place-items: center;
		width: 100%;
		height: calc(66 * var(--u));
		margin-bottom: 3px;
		border: 1.5px solid var(--color-practice-edge);
		background:
			linear-gradient(
				90deg,
				transparent calc(50% - 0.5px),
				var(--color-practice-line-pale) calc(50% - 0.5px) calc(50% + 0.5px),
				transparent calc(50% + 0.5px)
			),
			linear-gradient(
				transparent calc(50% - 0.5px),
				var(--color-practice-line-pale) calc(50% - 0.5px) calc(50% + 0.5px),
				transparent calc(50% + 0.5px)
			),
			var(--color-practice-paper);
		font-size: calc(42 * var(--u));
		font-weight: 300;
		line-height: 1;
	}

	.word,
	p {
		color: var(--color-faded-ink);
	}

	.sound {
		font-size: 15px;
	}
</style>
