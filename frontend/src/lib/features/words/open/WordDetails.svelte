<!-- What the user saved about a word. Parts that were left empty are left out. -->
<script lang="ts">
	import { BackIcon, DeleteIcon, EditIcon, NextIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { exampleSound } from '../exampleSound.ts';
	import { dateAdded } from '../wordGroups.ts';
	import { kanaOf, writingOf } from '../wordText.ts';

	interface Props {
		word: Word;
		category?: Category;
		timeZone: string;
		/** Without a neighbor, its button waits. */
		onprevious?: () => void;
		onnext?: () => void;
		onedit: () => void;
		ondelete: () => void;
	}

	let { word, category, timeZone, onprevious, onnext, onedit, ondelete }: Props = $props();

	const sound = $derived(
		exampleSound(word.example_sentence ?? '', [{ written: writingOf(word), kana: kanaOf(word) }])
	);
</script>

<div class="details">
	<h3 class="meaning">{word.meaning}</h3>
	<p class={['reading', !word.kanji && 'no-kanji']}><Reading of={kanaOf(word)} dash /></p>

	{#if word.example_sentence || word.example_meaning}
		<div class="example">
			{#if word.example_sentence}
				<p class="japanese" lang="ja"><Japanese text={word.example_sentence} /></p>
			{/if}
			{#if sound}
				<p class="sound"><span class="kana" lang="ja">{sound.kana}</span> — {sound.romaji}</p>
			{/if}
			{#if word.example_meaning}<p>{word.example_meaning}</p>{/if}
		</div>
	{/if}
	{#if word.notes}<p class="note">{word.notes}</p>{/if}

	<p class="about">
		{#if category}
			<span><Icon icon={categoryIcon(category.icon)} size={20} />{category.name}</span>
		{/if}
		<span>Added {dateAdded(word, timeZone)}</span>
	</p>

	<div class="buttons">
		<Button small kind="secondary" icon={EditIcon} onclick={onedit}>Edit</Button>
		<Button small kind="delete" icon={DeleteIcon} onclick={ondelete}>Delete</Button>
		<span class="neighbors">
			<IconButton
				icon={BackIcon}
				label="Previous word"
				disabled={!onprevious}
				onclick={onprevious}
			/>
			<IconButton icon={NextIcon} label="Next word" disabled={!onnext} onclick={onnext} />
		</span>
	</div>
</div>

<style>
	.details {
		display: grid;
		align-content: center;
		gap: var(--space-4);
		min-width: 0;
		overflow-wrap: anywhere;
	}

	h3 {
		padding-right: 40px; /* Room for the X */
		font-size: clamp(30px, 4.4vw, 46px);
		line-height: 1.12;
	}

	.reading {
		margin-top: -8px;
		font-size: 21px;
	}

	.example {
		padding-top: var(--space-4);
		border-top: 1px solid var(--color-tile-line);
	}

	.note {
		padding-left: var(--space-4);
		border-left: 2px solid var(--color-sun-red);
		white-space: pre-line;
	}

	.about {
		display: flex;
		flex-wrap: wrap;
		gap: 4px var(--space-5);
		color: var(--color-faded-ink);

		span {
			display: flex;
			align-items: center;
			gap: 8px;
		}
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		margin-top: var(--space-2);
	}

	.neighbors {
		display: flex;
		gap: var(--space-2);
		margin-left: auto;
	}
</style>
