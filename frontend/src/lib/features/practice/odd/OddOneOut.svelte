<!-- Odd one out: four lanterns, and the word on one of them is of another category -->
<script lang="ts">
	import type { Category, Word } from '#lib/types/backend.ts';
	import type { Writing } from '../../words/writing.ts';
	import type { Source } from '../play/dealWords.ts';
	import PlayGame from '../play/PlayGame.svelte';
	import { intensities, type Intensity } from '../play/rules.ts';
	import { dealLanterns } from './dealLanterns.ts';
	import LanternBoard from './LanternBoard.svelte';
	import { OddGame } from './oddGame.svelte.ts';

	interface Props {
		words: Word[];
		categories: Category[];
		/** The one that was played last */
		form: Writing;
		onclose: () => void;
	}

	let props: Props = $props();
	let play: { leave: () => void };

	const begin = (source: Source, intensity: Intensity, onend: () => void) =>
		new OddGame(dealLanterns(source, intensities[intensity].turns), onend);

	/** Escape: in the middle of a game it asks first. */
	export const leave = () => play.leave();
</script>

<!-- It plays with categories already, so there is none to choose -->
<PlayGame
	bind:this={play}
	id="odd"
	name="Odd one out"
	rule="Three words share a category. Tap the lantern that does not belong."
	byCategory={false}
	{begin}
	Board={LanternBoard}
	{...props}
/>
