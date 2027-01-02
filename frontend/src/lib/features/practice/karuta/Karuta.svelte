<!-- Karuta: a meaning is asked, and its card lies on the mat -->
<script lang="ts">
	import type { Category, Word } from '#lib/types/backend.ts';
	import type { Writing } from '../../words/writing.ts';
	import { dealWords, type Source } from '../play/dealWords.ts';
	import PlayGame from '../play/PlayGame.svelte';
	import { intensities, type Intensity } from '../play/rules.ts';
	import { KarutaGame } from './karutaGame.svelte.ts';
	import KarutaMat from './KarutaMat.svelte';

	interface Props {
		words: Word[];
		categories: Category[];
		/** The one that was played last */
		form: Writing;
		onclose: () => void;
	}

	let props: Props = $props();
	let play: { leave: () => void };

	/** Always more cards than turns, so the last one is not given away */
	const CARDS = { calm: 8, steady: 10, intense: 12 };

	const begin = (source: Source, intensity: Intensity, onend: () => void) =>
		new KarutaGame(dealWords(source, CARDS[intensity], intensities[intensity].turns), onend);

	/** Escape: in the middle of a game it asks first. */
	export const leave = () => play.leave();
</script>

<PlayGame
	bind:this={play}
	id="karuta"
	name="Karuta"
	rule="Omiyo shows a meaning. Tap its card on the mat."
	{begin}
	Board={KarutaMat}
	{...props}
/>
