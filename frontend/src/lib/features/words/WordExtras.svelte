<!--
	A note or an example for the word. Each button opens a small dialog, and what was written shows in one
	line above the buttons. Put it inside the form: the texts are sent along with it.
-->
<script lang="ts">
	import { ExampleIcon, NoteIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import LongTextField from '#lib/components/ui/LongTextField.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { ExamplePair } from './examplePair.svelte.ts';
	import { exampleSound } from './exampleSound.ts';

	interface Props {
		notes: string;
		example: ExamplePair;
		/** Written forms and their kana, to show how the sentence sounds. */
		knownWords: { written: string; kana: string }[];
	}

	let { notes = $bindable(), example, knownWords }: Props = $props();

	let open = $state<'note' | 'example'>();
	const close = () => (open = undefined);

	const sound = $derived(exampleSound(example.japanese, knownWords)?.romaji);
	const machine = 'Translated by your browser. It can be wrong, so check it.';
</script>

<div class="extras">
	{#if example.japanese || example.english}
		<button type="button" class="added" onclick={() => (open = 'example')}>
			<b>Example</b>
			{#if example.japanese}<span lang="ja">{example.japanese}</span>{/if}
			{example.english}
		</button>
	{/if}
	{#if notes}
		<button type="button" class="added" onclick={() => (open = 'note')}><b>Note</b> {notes}</button>
	{/if}
	<div class="buttons">
		<Button kind="secondary" icon={NoteIcon} onclick={() => (open = 'note')}>Note</Button>
		<Button kind="secondary" icon={ExampleIcon} onclick={() => (open = 'example')}>Example</Button>
	</div>
	<input type="hidden" name="notes" value={notes} />
	<input type="hidden" name="example" value={example.japanese} />
	<input type="hidden" name="exampleMeaning" value={example.english} />
</div>

<Modal open={open === 'note'} title="Note" onclose={close}>
	<div class="fields">
		<LongTextField
			label="Anything that helps you remember it"
			maxlength={2000}
			rows={5}
			bind:value={notes}
		/>
	</div>
	<div class="done"><Button onclick={close}>Done</Button></div>
</Modal>

<Modal open={open === 'example'} title="Example" onclose={close}>
	<div class="fields">
		<LongTextField
			label="Japanese sentence"
			lang="ja"
			maxlength={500}
			rows={2}
			hint={example.translated === 'japanese' ? machine : sound}
			bind:value={() => example.japanese, (text) => (example.japanese = text)}
		/>
		<LongTextField
			label="English sentence"
			maxlength={500}
			rows={2}
			hint={example.translated === 'english' ? machine : undefined}
			bind:value={() => example.english, (text) => (example.english = text)}
		/>
	</div>
	<div class="done"><Button onclick={close}>Done</Button></div>
</Modal>

<style>
	.extras {
		display: grid;
		gap: var(--space-2);
		align-content: end;
		min-width: 0;
	}

	.buttons {
		display: flex;
		gap: var(--space-2);

		@media (max-width: 479px) {
			display: grid;
			grid-template-columns: 1fr 1fr;
		}
	}

	/* One line. The dialog shows all of it. */
	.added {
		overflow: hidden;
		padding: 2px 0;
		border: 0;
		background: none;
		color: var(--color-soft-ink);
		font: inherit;
		font-size: var(--text-small);
		text-align: left;
		text-overflow: ellipsis;
		white-space: nowrap;
		cursor: pointer;

		b {
			margin-right: var(--space-2);
			color: var(--color-ink);
			font-weight: 600;
		}

		&:hover b {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
		}
	}

	.fields {
		display: grid;
		gap: var(--space-4);
	}

	.done {
		display: grid;
		justify-content: end;
		margin-top: var(--space-5);
	}
</style>
