<!-- Japanese writing in the colors of the design standard: kanji in ink, kana in red.
	Without any kanji there is nothing to tell apart, so everything is ink. -->
<script lang="ts">
	import { hasKanji, runsOf } from '#lib/japanese/scripts.ts';

	/** `partOf` is the whole word, when the text is only one character of it. */
	let { text, partOf = text }: { text: string; partOf?: string } = $props();

	const colored = $derived(hasKanji(partOf));
</script>

<!-- prettier-ignore -->
<span lang="ja">{#each runsOf(text) as run, place (place)}{#if run.kana && colored}<span class="kana">{run.text}</span>{:else}{run.text}{/if}{/each}</span>
