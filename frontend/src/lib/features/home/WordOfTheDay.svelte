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
		<h2 id="day-title" class="box-top">Word of the day</h2>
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
	   screen: the scroll takes 45% of the box, with the character as large
	   as its paper allows, because it is what should be seen first. The word has the rest. --beside is the width the word has. */
	section {
		--most: calc(44 * var(--u, 1px));
		--scroll: min(45cqi, 210px);
		--between: clamp(8px, 3.5cqi, 18px);
		--beside: calc((100cqi - var(--scroll) - var(--between)) * 0.9); /* Some letters are wide */

		container-type: inline-size;
		display: grid;
		grid-template: auto 1fr auto / min(45%, 210px) minmax(0, 1fr); /* First as --scroll */
		gap: var(--box-space, 10px) clamp(8px, 3.5%, 18px);
		align-items: center;
		height: 100%;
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
		--cloth: 7px 4px;

		align-self: stretch; /* Room that is left makes the scroll longer, and never the gaps */
		width: var(--scroll);
	}

	.character {
		display: grid;
		place-items: center;
		height: 100%;
		min-height: calc(var(--scroll) * 1.08);
		font-size: min(var(--scroll) * 0.74, var(--scroll) * 0.76 / var(--letters));
		font-weight: 400;
		line-height: 1;
	}

	/* As large as its longest word allows */
	.meaning {
		--largest: calc(30 * var(--u, 1px));

		display: -webkit-box;
		overflow: hidden;
		font-size: clamp(15px, var(--beside) * 1.52 / var(--longest), var(--largest));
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
	}

	/* A narrow column beside the paper: a lower scroll */
	@media (min-width: 1400px) {
		h2 {
			font-size: min(calc(21 * var(--u, 1px)), 12.4cqi);
		}

		.character {
			min-height: calc(112 * var(--u, 1px) + 16px);
			font-size: min(
				calc(112 * var(--u, 1px)),
				var(--scroll) * 0.74,
				var(--scroll) * 0.76 / var(--letters)
			);
		}
	}

	/* A low window: a shorter scroll, so the page needs no scrolling */
	@media (min-width: 1400px) and (max-height: 720px) {
		.character {
			min-height: calc(88 * var(--u, 1px) + 16px);
		}
	}
</style>
