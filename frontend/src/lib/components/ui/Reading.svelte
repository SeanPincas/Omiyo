<!-- How a word is read: its kana, then its English sound, such as "いぬ inu". They go on two lines
	when there is no room for one. -->
<script lang="ts">
	import { kanaToRomaji } from '#lib/japanese/kana.ts';

	/** `soundOnly` is for beside kana that are already shown. */
	/** `kanaOnly` leaves the sound out. Only where Sean asked for it, such as the category list. */
	/** `dash` writes it as あさ — asa. */
	let {
		of,
		soundOnly = false,
		dash = false,
		kanaOnly = false
	}: { of: string; soundOnly?: boolean; dash?: boolean; kanaOnly?: boolean } = $props();
</script>

<span class="reading">
	{#if !soundOnly}<span class="kana" lang="ja">{of}</span>{/if}
	{#if dash && !soundOnly}<span class="dash">—</span>{/if}
	{#if !kanaOnly}<span class="sound" lang="ja-Latn">{kanaToRomaji(of)}</span>{/if}
</span>

<style>
	.reading {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		column-gap: 0.35em;
	}

	.dash {
		color: var(--color-faded-ink);
	}

	.sound {
		font-family: var(--font-english);
	}
</style>
