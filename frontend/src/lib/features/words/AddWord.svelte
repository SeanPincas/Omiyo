<!--
	The form of a word, on frosted glass, to add one or to change a saved one: choose the writing, type the sound, pick the word, and add what
	helps you remember it. What the writing does is in wordWriting.svelte.ts, and what is sent in
	newWord.ts.
-->
<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { CategoryIcon, SaveIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import SquaresBox from '#lib/components/ui/SquaresBox.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import { categoryChoices } from '#lib/features/categories/categoryChoices.ts';
	import CategoryModal from '#lib/features/categories/CategoryModal.svelte';
	import { toKatakana } from '#lib/japanese/kana.ts';
	import { hasKanji } from '#lib/japanese/scripts.ts';
	import { kanaLabels } from '#lib/japanese/practiceSquares.ts';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { nextStep, type AddWordStep } from './addWordStep.ts';
	import type { WordFinder } from './wordFinder.ts';
	import { takeWord } from './waitingWord.ts';
	import { dictionary } from './dictionaryFinder.ts';
	import { ExamplePair } from './examplePair.svelte.ts';
	import KanjiChoices from './KanjiChoices.svelte';
	import { readNewWord, type WordProblems } from './newWord.ts';
	import { translateHere } from './translator.ts';
	import WordExtras from './WordExtras.svelte';
	import type { KnownWord } from './wordFinder.ts';
	import { kanaOf, writingOf } from './wordText.ts';
	import { WordWriting } from './wordWriting.svelte.ts';
	import { keepWriting, lastWriting, type Writing } from './writing.ts';
	import WritingSeals from './WritingSeals.svelte';

	interface Props {
		categories: Category[];
		/** The user's newest words, to mark a kanji they already have. */
		savedWords: Word[];
		/** The address of the form action. */
		action: string;
		/** The one that saves a new category */
		categoryAction: string;
		/** Where the kanji choices come from. The tutorial has its own. */
		finder?: WordFinder;
		/** The writing to start with. Without it, the last one they used. */
		writing?: Writing;
		/** A saved word to change. The form starts with all of it filled in. */
		editing?: Word;
		/** Tells what the user can do next, for the tutorial. */
		onstep?: (step: AddWordStep) => void;
		/** The word is saved, and in the lists of the page */
		onsaved?: () => void;
	}

	let {
		categories,
		savedWords,
		action,
		categoryAction,
		finder = dictionary,
		writing,
		editing,
		onstep,
		onsaved
	}: Props = $props();

	const id = $props.id();

	// The form is made again for another word, so it only starts with these
	const saved = untrack(() => editing);
	let word = $state.raw(
		untrack(() =>
			saved ? WordWriting.of(saved, finder) : new WordWriting(finder, writing ?? 'hiragana')
		)
	);
	const form = $derived(word.writing as Writing);
	let category = $state(saved && String(saved.category_id));
	let addsCategory = $state(false);
	let example = $state.raw(
		new ExamplePair(translateHere, {
			japanese: saved?.example_sentence ?? '',
			english: saved?.example_meaning ?? ''
		})
	);
	let notes = $state(saved?.notes ?? '');
	let problems = $state.raw<WordProblems>({});
	let saving = $state(false);
	/** They typed the kanji themselves, so the field for it stays. */
	let byHand = $state(false);

	const typesKanji = $derived(
		form === 'kanji' && (byHand || word.result === 'not found' || word.result === 'failed')
	);
	/** The other kana, to compare while they look for a kanji */
	const inKatakana = $derived.by(() => {
		const katakana = toKatakana(word.kana);
		return form === 'kanji' && katakana !== word.kana && !/[a-z]/i.test(katakana) && katakana;
	});
	const soundsOfWords = $derived([
		{ written: word.kanji, kana: word.kana },
		...savedWords.map((other) => ({ written: other.kanji ?? '', kana: kanaOf(other) }))
	]);

	$effect(() =>
		onstep?.(
			nextStep({
				sound: word.kana,
				hasChoices: word.suggestions.length > 0,
				picked: !!word.choice,
				meaning: word.meaning,
				category
			})
		)
	);

	onMount(() => {
		if (saved) return;
		if (!writing) word.writeIn(lastWriting());
		const waiting = takeWord();
		if (waiting) word.startWith(waiting);
	});

	function writeIn(writing: Writing) {
		byHand = false;
		problems = {};
		if (!saved) keepWriting(writing);
		word.writeIn(writing);
	}

	/** In kana a word can look like another one, so there the meaning counts too. */
	const isSaved = ({ written, meaning }: KnownWord) =>
		savedWords.some(
			(other) =>
				other.id !== saved?.id &&
				writingOf(other) === written &&
				(hasKanji(written) || other.meaning === meaning)
		);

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

	/** The category they just added is the one they want for this word. The newest has the highest ID. */
	async function chooseAdded() {
		await tick();
		category = String(Math.max(...categories.map(({ id }) => id)));
		problems = { ...problems, category: undefined };
	}

	function startAgain() {
		word = new WordWriting(finder, form);
		example = new ExamplePair(translateHere);
		notes = '';
		problems = {};
		byHand = false;
	}
</script>

<form
	class="glass"
	method="POST"
	{action}
	{@attach enhance(({ formData, cancel }) => {
		const read = readNewWord(formData);
		problems = 'problems' in read ? read.problems : {};
		if ('problems' in read) return cancel();

		saving = true;
		const { kanji, kana, meaning } = word;
		return async ({ result, update }) => {
			if (result.type === 'success') {
				if (saved) {
					toast.show('Changes saved');
				} else {
					startAgain();
					toast.showWord('Saved', { written: kanji || kana, kana, meaning });
				}
				await update({ reset: false });
				onsaved?.();
			} else {
				toast.show(
					(result.type === 'failure' && (result.data?.message as string)) ||
						`The ${saved ? 'changes were' : 'word was'} not saved. Please try again.`,
					'problem'
				);
			}
			saving = false;
		};
	})}
>
	<div class="top">
		<h1>{saved ? 'Edit word' : 'Add a word'}</h1>
		<WritingSeals bind:value={() => form, (writing) => writeIn(writing)} />
	</div>
	<input type="hidden" name="writing" value={form} />
	{#if saved}<input type="hidden" name="id" value={saved.id} />{/if}

	<div class="sound">
		<Field id="{id}-sound" label="How it sounds" error={problems.sound}>
			{#snippet children(message)}
				<SquaresBox text={word.kana} labels={kanaLabels(word.kana, 'romaji')}>
					<input
						{...message}
						id="{id}-sound"
						class="kana"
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
		{#if inKatakana}
			<p class="in-katakana">
				<span class="kana" lang="ja">{inKatakana}</span> in katakana
			</p>
		{/if}
	</div>

	<div class="kanji">
		{#if typesKanji && !word.suggestions.length}
			<TextField
				label="Kanji"
				lang="ja"
				maxlength={100}
				autocomplete="off"
				hint={word.result === 'failed'
					? 'The dictionary is not available right now. You can still type the kanji.'
					: 'Omiyo knows no kanji for this. Type it, or choose Hiragana.'}
				error={problems.kanji}
				bind:value={() => word.kanji, (text) => ((byHand = true), word.typeKanji(text))}
			/>
		{:else}
			<KanjiChoices {word} {isSaved}>
				{#snippet hint()}
					{#if word.kana && word.result === 'failed'}
						The dictionary is not ready yet. You can still save it.
					{:else if word.kana && word.result === 'not found'}
						Omiyo does not know this word. You can still save it.
					{:else if form === 'kanji'}
						Type how it sounds, like <b>hashi</b>. Then pick the kanji.
					{:else}
						Type it in English letters, like <b>{form === 'hiragana' ? 'neko' : 'koohii'}</b>.
					{/if}
				{/snippet}
			</KanjiChoices>
			{#if problems.kanji}<p class="field-error">{problems.kanji}</p>{/if}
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
			choices={categoryChoices(categories)}
			waitingIcon={CategoryIcon}
			error={problems.category}
			addLabel="Add a category"
			onadd={() => (addsCategory = true)}
			bind:value={category}
		/>
	</div>

	<div class="end">
		<WordExtras bind:notes {example} knownWords={soundsOfWords} />
		<div class="save">
			<Button type="submit" icon={SaveIcon} {saving}>
				{saving ? 'Saving' : saved ? 'Save changes' : 'Save word'}
			</Button>
		</div>
	</div>
</form>

<!-- Outside the form, because it has its own -->
<CategoryModal
	editing={addsCategory ? 'new' : undefined}
	action={categoryAction}
	onclose={() => (addsCategory = false)}
	onadded={chooseAdded}
/>

<style>
	/* --u is set by the page around it, and makes the form follow the window. */
	form {
		--side: clamp(16px, 2.2vw, 44px);

		display: flex;
		flex-direction: column;
		/* One space between the groups and one around them all. Inside a group things stand closer. */
		gap: var(--form-gap, calc(16 * var(--u, 1px)));
		padding: var(--form-padding, calc(20 * var(--u, 1px))) var(--side);
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-3);
	}

	h1 {
		padding-top: calc(8 * var(--u, 1px));
		font-size: calc(33 * var(--u, 1px));
		line-height: 1.12;
	}

	/* Phones: the title in the middle, in the row of the X, and the three writings below it */
	@media (max-width: 767px) {
		.top {
			justify-content: center;
			row-gap: var(--form-gap, 8px);
		}

		h1 {
			width: 100%;
			padding: 0;
			text-align: center;
		}
	}

	@media (min-width: 768px) and (max-width: 1023px) {
		/* Beside the Stats tab in front of the card, and the X */
		.top {
			padding-inline: 32px 36px;
		}
	}

	.sound {
		position: relative;

		/* The title and the hint say the same, so only screen readers need this label */
		:global(.field-label) {
			position: absolute;
			clip-path: inset(50%);
		}
	}

	/* On the line with the sounds, at the end of the paper */
	.in-katakana {
		position: absolute;
		right: 0;
		bottom: 0;
		color: var(--color-faded-ink);
		font-size: var(--text-small);

		span {
			margin-right: 4px;
			font-size: calc(22 * var(--u, 1px));
			line-height: 1;
		}
	}

	/* Keeps the room of one row of choices, so the page does not jump while typing. In a high form the
	   choices get the height that is left, and the gaps stay small. */
	.kanji {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: calc(46 * var(--u, 1px) + 80px);

		/* Under the squares is already room for the sounds */
		@media (min-width: 1024px) {
			margin-top: calc(-8 * var(--u, 1px));
		}
	}

	/* Phones: each field in its own row */
	.pair {
		display: grid;
		gap: var(--space-3);

		@media (min-width: 768px) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-4);
		}
	}

	.end {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: var(--space-2);

		/* Note and Example beside each other, and the main action below them */
		@media (max-width: 479px) {
			grid-template-columns: 1fr;
		}

		/* All three buttons in one row */
		@media (max-width: 767px) {
			:global(.button) {
				padding-inline: 2px;
				font-size: 16px;
				white-space: nowrap;
			}
		}

		@media (max-width: 359px) {
			gap: 4px;

			:global(.button) {
				padding-inline: 0;
				font-size: 13px;
			}
		}
	}

	.save {
		display: grid;

		@media (min-width: 768px) {
			:global(.button) {
				min-width: 200px;
			}
		}
	}
</style>
