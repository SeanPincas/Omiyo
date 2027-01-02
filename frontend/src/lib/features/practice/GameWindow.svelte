<!-- The large window a game is played in. A click beside it never closes it: only the X and Escape do. -->
<script lang="ts">
	import type { Category, Word } from '#lib/types/backend.ts';
	import type { Writing } from '../words/writing.ts';
	import type { Practice } from './games.ts';
	import Karuta from './karuta/Karuta.svelte';
	import NotReady from './NotReady.svelte';
	import OddOneOut from './odd/OddOneOut.svelte';
	import Pairs from './pairs/Pairs.svelte';

	interface Props {
		practice?: Practice;
		words: Word[];
		categories: Category[];
		/** The form that was played last */
		form: Writing;
		onclose: () => void;
	}

	let { practice, words, categories, form, onclose }: Props = $props();

	/** The games that can be played already */
	const played = { karuta: Karuta, pairs: Pairs, odd: OddOneOut };
	const Game = $derived(
		practice && practice.id in played ? played[practice.id as keyof typeof played] : undefined
	);

	let dialog: HTMLDialogElement;
	let game = $state<{ leave: () => void }>();

	$effect(() => {
		if (practice && !dialog.open) dialog.showModal();
		if (!practice && dialog.open) dialog.close();
	});

	/** A game may ask first. On the whole window, because a button that had the focus can be gone. */
	function press(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.defaultPrevented || !game) return;
		// The question and the new words are windows of their own
		if (dialog.querySelector('dialog[open]')) return;
		event.preventDefault();
		game.leave();
	}
</script>

<svelte:window onkeydown={press} />

<dialog
	bind:this={dialog}
	class="under-navbar"
	aria-label={practice?.name}
	onclose={(event) => event.target === dialog && onclose()}
>
	{#if practice}
		<div class="room">
			{#if Game}
				<Game bind:this={game} {words} {categories} {form} {onclose} />
			{:else}
				<NotReady {practice} {onclose} />
			{/if}
		</div>
	{/if}
</dialog>

<style>
	/* --u is one pixel of the design, which is 1325 by 574. Everything in a game grows with it. */
	dialog {
		width: min(1650px, 96vw, (100svh - 56px) * 2.308);
		max-width: none;
		height: fit-content;
		max-height: none;
		padding: 0;
		overflow: hidden;
		border: 0;
		border-radius: 18px;
		background-color: var(--color-old-white);
		color: inherit;

		&[open] {
			animation: appear 500ms cubic-bezier(0.22, 1, 0.36, 1);
		}

		&::backdrop {
			background: rgb(36 35 33 / 66%);
			animation: darken 500ms ease;
		}
	}

	.room {
		--u: calc(min(1650px, 96vw, (100svh - 56px) * 2.308) / 1325);

		position: relative;
		container-type: size;
		aspect-ratio: 1325 / 574;
	}

	@keyframes appear {
		from {
			opacity: 0;
			transform: scale(0.98);
		}
	}

	@keyframes darken {
		from {
			opacity: 0;
		}
	}

	/* Tablets: higher than wide, because the parts are under each other */
	@media (max-width: 1023px) {
		dialog {
			width: min(760px, 94vw);
		}

		.room {
			--u: 1px;

			height: min(900px, 100svh - 2 * var(--navbar) - 20px);
			aspect-ratio: auto;
		}
	}

	/* Phones: the whole screen under the navbar, as every full window */
	@media (max-width: 767px) {
		dialog {
			width: 100%;
			margin: var(--navbar) 0 0;
			border-radius: 0;

			&::backdrop {
				background: linear-gradient(transparent var(--navbar), rgb(36 35 33 / 66%) 0);
			}
		}

		.room {
			height: calc(100dvh - var(--navbar));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog[open],
		dialog::backdrop {
			animation: none;
		}
	}
</style>
