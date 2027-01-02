<!-- A word up close, in a box of washi: the word itself, and beside it what was saved, or the question before it is
	deleted. To change it, the add-word form takes its place. The arrow keys go to the word before or after it. -->
<script lang="ts">
	import { tick } from 'svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { writingOf } from '../wordText.ts';
	import AddWordModal from '../AddWordModal.svelte';
	import DeleteWord from './DeleteWord.svelte';
	import LargeWord from './LargeWord.svelte';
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

	const place = $derived(words.findIndex(({ id }) => id === open));
	const word = $derived(words[place]);
	const previous = $derived(words[place - 1]);
	const next = $derived(place < 0 ? undefined : words[place + 1]);

	const look = () => (doing = 'looking');

	function close() {
		look();
		open = undefined;
	}

	const edit = () => (doing = 'editing');

	/** Opens a word at once in its form */
	export async function editWord({ id }: Word) {
		open = id;
		await tick();
		edit();
	}

	function press(event: KeyboardEvent) {
		if (doing !== 'looking') return;
		const neighbor = { ArrowLeft: previous, ArrowRight: next }[event.key];
		if (!neighbor) return;
		event.preventDefault();
		open = neighbor.id;
	}
</script>

<Modal
	open={!!word && doing !== 'editing'}
	title={word?.meaning ?? ''}
	look="washi"
	phone={doing === 'deleting' ? 'center' : 'sheet'}
	onkeydown={press}
	onclose={() => doing !== 'editing' && close()}
>
	{#if word}
		<div class={['word', { asking: doing === 'deleting' }]}>
			<div class="large">
				<LargeWord written={writingOf(word)} />
			</div>
			{#if doing === 'deleting'}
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

<!-- Closing it, saved or not, goes back to the word -->
<AddWordModal
	bind:open={() => !!word && doing === 'editing', (isOpen) => !isOpen && look()}
	{categories}
	editing={word}
/>

<style>
	.word {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 12px;
	}

	.large {
		display: grid;
		margin-top: 32px; /* Below the X */
	}

	/* Phones: the question names the word itself, so it stays short */
	@media (max-width: 767px) {
		.asking .large {
			display: none;
		}
	}

	@media (min-width: 768px) {
		.word {
			grid-template-columns: minmax(0, 45fr) minmax(0, 55fr);
			min-height: clamp(380px, 100svh - 170px, 530px);
		}

		.large {
			margin: 0;
		}
	}
</style>
