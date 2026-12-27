<!-- The add-word form: type the sound, pick the kanji, and add what helps you remember it.
	What the writing does is in wordWriting.svelte.ts, and what is sent in newWord.ts. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Choices from '#lib/components/ui/Choices.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import SquaresBox from '#lib/components/ui/SquaresBox.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import { kanaLabels } from '#lib/japanese/practiceSquares.ts';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { FIRST_WORD } from '#lib/features/landing/firstWord.ts';
	import ExampleFields from './ExampleFields.svelte';
	import KanjiChoices from './KanjiChoices.svelte';
	import { readNewWord, type WordProblems } from './newWord.ts';
	import { knownWords } from './sampleWords.ts';
	import { kanaOf } from './wordText.ts';
	import { WordWriting } from './wordWriting.svelte.ts';

	interface Props {
		categories: Category[];
		/** The user's newest words, to mark a kanji they already have. */
		savedWords: Word[];
		/** The address of the form action. */
		action: string;
	}

	let { categories, savedWords, action }: Props = $props();

	const id = $props.id();

	let word = $state.raw(new WordWriting(knownWords));
	let category = $state<string>();
	let extra = $state('example');
	let example = $state({ japanese: '', english: '' });
	let notes = $state('');
	let problems = $state.raw<WordProblems>({});
	let saving = $state(false);
	/** They typed the kanji themselves, so the field for it stays. */
	let byHand = $state(false);

	const typesKanji = $derived(byHand || word.result === 'not found' || word.result === 'failed');
	const soundsOfWords = $derived([
		{ written: word.kanji, kana: word.kana },
		...savedWords.map((saved) => ({ written: saved.kanji ?? '', kana: kanaOf(saved) }))
	]);

	$effect(() => {
		const first = sessionStorage.getItem(FIRST_WORD);
		sessionStorage.removeItem(FIRST_WORD);
		if (first) word.typeKana(first);
	});

	function type(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		byHand = false;
		// A Japanese keyboard is still choosing
		if (event instanceof InputEvent && event.isComposing) return word.keepKana(input.value);
		const { text, cursor } = word.typeKana(input.value, input.selectionStart ?? undefined);
		if (input.value !== text) {
			input.value = text;
			input.setSelectionRange(cursor, cursor);
		}
	}

	/** Enter would send the word before its kanji have been found. */
	function waitForKanji(event: KeyboardEvent) {
		if (event.key === 'Enter' && word.looking) event.preventDefault();
	}

	function startAgain() {
		word = new WordWriting(knownWords);
		example = { japanese: '', english: '' };
		notes = '';
		problems = {};
		byHand = false;
	}
</script>

<form
	method="POST"
	{action}
	{@attach enhance(({ formData, cancel }) => {
		const read = readNewWord(formData);
		problems = 'problems' in read ? read.problems : {};
		if ('problems' in read) return cancel();

		saving = true;
		const written = word.kanji || word.kana;
		return async ({ result, update }) => {
			if (result.type === 'success') {
				startAgain();
				toast.show(`Saved ${written}`);
				await update({ reset: false });
			} else {
				toast.show(
					(result.type === 'failure' && (result.data?.message as string)) ||
						'The word was not saved. Please try again.',
					'problem'
				);
			}
			saving = false;
		};
	})}
