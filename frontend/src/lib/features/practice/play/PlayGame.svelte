<!-- Any memory game from start to end: the choices, the game itself, and how it went.
     The rules: context/GAMES_DESIGN.md -->
<script lang="ts" generics="Game extends TurnGame">
	import { onDestroy, untrack, type Component } from 'svelte';
	import { fade } from 'svelte/transition';
	import { CloseIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Category, NewPracticeGame, Word } from '#lib/types/backend.ts';
	import type { Writing } from '../../words/writing.ts';
	import { savedFor, type GameWord, type Source } from './dealWords.ts';
	import { GameChoices } from './gameChoices.svelte.ts';
	import GameEnd from './GameEnd.svelte';
	import NewWords from './NewWords.svelte';
	import type { Intensity } from './rules.ts';
	import { saveGame } from './saveGame.ts';
	import StartScreen from './StartScreen.svelte';
	import StopQuestion from './StopQuestion.svelte';
	import type { TurnGame } from './turnGame.svelte.ts';

	interface Props {
		id: NewPracticeGame['game'];
		name: string;
		/** How it is played, above the choices */
		rule: string;
		/** Deals the words, and starts */
		begin: (source: Source, intensity: Intensity, onend: () => void) => Game;
		/** The game while it is played. Its Stop button asks first. */
		Board: Component<{ game: Game; name: string; onstop: () => void }>;
		/** The player can choose one category */
		byCategory?: boolean;
		words: Word[];
		categories: Category[];
		/** The one that was played last */
		form: Writing;
		onclose: () => void;
	}

	let {
		id,
		name,
		rule,
		begin,
		Board,
		byCategory = true,
		words,
		categories,
		form,
		onclose
	}: Props = $props();

	// They start with what was remembered, and then the player changes them
	const choices = untrack(
		() =>
			new GameChoices(
				form,
				categories.map(({ id }) => id)
			)
	);
	let game = $state.raw<Game>();
	let over = $state(false);
	let asksToStop = $state(false);
	/** The words that Omiyo added, until they are kept */
	let fresh = $state.raw<GameWord[]>([]);
	let picksWords = $state(false);

	const playing = $derived(!!game && !over);
	const source = $derived({
		words,
		categories,
		form: choices.form,
		categoryId: byCategory ? choices.categoryId : undefined
	});

	function start() {
		over = false;
		game = begin(source, choices.intensity, finish);
	}

	function finish() {
		if (!game) return;
		over = true;
		asksToStop = false;
		fresh = game.played.flatMap(({ word }) => (word.added ? word : []));
		void saveGame({
			key: crypto.randomUUID(),
			game: id,
			form: choices.form,
			intensity: choices.intensity,
			category_id: source.categoryId,
			answers: game.played.map(({ word, right }) => ({
				entry_id: word.id,
				written: word.written,
				is_right: right
			}))
		});
	}

	function backToStart() {
		game?.stop();
		game = undefined;
		over = false;
		asksToStop = false;
	}

	/** Escape: in the middle of a game it asks first. */
	export function leave() {
		if (playing) asksToStop = true;
		else onclose();
	}

	onDestroy(() => game?.stop());
</script>

{#if game}
	<div class="layer" in:fade={{ duration: 700 }} out:fade={{ duration: 700 }}>
		{#key game}<Board {game} {name} onstop={() => (asksToStop = true)} />{/key}
	</div>
{:else}
	<div class="layer" in:fade={{ duration: 700 }} out:fade={{ duration: 400 }}>
		<StartScreen
			{name}
			{rule}
			{choices}
			{byCategory}
			{categories}
			countWords={(categoryId?: number) => savedFor({ ...source, categoryId }).length}
			onstart={start}
		/>
	</div>
{/if}
{#if game && over}
	<GameEnd
		answers={game.answers}
		turns={game.turns}
		added={fresh.length}
		onnew={() => (picksWords = true)}
		onagain={backToStart}
	/>
{/if}
{#if !playing}
	<button
		type="button"
		class={['close', { dark: over && game?.lives === 0 }]}
		aria-label="Close"
		onclick={onclose}
		transition:fade={{ duration: 400 }}
	>
		<Icon icon={CloseIcon} size={26} />
	</button>
{/if}

<StopQuestion open={asksToStop} onkeep={() => (asksToStop = false)} onstop={backToStart} />
<NewWords
	open={picksWords}
	words={fresh}
	onclose={() => (picksWords = false)}
	onkept={() => {
		picksWords = false;
		fresh = [];
	}}
/>

<style>
	.layer {
		position: absolute;
		inset: 0;
	}

	.close {
		position: absolute;
		z-index: 40;
		top: calc(12 * var(--u));
		right: calc(20 * var(--u));
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		cursor: pointer;
		transition: color 900ms ease;

		/* On the dark of a lost game */
		&.dark {
			color: var(--color-on-ink);
		}

		&:hover {
			color: var(--color-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
		}
	}

	@media (max-width: 1023px) {
		.close {
			top: 4px;
			right: 4px;
		}
	}
</style>
