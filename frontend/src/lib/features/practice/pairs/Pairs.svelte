<!-- Matching pairs: each meaning is turned over, and its Japanese card lies open on the right -->
<script lang="ts">
	import type { Category, Word } from '#lib/types/backend.ts';
	import type { Writing } from '../../words/writing.ts';
	import { dealWords, type Source } from '../play/dealWords.ts';
	import PlayGame from '../play/PlayGame.svelte';
	import { intensities, type Intensity } from '../play/rules.ts';
	import PairsBoard from './PairsBoard.svelte';
	import { PairsGame } from './pairsGame.svelte.ts';

	interface Props {
		words: Word[];
		categories: Category[];
		/** The one that was played last */
		form: Writing;
		onclose: () => void;
	}

	let props: Props = $props();
	let play: { leave: () => void };

	/** One pair for each turn */
	const PAIRS = { calm: 5, steady: 7, intense: 10 };

	const begin = (source: Source, intensity: Intensity, onend: () => void) =>
		new PairsGame(dealWords(source, PAIRS[intensity], intensities[intensity].turns), onend);

	/** Escape: in the middle of a game it asks first. */
	export const leave = () => play.leave();
</script>

<PlayGame
	bind:this={play}
	id="pairs"
	name="Matching pairs"
	rule="First turn over a meaning on the left, then tap its Japanese card on the right."
	{begin}
	Board={PairsBoard}
	{...props}
/>
