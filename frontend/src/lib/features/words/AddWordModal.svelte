<!-- The add-word form of Home in a window, for other pages. It closes when the word is saved. The page
	needs the form actions addWord and saveCategory. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Category, Word, WordPage } from '#lib/types/backend.ts';
	import AddWord from './AddWord.svelte';

	interface Props {
		open: boolean;
		categories: Category[];
	}

	let { open = $bindable(), categories }: Props = $props();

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

<Modal {open} title="Add a word" look="open" onclose={close}>
	<div class="form">
		<AddWord
			{categories}
			{savedWords}
			action="?/addWord"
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

	/* Phones and tablets: every bit of the width goes to the form */
	@media (max-width: 1023px) {
		.form {
			--form-gap: 12px;

			margin: -6px -14px;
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
