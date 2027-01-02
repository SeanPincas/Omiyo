<!-- The words they often miss, and the ones they know well -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import type { PracticeWord } from '#lib/types/backend.ts';

	let { seeAgain, knowWell }: { seeAgain: PracticeWord[]; knowWell: PracticeWord[] } = $props();

	const SHOWN = 4;
	const lists = $derived([
		{ title: 'See again', words: seeAgain, empty: 'Words you miss wait here.' },
		{
			title: 'Know well',
			words: knowWell,
			empty: 'Words come here when they are right 3 times in a row.'
		}
	]);
</script>

<div>
	{#each lists as { title, words, empty } (title)}
		<section>
			<h3>{title}</h3>
			{#if words.length}
				<ul>
					{#each words.slice(0, SHOWN) as word (word.id)}
						{@const kana = kanaOf(word)}
						<li>
							<span class="written" style:--letters={writingOf(word).length}>
								<Japanese text={writingOf(word)} />
							</span>
							<span class="said">
								<b>{word.meaning}</b>
								<small>
									{#if word.kanji}<span class="reading"><Japanese text={kana} /></span>{/if}
									{word.romaji ?? kanaToRomaji(kana)}
								</small>
							</span>
						</li>
					{/each}
				</ul>
			{:else}
				<p>{empty}</p>
			{/if}
		</section>
	{/each}
</div>

<style>
	div {
		display: grid;
		flex: 1;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: calc(26 * var(--u));
	}

	section {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	h3 {
		padding-bottom: calc(5 * var(--u));
		border-bottom: 1px solid var(--edge);
		font-size: 1em;
		font-weight: 500;
	}

	ul {
		display: grid;
		flex: 1;
		grid-template-rows: repeat(4, auto);
		align-content: start;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: minmax(calc(42 * var(--u)), auto) minmax(0, 1fr);
		gap: calc(12 * var(--u));
		align-items: center;
		min-height: calc(50 * var(--u));
		line-height: 1.22;

		& + li {
			border-top: 1px solid var(--edge);
		}
	}

	/* A longer word gets smaller letters, and its own width */
	.written {
		font-size: clamp(15px, calc(76 * var(--u) / var(--letters)), calc(35 * var(--u)));
		line-height: 1.1;
		max-width: 3.6em;
		overflow-wrap: anywhere;
	}

	.said {
		min-width: 0;
	}

	b {
		display: block;
		font-weight: 600;
		overflow-wrap: break-word;
	}

	small {
		display: block;
		color: var(--color-lacquer-kana);
		font-size: var(--text-less);
		overflow-wrap: break-word;
	}

	p {
		margin-top: calc(10 * var(--u));
		color: var(--color-on-lacquer-faded);
	}

	/* Large screens share the height that is left */
	@media (min-width: 1200px) {
		ul {
			align-content: stretch;
		}
	}

	@media (max-width: 767px) {
		div {
			gap: 14px;
		}

		li {
			grid-template-columns: minmax(30px, auto) minmax(0, 1fr);
			gap: 8px;
		}

		.written {
			font-size: clamp(15px, calc(58px / var(--letters)), 28px);
		}
	}

	/* A very narrow phone: the lists below each other */
	@media (max-width: 359px) {
		div {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* A very low window has room for three */
	@media (min-width: 1200px) and (max-height: 660px) {
		li:nth-child(4) {
			display: none;
		}
	}
</style>
