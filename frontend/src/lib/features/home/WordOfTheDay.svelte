<!-- One word on the hanging scroll. It changes by itself. The times are in wordOfTheDay.ts. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import HangingScroll from '#lib/components/ui/HangingScroll.svelte';
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import BigReading from './BigReading.svelte';
	import DayDots from './DayDots.svelte';
	import { fitsOneRow, longestPart, rowWidth } from './wordSize.ts';
	import { wordOfTheDay } from './wordOfTheDay.ts';

	let { timeZone, perDay }: { timeZone: string; perDay: number } = $props();

	let now = $state.raw(new Date());
	const today = $derived(wordOfTheDay(now, timeZone, perDay));
	const word = $derived(today.word);

	/** A short word leaves more room for its meaning */
	const short = $derived(fitsOneRow(rowWidth(word.kana, kanaToRomaji(word.kana))));

	$effect(() => {
		const timer = setInterval(() => (now = new Date()), 30_000);
		return () => clearInterval(timer);
	});
</script>

<section aria-labelledby="day-title">
	<div class="scroll" lang="ja">
		<HangingScroll>
			<p class="character" style:--letters={word.written.length}>
				<Japanese text={word.written} />
			</p>
		</HangingScroll>
	</div>
	<div class="about">
		<h2 id="day-title">Word of the day</h2>
		<div class={['word', { short, 'no-kanji': !hasKanji(word.written) }]}>
			<BigReading kana={word.kana} />
			<p class="meaning" style:--longest={longestPart(word.meaning)}>{word.meaning}</p>
		</div>
	</div>
	{#if perDay > 1}
		<div class="next"><DayDots {perDay} place={today.place} nextAt={today.nextAt} /></div>
	{/if}
</section>

<style>
	/* The title, the scroll with the word large beside it, and the dots under both. The same on every
	   screen. --beside is the width the word has next to the scroll. */
	section {
		--most: calc(44 * var(--u, 1px));
		--scroll: 130px;
		--between: 20px;
		--beside: calc((100cqi - var(--scroll) - var(--between)) * 0.9); /* Some letters are wide */

		container-type: inline-size;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: calc(8 * var(--u, 1px)) var(--between);
		align-items: center;
	}

	.about {
		display: contents;
	}

	h2 {
		grid-column: 1 / -1;
		order: -1;
		text-align: center;
		white-space: nowrap;
	}

	.scroll {
		--rod: calc(10 * var(--u, 1px));
		--cloth: 8px 6px;

		width: var(--scroll);
	}

	.character {
		display: grid;
		place-items: center;
		height: 150px;
		font-size: min(88px, 98px / var(--letters));
		font-weight: 300;
		line-height: 1;
	}

	/* As large as its longest word allows */
	.meaning {
		--largest: calc(30 * var(--u, 1px));

		display: -webkit-box;
		overflow: hidden;
		font-size: clamp(15px, var(--beside) * 1.85 / var(--longest), var(--largest));
		line-height: 1.2;
		overflow-wrap: anywhere;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		padding-bottom: 0.12em; /* Room for the tails of g and y */
	}

	.short .meaning {
		--largest: calc(44 * var(--u, 1px));
	}

	.next {
		grid-column: 1 / -1;
		margin-top: 4px; /* Under the rod of the scroll */
	}

	/* Phones: a card of half the width, with the word under the scroll */
	@media (max-width: 767px) {
		section {
			--scroll: 76px;
			--beside: 94cqi;
			--align: center;
			--wrap: wrap;

			grid-template-columns: minmax(0, 1fr);
			align-content: space-between;
			justify-items: center;
			height: 100%;
			text-align: center;
		}

		.about h2 {
			font-size: min(18px, 12.4cqi);
		}

		.character {
			height: 92px;
			font-size: min(48px, 52px / var(--letters));
		}

		.word {
			margin-top: 4px;
		}

		.meaning,
		.short .meaning {
			--largest: 25px;
		}
	}

	@media (min-width: 768px) and (max-width: 1023px) {
		section {
			--scroll: 104px;
			--between: 16px;
		}

		.character {
			height: 128px;
			font-size: min(70px, 78px / var(--letters));
		}
	}

	/* A narrow column beside the paper: a smaller scroll */
	@media (min-width: 1400px) {
		section {
			--scroll: calc(92 * var(--u, 1px));
			--between: 10px;
		}

		h2 {
			font-size: min(calc(21 * var(--u, 1px)), 12.4cqi);
		}

		.character {
			height: calc(88 * var(--u, 1px) + 22px);
			font-size: min(calc(56 * var(--u, 1px)), calc(60 * var(--u, 1px)) / var(--letters));
		}
	}

	/* A low window: a shorter scroll, so the page needs no scrolling */
	@media (min-width: 1400px) and (max-height: 720px) {
		section {
			row-gap: 5px;
		}

		.character {
			height: calc(72 * var(--u, 1px) + 22px);
		}
	}
</style>
