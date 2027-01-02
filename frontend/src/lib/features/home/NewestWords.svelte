<!-- The words that were added last: meaning, writing, kana and English sound. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { kanaToRomaji, spellSounds } from '#lib/japanese/kana.ts';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Word } from '#lib/types/backend.ts';

	let { words }: { words: Word[] } = $props();

	/** About how wide the reading is, in letters of its size. An English letter is half a kana. */
	function widthOf(word: Word): number {
		const kana = kanaOf(word);
		return word.kanji
			? kana.length + 0.3 + kanaToRomaji(kana).length * 0.62
			: spellSounds(kana).length * 0.5;
	}
</script>

<section class="box-middle" aria-labelledby="newest-title">
	<h2 id="newest-title" class="box-top">Newest words</h2>
	{#if words.length}
		<ul class={{ many: words.length > 5 }} style:--amount={words.length}>
			{#each words as word (word.id)}
				<li class={{ 'no-kanji': !word.kanji }} style:--letters={writingOf(word).length}>
					<span class="meaning">{word.meaning}</span>
					<span class="writing"><Japanese text={writingOf(word)} /></span>
					<!-- Without kanji, the kana is already the large writing -->
					<span class="sound" style:--width={widthOf(word)}>
						<Reading of={kanaOf(word)} spelled={!word.kanji} />
					</span>
				</li>
			{/each}
		</ul>
	{:else}
		<p>The words you add will show up here first.</p>
	{/if}
</section>

<style>
	ul {
		--big: calc(51 * var(--u, 1px));

		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
		row-gap: var(--space-4);
		margin-inline: 0;
		padding-inline: 0;
		list-style: none;

		@media (min-width: 1024px) {
			grid-template-columns: repeat(var(--amount), minmax(0, 1fr));

			&.many {
				--big: calc(48 * var(--u, 1px));
			}
		}
	}

	li {
		container-type: inline-size;
		display: grid;
		align-content: start;
		justify-items: center;
		min-width: 0;
		padding: 0 1px;
		line-height: 1.2;
		text-align: center;

		+ li {
			border-left: 1px solid var(--color-line);
		}
	}

	span {
		max-width: 100%;
	}

	.meaning {
		overflow: hidden;
		margin-bottom: -0.18em;
		padding-bottom: 0.18em; /* Room for the tail of a g */
		font-size: max(15px, calc(18 * var(--u, 1px)));
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.writing {
		display: grid;
		align-items: center;
		height: calc(var(--big) * 1.06);
		font-size: clamp(16px, 88cqi / var(--letters), var(--big));
		font-weight: 300;
		line-height: 1.1;
	}

	/* One line: a long reading is written smaller */
	.sound {
		overflow: hidden;
		letter-spacing: -0.02em;
		font-size: clamp(11px, 98cqi / var(--width), max(15px, calc(15 * var(--u, 1px))));
		text-overflow: ellipsis;
		white-space: nowrap;

		> :global(.reading) {
			display: inline;
		}
	}

	/* Phones and tablets: one slim row that can be pushed sideways */
	@media (max-width: 1023px) {
		ul {
			display: flex;
			overflow-x: auto;
			scrollbar-width: none;
		}

		li {
			container-type: normal;
			flex: 1 0 auto;
			grid-template-columns: auto 1fr;
			justify-content: start;
			align-items: center;
			justify-items: start;
			column-gap: 8px;
			padding-inline: 12px;

			&:first-child {
				padding-left: 0;
			}
		}

		.writing {
			grid-row: 1 / 3;
			height: auto;
			font-size: 32px;
			white-space: nowrap;
		}

		.meaning {
			max-width: 140px;
			font-size: 15px;
		}

		.sound {
			grid-row: 2;
			font-size: 15px;
			white-space: nowrap;
		}
	}

	@media (min-width: 1024px) {
		.many .meaning {
			font-size: 15px;
		}
	}

	/* Beside the categories: exactly as high as their tiles, so both boxes have the same spaces. The
	   writing takes the height that the two lines of text leave. */
	@media (min-width: 1200px) {
		ul {
			container-type: size;
			flex: 1;
			min-height: 56px;
		}

		li {
			grid-template-rows: auto minmax(0, auto) auto;
			align-content: space-evenly;
			height: 100cqb;
			line-height: 1.15;
		}

		li,
		.many li {
			--big: min(100cqb - 2.4 * max(15px, 17 * var(--u)), 66 * var(--u));
		}

		.writing {
			height: auto;
		}
	}

	p {
		margin-top: var(--space-1);
		color: var(--color-soft-ink);
	}
</style>
