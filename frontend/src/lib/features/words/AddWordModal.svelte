<!-- The add-word form of Home in a window, for other pages, to add a word or to change one. It closes when the
	word is saved. The page needs the form actions addWord, changeWord and saveCategory. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Category, Word, WordPage } from '#lib/types/backend.ts';
	import AddWord from './AddWord.svelte';

	interface Props {
		open: boolean;
		categories: Category[];
		/** A saved word to change. The form is filled in with it. */
		editing?: Word;
	}

	let { open = $bindable(), categories, editing }: Props = $props();

	/** To mark a kanji they already have. Without them the form still works. */
	let savedWords = $state.raw<Word[]>([]);

	$effect(() => {
		if (open) void loadSaved();
	});

	async function loadSaved() {
		const answer = await fetch(resolve('/(app)/words/search')).catch(() => undefined);
		if (answer?.ok) savedWords = ((await answer.json()) as WordPage).items;
	}

	const close = () => (open = false);
</script>

<Modal {open} title={editing ? 'Edit word' : 'Add a word'} look="open" phone="full" onclose={close}>
	<div class="form">
		<AddWord
			{categories}
			{savedWords}
			{editing}
			action={editing ? '?/changeWord' : '?/addWord'}
			categoryAction="?/saveCategory"
			onsaved={close}
		/>
	</div>
</Modal>

<style>
	.form {
		--u: 1px;
		--form-gap: 16px;
		--form-padding: 0;

		/* The window is the paper, so the form needs none of its own */
		:global(form.glass) {
			border: 0;
			background: none;
			box-shadow: none;
			backdrop-filter: none;

			&::before {
				display: none;
			}
		}
	}

	/* Tablets: every bit of the width goes to the form */
	@media (min-width: 768px) and (max-width: 1023px) {
		.form {
			--form-gap: 12px;

			margin: -6px -14px;
		}
	}

	/* Phones: the form fills the screen, and the words to pick get the height that is left */
	@media (max-width: 767px) {
		.form {
			flex: 1;
			display: grid;

			:global(form.glass) {
				--side: 4px;
			}

			/* The save button is always in sight, and the button of the keyboard floats beside it */
			:global(.end) {
				display: contents;
			}

			:global(.save) {
				position: sticky;
				z-index: 1;
				bottom: 0;
				margin: -8px 0 -16px;
				padding: 8px 0 16px 60px;
				background-color: var(--color-sheet);
			}
		}
	}

	/* The three writings stand beside the X */
	@media (min-width: 768px) {
		.form :global(.top) {
			padding-inline: 0 44px;
		}
	}

	@media (min-width: 1024px) and (min-height: 760px) {
		.form :global(form.glass) {
			min-height: 520px;
		}
	}
</style>
