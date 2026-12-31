<!-- Moves a word from the To learn list into the journal. The backend takes it off the list by itself. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { CategoryIcon, SaveIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import LongTextField from '#lib/components/ui/LongTextField.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import { categoryChoices } from '#lib/features/categories/categoryChoices.ts';
	import { readNewWord, type WordProblems } from '#lib/features/words/newWord.ts';
	import WordTitle from '#lib/features/words/WordTitle.svelte';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Category, ToLearnWord } from '#lib/types/backend.ts';

	interface Props {
		word: ToLearnWord;
		categories: Category[];
		onclose: () => void;
	}

	let { word, categories, onclose }: Props = $props();

	// The form is made for one word, and closes before the word leaves the list
	// svelte-ignore state_referenced_locally
	const added = word;
	const kana = kanaOf(added);
	let category = $state(added.category_id ? String(added.category_id) : undefined);
	let problems = $state.raw<WordProblems>({});
	let saving = $state(false);
</script>

<form
	method="POST"
	action="?/addWord"
	{@attach enhance(({ formData, cancel }) => {
		const read = readNewWord(formData);
		problems = 'problems' in read ? read.problems : {};
		if ('problems' in read) return cancel();

		saving = true;
		return async ({ result, update }) => {
			if (result.type === 'success') {
				onclose();
				toast.showWord('Saved', { written: writingOf(added), kana, meaning: read.word.meaning });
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
	<WordTitle word={added} />
	<input type="hidden" name="kana" value={kana} />
	<input type="hidden" name="kanji" value={added.kanji ?? ''} />
	<TextField
		label="Meaning"
		name="meaning"
		value={added.meaning}
		maxlength={300}
		autocomplete="off"
		error={problems.meaning}
	/>
	<Dropdown
		label="Category"
		name="category"
		choices={categoryChoices(categories)}
		waitingIcon={CategoryIcon}
		error={problems.category}
		bind:value={category}
	/>
	<LongTextField label="Note" name="notes" rows={1} maxlength={2000} />
	<div class="buttons">
		<Button kind="secondary" onclick={onclose}>Cancel</Button>
		<Button type="submit" icon={SaveIcon} {saving}>{saving ? 'Saving' : 'Save word'}</Button>
	</div>
</form>

<style>
	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.buttons {
		display: grid;
		grid-template-columns: auto auto;
		justify-content: end;
		gap: var(--space-3);

		:global(.button) {
			text-wrap: nowrap;
		}

		@media (max-width: 479px) {
			grid-template-columns: auto 1fr;
			justify-content: stretch;
		}
	}
</style>
