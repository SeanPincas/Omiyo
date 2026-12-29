<!--
	The kana of a word and its English sound, as large as fits: in one row, or stacked when the word is
	long. From 15px a part takes another row. Set around it: --beside, the width it has, and --most, the
	largest kana. Where height is short, --most-stacked limits the letters of a stacked word.
-->
<script lang="ts">
	import { splitSounds } from '#lib/japanese/kana.ts';
	import { fitsOneRow, rowWidth } from './wordSize.ts';

	/** `soundOnly` is for beside kana that are already shown. */
	let { kana, soundOnly = false }: { kana: string; soundOnly?: boolean } = $props();

	const sounds = $derived(splitSounds(kana).map(({ romaji }) => romaji));
	const sound = $derived(sounds.join(''));
	const width = $derived(rowWidth(kana, sound));
	const oneRow = $derived(!soundOnly && fitsOneRow(width));
</script>

<div
	class={{ 'one-row': oneRow }}
	style:--kana={kana.length}
	style:--row={width}
	style:--sound={sound.length}
>
	{#if !soundOnly}<p class="kana" lang="ja">{kana}</p>{/if}
	<p class="sound" lang="ja-Latn">
		{#if oneRow}{sound}{:else}
			<!-- A long sound may go on in the next row, between two sounds -->
			{#each sounds as part, place (place)}{part}<wbr />{/each}
		{/if}
	</p>
</div>

<style>
	/* An English letter is about half as wide as it is high */
	.kana {
		font-size: clamp(15px, var(--beside) / var(--kana), var(--most-stacked, var(--most)));
		line-height: var(--row-height, 1.2);
	}

	.sound {
		font-family: var(--font-english); /* Not the font of Japanese text */
		font-size: clamp(
			15px,
			var(--beside) * 1.85 / var(--sound),
			var(--most-stacked, max(17px, calc(22 * var(--u, 1px))))
		);
		line-height: var(--row-height, 1.3);
	}

	/* The sound beside the kana, and both as large as the row allows */
	.one-row {
		/* The second is for a sound that is already at 15px, where a letter takes about 7.8px */
		--letter: max(
			15px,
			min(
				var(--most),
				(var(--beside) - 8px) / var(--row),
				(var(--beside) - 8px - var(--sound) * 7.8px) / var(--kana)
			)
		);

		display: flex;
		flex-wrap: var(--wrap, nowrap);
		align-items: baseline;
		justify-content: var(--align, start);
		column-gap: 8px;

		.kana {
			font-size: var(--letter);
			white-space: nowrap;
		}

		.sound {
			font-size: max(15px, var(--letter) * 0.75);
			white-space: nowrap;
		}
	}
</style>