>
	<h1>Add a word</h1>

	<div class="sound">
		<Field id="{id}-sound" label="How it sounds" error={problems.sound}>
			{#snippet children(message)}
				<SquaresBox text={word.kana} labels={kanaLabels(word.kana, 'romaji')}>
					<input
						{...message}
						id="{id}-sound"
						name="kana"
						type="text"
						lang="ja"
						autocomplete="off"
						autocapitalize="none"
						spellcheck="false"
						maxlength="100"
						value={word.kana}
						oninput={type}
						oncompositionend={type}
						onkeydown={waitForKanji}
						onblur={() => word.finish()}
					/>
				</SquaresBox>
			{/snippet}
		</Field>
	</div>

	<div class="kanji">
		{#if word.suggestions.length}
			<KanjiChoices
				{word}
				isSaved={(written) => savedWords.some(({ kanji }) => kanji === written)}
			/>
		{:else if typesKanji}
			<TextField
				label="Kanji"
				note="if it has one"
				lang="ja"
				maxlength={100}
				autocomplete="off"
				hint="Omiyo does not know this word yet. You can still save it."
				bind:value={() => word.kanji, (text) => ((byHand = true), word.typeKanji(text))}
			/>
		{:else}
			<p class="hint">
				Type in kana, or in English letters like <b>hashi</b>. Then pick the kanji.
			</p>
		{/if}
		<input type="hidden" name="kanji" value={word.kanji} />
	</div>

	<div class="pair">
		<TextField
			label="Meaning"
			name="meaning"
			maxlength={300}
			autocomplete="off"
			error={problems.meaning}
			bind:value={word.meaning}
		/>
		<Dropdown
			label="Category"
			name="category"
			choices={categories.map(({ id, name }) => ({ value: String(id), text: name }))}
			error={problems.category}
			bind:value={category}
		/>
	</div>

	<div class="end">
		<div class="extra">
			<Choices
				legend="Add an example or a note"
				look="words"
				choices={[
					{ value: 'example', text: 'Example' },
					{ value: 'note', text: 'Note' }
				]}
				bind:value={extra}
			/>
			<!-- Both are sent, so switching between them loses nothing -->
			<div hidden={extra !== 'example'}>
				<ExampleFields
					bind:japanese={example.japanese}
					bind:english={example.english}
					knownWords={soundsOfWords}
				/>
			</div>
			<div hidden={extra !== 'note'}>
				<div class="field-box note">
					<textarea
						name="notes"
						aria-label="Note"
						placeholder="Anything that helps you remember it"
						maxlength="2000"
						bind:value={notes}></textarea>
				</div>
			</div>
		</div>

		<div class="save">
			<Button type="submit" {saving}>{saving ? 'Saving' : 'Save word'}</Button>
		</div>
	</div>
</form>

<style>
	/* A sheet of practice paper, the only big box on the page. --u is set by the page around it, and
	   makes the sheet follow the window. */
	form {
		--sheet: #fffefb;

		display: flex;
		flex-direction: column;
		gap: calc(10 * var(--u, 1px));
		padding: calc(20 * var(--u, 1px)) clamp(16px, 2.2vw, 48px);
		border: 1.5px solid var(--color-practice-edge);
		background-color: var(--sheet);
		box-shadow:
			inset 0 0 0 5px var(--sheet),
			inset 0 0 0 6px var(--color-practice-line-pale),
			0 18px 44px rgb(42 28 11 / 13%);
	}

	h1 {
		font-size: calc(33 * var(--u, 1px));
		line-height: 1.12;
	}

	/* Keeps the room of one row of choices, so the page does not jump while typing */
	.kanji {
		min-height: calc(114 * var(--u, 1px));
	}

	/* The title and the hint say the same, so only screen readers need this label */
	.sound :global(.field-label) {
		position: absolute;
		clip-path: inset(50%);
	}

	.hint {
		padding-top: var(--space-2);
		color: var(--color-faded-ink);
	}

	.pair {
		display: grid;
		gap: var(--space-4);

		@media (min-width: 768px) {
			grid-template-columns: 1fr 1fr;
		}
	}

	/* On a wide paper the button stands beside the last field */
	.end {
		flex: 1;
		display: grid;
		gap: calc(10 * var(--u, 1px));

		@media (min-width: 1400px) {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--space-5);
		}
	}

	.extra {
		display: grid;
		grid-template-rows: auto 1fr;
		gap: calc(8 * var(--u, 1px));

		:global(.choice) {
			height: 42px;
		}

		/* The buttons say enough by themselves. Screen readers still get the question. */
		:global(legend) {
			position: absolute;
			clip-path: inset(50%);
		}

		> div:not([hidden]) {
			display: grid;
		}
	}

	.note {
		min-height: calc(76 * var(--u, 1px));
		padding-block: 10px;

		textarea {
			resize: none;
		}
	}

	.save {
		display: grid;
		align-content: end;
		justify-content: end;

		:global(.button) {
			min-width: 200px;
		}

		@media (max-width: 479px) {
			justify-content: stretch;
		}
	}
</style>
