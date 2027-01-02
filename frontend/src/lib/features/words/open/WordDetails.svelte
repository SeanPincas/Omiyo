<!-- What the user saved about a word. Parts that were left empty are left out. -->
<script lang="ts">
	import { BackIcon, DeleteIcon, EditIcon, NextIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { dateAdded } from '../wordGroups.ts';
	import WordNotes from '../WordNotes.svelte';
	import { hasNotes } from '../wordText.ts';
	import SoundByKana from './SoundByKana.svelte';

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
</script>

<div class="details">
	<div class="washi-part meaning-part">
		<h3 class="meaning">{word.meaning}</h3>
		<p class="about">
			{#if category}
				<span><Icon icon={categoryIcon(category.icon)} size={20} />{category.name}</span>
			{/if}
			<span>Added {dateAdded(word, timeZone)}</span>
		</p>
	</div>
	<div class="washi-part sound"><SoundByKana {word} /></div>
	{#if hasNotes(word)}<div class="washi-part notes"><WordNotes {word} /></div>{/if}

	<div class="buttons">
		<Button small icon={EditIcon} onclick={onedit}>Edit</Button>
		<Button small kind="remove" icon={DeleteIcon} onclick={ondelete}>Delete</Button>
		<span class="neighbors">
			<IconButton
				round
				icon={BackIcon}
				label="Previous word"
				disabled={!onprevious}
				onclick={onprevious}
			/>
			<IconButton round icon={NextIcon} label="Next word" disabled={!onnext} onclick={onnext} />
		</span>
	</div>
</div>

<style>
	.details {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
		overflow-wrap: anywhere;

		> .washi-part {
			padding: 20px 26px;

			/* The last compartment takes the height that is left */
			&:nth-last-child(2) {
				flex: 1;
			}
		}
	}

	.details > .meaning-part {
		padding-right: 70px; /* Room for the X */
	}

	h3 {
		font-size: clamp(30px, 4vw, 44px);
		line-height: 1.12;
	}

	.about {
		display: flex;
		flex-wrap: wrap;
		gap: 4px var(--space-5);
		margin-top: 8px;
		color: var(--color-faded-ink);

		span {
			display: flex;
			align-items: center;
			gap: 8px;
		}
	}

	.notes {
		display: grid;
		align-content: start;
		gap: var(--space-4);

		/* The compartment is its own border */
		> :global(.example) {
			padding-top: 0;
			border-top: 0;
		}
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		padding: 2px 4px;
	}

	.neighbors {
		display: flex;
		gap: var(--space-2);
		margin-left: auto;
	}

	/* One sheet, read from top to bottom: the word, its sound, its meaning, and what was written about it */
	@media (max-width: 767px) {
		.details {
			gap: 14px;
			text-align: center;

			> .washi-part {
				flex: none;
				padding: 0;
			}
		}

		.sound {
			order: -1;

			> :global(*) {
				justify-content: center;
			}
		}

		h3 {
			font-size: 32px;
		}

		.about {
			justify-content: center;
			margin-top: 6px;
		}

		.details > .notes {
			gap: 12px;
			padding-top: 16px;
			border-top: 1px solid var(--color-line);
			text-align: left;
		}

		.buttons {
			gap: 6px;
			margin-top: 6px;
			padding: 0;
		}
	}
</style>
