<!-- One word on the hanging scroll. It changes by itself. The times are in wordOfTheDay.ts. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import HangingScroll from '#lib/components/ui/HangingScroll.svelte';
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import { splitSounds } from '#lib/japanese/kana.ts';
	import { wordOfTheDay } from './wordOfTheDay.ts';

	let { timeZone, perDay }: { timeZone: string; perDay: number } = $props();

	let now = $state.raw(new Date());
	const today = $derived(wordOfTheDay(now, timeZone, perDay));
	const word = $derived(today.word);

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
		<div class={['reading', !hasKanji(word.written) && 'no-kanji']}>
			<p class="kana" lang="ja">{word.kana}</p>
			<p class="sound">
				{splitSounds(word.kana)
					.map((sound) => sound.romaji)
					.join(' - ')}
			</p>
			<p class="meaning">{word.meaning}</p>
		</div>
	</div>
	{#if perDay > 1}
		<p class="next">
			<span class="dots" aria-hidden="true">
				{#each { length: perDay }, place (place)}<i class={{ now: place === today.place }}
					></i>{/each}
			</span>
			Next at {today.nextAt}
		</p>
	{/if}
</section>

<style>
	section {
		container-type: inline-size;
	}

	section {
		display: grid;
		grid-template-columns: calc(150 * var(--u, 1px)) minmax(0, 1fr);
		gap: calc(10 * var(--u, 1px)) 22px;
		align-items: center;
	}

	.scroll {
		--rod: calc(10 * var(--u, 1px));
		--cloth: 20px 9px 18px;

		width: calc(150 * var(--u, 1px));
	}

	.character {
		display: grid;
		place-items: center;
		height: calc(134 * var(--u, 1px));
		padding-bottom: 6px;
		font-size: min(calc(96 * var(--u, 1px)), calc(118 * var(--u, 1px)) / var(--letters));
		font-weight: 300;
		line-height: 1;
	}

	.kana {
		margin-top: calc(4 * var(--u, 1px));
		font-size: calc(23 * var(--u, 1px));
		line-height: 1.3;
	}

	.sound {
		font-size: calc(18 * var(--u, 1px));
		line-height: 1.4;
	}

	.meaning {
		font-size: calc(25 * var(--u, 1px));
		line-height: 1.2;
	}

	.next {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--color-faded-ink);
		font-size: max(15px, calc(16 * var(--u, 1px)));
		line-height: 1.2;
	}

	/* A narrow column: the title above the scroll, and the word under it */
	@media (min-width: 1400px) {
		section {
			grid-template-columns: minmax(0, 1fr);
			justify-items: center;
			row-gap: calc(6 * var(--u, 1px));
			text-align: center;
		}

		.about {
			display: contents;
		}

		.scroll {
			width: calc(112 * var(--u, 1px));
		}

		.character {
			height: calc(88 * var(--u, 1px));
			font-size: min(calc(72 * var(--u, 1px)), calc(84 * var(--u, 1px)) / var(--letters));
		}

		h2 {
			order: -1;
			font-size: min(calc(21 * var(--u, 1px)), 12.4cqi);
			white-space: nowrap;
		}

		.kana {
			margin: 0;
		}

		.reading {
			display: flex;
			flex-wrap: wrap;
			align-items: baseline;
			justify-content: center;
			column-gap: 10px;
		}

		.meaning {
			font-size: calc(21 * var(--u, 1px));
		}

		.next {
			flex-wrap: wrap;
			justify-content: center;
			gap: 2px 6px;
			font-size: 15px;
			letter-spacing: -0.01em;
		}
	}

	.dots {
		display: flex;
		gap: 5px;
	}

	i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background-color: var(--color-tile-line);

		&.now {
			background-color: var(--color-sun-red);
		}
	}

	/* The narrowest column */
	@container (max-width: 160px) {
		.scroll {
			width: calc(100 * var(--u, 1px));
		}

		.character {
			height: calc(74 * var(--u, 1px));
			font-size: min(calc(62 * var(--u, 1px)), calc(74 * var(--u, 1px)) / var(--letters));
		}
	}
</style>
