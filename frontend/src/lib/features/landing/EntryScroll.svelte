<!-- One word: a hanging scroll with its character, and its other parts beside it. -->
<script lang="ts">
	import HangingScroll from '#lib/components/ui/HangingScroll.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import landscape from './artwork/scroll-landscape.webp';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import { splitSounds } from '#lib/japanese/kana.ts';
	import type { SampleEntry } from './sampleEntries.ts';
	import SoundedText from './SoundedText.svelte';

	let { entry }: { entry: SampleEntry } = $props();
</script>

<div class="look">
	<div class="scroll" lang="ja">
		<HangingScroll>
			<div class="paper" style:--landscape="url({landscape})">
				<p class="character">{entry.kanji}</p>
				<p class="reading">
					{#each splitSounds(entry.hiragana) as sound, place (place)}
						<span>{sound.text}</span>
						<span class="sound" lang="ja-Latn">{sound.romaji}</span>
					{/each}
				</p>
				<span class="seal" aria-hidden="true">覚</span>
			</div>
		</HangingScroll>
	</div>

	<div class="parts">
		<h3>{entry.meaning}</h3>
		<SoundedText words={[[{ text: entry.hiragana }]]} />
		<div class="example">
			<SoundedText words={entry.example} />
			<p>{entry.exampleMeaning}</p>
		</div>
		<p class="category">
			<Icon icon={categoryIcon(entry.categoryIcon)} size={22} />
			{entry.category}
		</p>
	</div>
</div>

<style>
	.look {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--space-6) clamp(28px, 4.6cqi, 72px);
		height: 100%;
		padding: 0 var(--space-5) var(--space-6);
	}

	@container (min-width: 600px) {
		.look {
			flex-wrap: nowrap;
			padding: 0 var(--space-4) 0 clamp(26px, 5cqi, 64px);
		}
	}

	.scroll {
		--rod: calc(var(--tall) * 0.034);
		--cord: calc(var(--tall) * 0.08);
		--cloth: calc(var(--tall) * 0.058) calc(var(--tall) * 0.042) calc(var(--tall) * 0.05);

		flex: none;
		align-self: start;
		width: calc(var(--tall) * 0.76);
	}

	/* The word above, and the mountains of the first screen at the foot of the paper */
	.paper {
		position: relative;
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: start;
		justify-items: center;
		height: calc(var(--tall) * 0.7);
		padding: calc(var(--tall) * 0.03) calc(var(--tall) * 0.025) 0;
		background: var(--landscape) 50% 100% / 100% auto no-repeat;
	}

	.character {
		font-size: calc(var(--tall) * 0.42);
		font-weight: 300;
		line-height: 1.1;
	}

	/* Read from top to bottom, with each sound to the right of its kana */
	.reading {
		display: grid;
		grid-template-columns: auto auto;
		align-self: start;
		align-items: center;
		gap: calc(var(--tall) * 0.012) calc(var(--tall) * 0.016);
		font-size: calc(var(--tall) * 0.074);
		line-height: 1.2;
	}

	.sound {
		color: var(--color-sun-red);
		font-family: var(--font-english);
		font-size: max(15px, calc(var(--tall) * 0.048));
	}

	.seal {
		position: absolute;
		right: calc(var(--tall) * 0.03);
		bottom: calc(var(--tall) * 0.035);
		display: grid;
		place-items: center;
		width: calc(var(--tall) * 0.08);
		aspect-ratio: 1;
		border-radius: 3px;
		background-color: var(--color-sun-red);
		color: var(--color-on-sun-red);
		font-size: calc(var(--tall) * 0.054);
		line-height: 1;
	}

	/* The word itself is centered. Its sentence and category below the line start at the left. */
	.parts {
		--size: clamp(27px, 3.9cqi, 40px);

		flex: 1 1 280px;
		display: grid;
		justify-items: center;
		min-width: 0;
		max-width: 500px;
		text-align: center;
	}

	h3 {
		margin-bottom: calc(var(--tall) * 0.02);
		font-size: clamp(36px, var(--tall) * 0.13, 60px);
		line-height: 1.1;
	}

	.example {
		--place: flex-start;

		width: 100%;
		margin-top: calc(var(--tall) * 0.045);
		padding-top: calc(var(--tall) * 0.045);
		border-top: 1px solid var(--color-tile-line);
		text-align: left;

		p {
			margin-top: var(--space-2);
		}
	}

	.category {
		justify-self: start;
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-top: calc(var(--tall) * 0.045);
		color: var(--color-soft-ink);
	}
</style>
