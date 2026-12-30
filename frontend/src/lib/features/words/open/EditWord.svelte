<!-- Changes a saved word. The scroll beside it follows along while typing. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { CategoryIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import LongTextField from '#lib/components/ui/LongTextField.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import { categoryChoices } from '#lib/features/categories/categoryChoices.ts';
	import type { Category, Word } from '#lib/types/backend.ts';
	import ExampleFields from '../ExampleFields.svelte';
	import { readNewWord, type WordProblems } from '../newWord.ts';
	import type { WordWriting } from '../wordWriting.svelte.ts';
	import WordWritingFields from '../WordWritingFields.svelte';

	interface Props {
		word: Word;
		/** How it is written, shared with the scroll. */
		writing: WordWriting;
		categories: Category[];
		/** Called when it is saved, or when nothing should change. */
		ondone: () => void;
	}

	let { word, writing, categories, ondone }: Props = $props();

	// The form starts with the saved word, and is made again for another one
	// svelte-ignore state_referenced_locally
	const saved = word;
	let category = $state<string | undefined>(String(saved.category_id));
	let japanese = $state(saved.example_sentence ?? '');
	let english = $state(saved.example_meaning ?? '');
	let notes = $state(saved.notes ?? '');
	let problems = $state.raw<WordProblems>({});
	let saving = $state(false);
</script>

<form
	method="POST"
	action="?/changeWord"
	{@attach enhance(({ formData, cancel }) => {
		const read = readNewWord(formData);
		problems = 'problems' in read ? read.problems : {};
		if ('problems' in read) return cancel();

		saving = true;
		return async ({ result, update }) => {
			if (result.type === 'success') {
				await update({ reset: false });
				toast.show('Changes saved');
				ondone();
			} else {
				toast.show(
					(result.type === 'failure' && (result.data?.message as string)) ||
						'The changes were not saved. Please try again.',
					'problem'
				);
			}
			saving = false;
		};
	})}
>
	<h3>Edit word</h3>
	<input type="hidden" name="id" value={saved.id} />
	<input type="hidden" name="kana" value={writing.kana} />
	<input type="hidden" name="kanji" value={writing.kanji} />

	<div class="writing">
		<WordWritingFields word={writing} sounds="romaji" soundError={problems.sound} />
	</div>
	<div class="pair">
		<TextField
			label="Meaning"
			name="meaning"
			maxlength={300}
			autocomplete="off"
			error={problems.meaning}
			bind:value={writing.meaning}
		/>
		<Dropdown
			label="Category"
			name="category"
			choices={categoryChoices(categories)}
			waitingIcon={CategoryIcon}
			error={problems.category}
			bind:value={category}
		/>
	</div>
	<ExampleFields
		bind:japanese
		bind:english
		knownWords={[{ written: writing.kanji, kana: writing.kana }]}
	/>
	<LongTextField label="Note" name="notes" rows={1} maxlength={2000} bind:value={notes} />

	<div class="buttons">
		<Button kind="secondary" onclick={ondone}>Cancel</Button>
		<Button type="submit" {saving}>{saving ? 'Saving' : 'Save changes'}</Button>
	</div>
</form>

<style>
	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 14px;
		min-width: 0;
	}

	h3 {
		font-size: 28px;
	}

	.writing,
	.pair {
		display: grid;
		gap: var(--space-4);

		@media (min-width: 640px) {
			grid-template-columns: 1fr 1fr;
		}
	}

	.buttons {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-3);
	}
</style>
