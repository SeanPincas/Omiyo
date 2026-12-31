<!-- A word up close: its scroll, and beside it what was saved, the form to change it, or the
	question before it is deleted. The arrow keys go to the word before or after it. -->
<script lang="ts">
	import { tick } from 'svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { dictionary } from '../dictionaryFinder.ts';
	import WordScroll from '../WordScroll.svelte';
	import { kanaOf, writingOf } from '../wordText.ts';
	import { WordWriting } from '../wordWriting.svelte.ts';
	import DeleteWord from './DeleteWord.svelte';
	import EditWord from './EditWord.svelte';
	import WordDetails from './WordDetails.svelte';

	interface Props {
		/** The words on the page, in the order they are shown. */
		words: Word[];
		/** The ID of the open word. */
		open?: number;
		categories: Category[];
		timeZone: string;
	}

	let { words, open = $bindable(), categories, timeZone }: Props = $props();

	let doing = $state<'looking' | 'editing' | 'deleting'>('looking');
	/** Only while editing */
	let writing = $state.raw<WordWriting>();

	const place = $derived(words.findIndex(({ id }) => id === open));
	const word = $derived(words[place]);
	const previous = $derived(words[place - 1]);
	const next = $derived(place < 0 ? undefined : words[place + 1]);

	function look() {
		doing = 'looking';
		writing = undefined;
	}

	function close() {
		look();
		open = undefined;
	}

	function edit() {
		writing = WordWriting.of(word, dictionary);
		doing = 'editing';
	}

	/** Opens a word at once in its form */
	export async function editWord({ id }: Word) {
		open = id;
		await tick();
		edit();
	}

	function press(event: KeyboardEvent) {
		if (doing !== 'looking') return;
		const neighbor = { ArrowLeft: previous, ArrowRight: next }[event.key];
		if (neighbor) open = neighbor.id;
	}
</script>

<Modal open={!!word} title={word?.meaning ?? ''} look="open" onkeydown={press} onclose={close}>
	{#if word}
		<div class={['word', doing]}>
			<div class="scroll">
				<WordScroll
					written={writing ? writing.kanji || writing.kana : writingOf(word)}
					kana={writing ? writing.kana : kanaOf(word)}
				/>
			</div>
			{#if writing}
				<EditWord {word} {writing} {categories} ondone={look} />
			{:else if doing === 'deleting'}
				<DeleteWord {word} oncancel={look} ondeleted={close} />
			{:else}
				<WordDetails
					{word}
					category={categories.find(({ id }) => id === word.category_id)}
					{timeZone}
					onprevious={previous && (() => (open = previous.id))}
					onnext={next && (() => (open = next.id))}
					onedit={edit}
					ondelete={() => (doing = 'deleting')}
				/>
			{/if}
		</div>
	{/if}
</Modal>

<style>
	.word {
		--tall: clamp(270px, 42svh, 340px);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
	}

	.scroll {
		justify-self: center;
	}

	/* On a phone the form needs all the room */
	.editing .scroll {
		display: none;
	}

	@media (min-width: 768px) {
		.word {
			--tall: clamp(300px, min(100svh - 150px, 44vw), 500px);

			grid-template-columns: auto minmax(0, 1fr);
			gap: clamp(28px, 4vw, 52px);
			padding: 0 var(--space-3) var(--space-3) var(--space-2);
		}

		.editing .scroll {
			position: sticky;
			top: 0;
			display: block;
			align-self: start;
		}
	}

	@media (min-width: 768px) and (max-width: 1023px) {
		.word.editing {
			--tall: 300px;
		}
	}
</style>
