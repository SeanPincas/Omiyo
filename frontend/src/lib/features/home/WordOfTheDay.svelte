<!-- One word on the hanging scroll. It changes by itself. The times are in wordOfTheDay.ts. -->
<script lang="ts">
	import HangingScroll from '#lib/components/ui/HangingScroll.svelte';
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
			<p class="character" style:--letters={word.written.length}>{word.written}</p>
		</HangingScroll>
	</div>
	<div class="about">
		<h2 id="day-title">Word of the day</h2>
		<div class="reading">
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
		color: var(--color-sun-red);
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
			width: calc(124 * var(--u, 1px));
		}

		.character {
			height: calc(102 * var(--u, 1px));
			font-size: min(calc(80 * var(--u, 1px)), calc(94 * var(--u, 1px)) / var(--letters));
		}

		h2 {
			order: -1;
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
			font-size: calc(22 * var(--u, 1px));
		}
	}

	.dots {
		display: flex;
		gap: 5px;
	}

	i {
		width: 9px;
		height: 9px;
		border-radius: 50%;
		background-color: var(--color-tile-line);

		&.now {
			background-color: var(--color-sun-red);
		}
	}
</style>
