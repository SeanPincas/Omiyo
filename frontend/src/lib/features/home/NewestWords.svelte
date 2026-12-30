<!-- The words that were added last: meaning, writing, kana and English sound. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Word } from '#lib/types/backend.ts';

	let { words }: { words: Word[] } = $props();
</script>

<section aria-labelledby="newest-title">
	<h2 id="newest-title">Newest words</h2>
	{#if words.length}
		<ul class={{ many: words.length > 5 }} style:--amount={words.length}>
			{#each words as word (word.id)}
				<li class={{ 'no-kanji': !word.kanji }} style:--letters={writingOf(word).length}>
					<span class="meaning">{word.meaning}</span>
					<span class="writing"><Japanese text={writingOf(word)} /></span>
					{#if word.kanji}
						<span class="kana" lang="ja">{kanaOf(word)}</span>
						<span class="sound">{kanaToRomaji(kanaOf(word))}</span>
					{:else}
						<!-- The kana is already the large writing -->
						<span class="sound"><Reading of={kanaOf(word)} spelled /></span>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p>The words you add will show up here first.</p>
	{/if}
</section>

<style>
	ul {
		--big: calc(60 * var(--u, 1px));

		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
		row-gap: var(--space-4);
		margin: calc(10 * var(--u, 1px)) 0 0;
		padding: 0;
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
		padding: 0 4px;
		line-height: 1.35;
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
		font-size: max(15px, calc(18 * var(--u, 1px)));
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.writing {
		display: grid;
		align-items: center;
		height: calc(var(--big) * 1.12);
		font-size: clamp(16px, 88cqi / var(--letters), var(--big));
		font-weight: 300;
		line-height: 1.1;
	}

	.kana {
		color: var(--color-sun-red);
		font-size: max(15px, calc(16 * var(--u, 1px)));
	}

	.sound {
		font-size: max(15px, calc(15 * var(--u, 1px)));
		line-height: 1.2;
		overflow-wrap: anywhere;
	}

	/* Phones and tablets: one slim row that can be pushed sideways */
	@media (max-width: 1023px) {
		ul {
			display: flex;
			margin-top: var(--space-2);
			overflow-x: auto;
			scrollbar-width: none;
		}

		li {
			container-type: normal;
			flex: 1 0 auto;
			grid-template-columns: auto auto;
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
			grid-column: 2 / -1;
			max-width: 140px;
			font-size: 15px;
		}

		.kana,
		.sound {
			grid-row: 2;
			font-size: 15px;
			white-space: nowrap;
		}
	}

	@media (min-width: 1024px) {
		.many :is(.meaning, .kana) {
			font-size: 15px;
		}
	}

	@media (min-width: 1400px) and (max-height: 720px) {
		ul,
		ul.many {
			--big: 38px;

			margin-top: 2px;
		}
	}

	p {
		margin-top: var(--space-1);
		color: var(--color-soft-ink);
	}
</style>
