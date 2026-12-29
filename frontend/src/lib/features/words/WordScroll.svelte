<!--
	A word on a hanging scroll: how it is written, each sound beside its kana, and the mountains of the
	first page at the foot. --tall, set around it, is the height it can fill.
-->
<script lang="ts">
	import HangingScroll from '#lib/components/ui/HangingScroll.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import { splitSounds } from '#lib/japanese/kana.ts';
	import landscape from '#lib/features/landing/artwork/scroll-landscape.webp';

	let { written, kana }: { written: string; kana: string } = $props();

	const sounds = $derived(splitSounds(kana));
</script>

<div class={['scroll', !hasKanji(written) && 'no-kanji']} lang="ja">
	<HangingScroll>
		<div
			class="paper"
			style:--landscape="url({landscape})"
			style:--letters={written.length}
			style:--sounds={sounds.length}
		>
			<!-- More than one character is written from top to bottom -->
			<p class={['character', { word: written.length > 1 }]}><Japanese text={written} /></p>
			<p class="reading">
				{#each sounds as sound, place (place)}
					<span class="kana">{sound.text}</span>
					<span class="sound" lang="ja-Latn">{sound.romaji}</span>
				{/each}
			</p>
			<span class="seal" aria-hidden="true">覚</span>
		</div>
	</HangingScroll>
</div>

<style>
	.scroll {
		--rod: calc(var(--tall) * 0.034);
		--cord: calc(var(--tall) * 0.08);
		--cloth: calc(var(--tall) * 0.058) calc(var(--tall) * 0.042) calc(var(--tall) * 0.05);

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

		/* Smaller when it is longer, so every word fits above the mountains */
		&.word {
			font-size: min(calc(var(--tall) * 0.27), calc(var(--tall) * 0.46 / max(1, var(--letters))));
			line-height: 1.2;
			writing-mode: vertical-rl;
			white-space: nowrap;
		}
	}

	/* Read from top to bottom, with each sound to the right of its kana */
	.reading {
		display: grid;
		grid-template-columns: auto auto;
		align-self: start;
		align-items: center;
		gap: calc(var(--tall) * 0.012) calc(var(--tall) * 0.016);
		font-size: min(calc(var(--tall) * 0.074), calc(var(--tall) * 0.46 / max(1, var(--sounds))));
		line-height: 1.2;
	}

	.sound {
		white-space: nowrap;
		font-family: var(--font-english);
		font-size: clamp(12px, 0.66em, calc(var(--tall) * 0.048));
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
</style>
