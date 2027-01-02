<!-- Asks once more, with the name of the word, before it is gone for good. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import type { Word } from '#lib/types/backend.ts';
	import { writingOf } from '../wordText.ts';

	let { word, oncancel, ondeleted }: { word: Word; oncancel: () => void; ondeleted: () => void } =
		$props();

	let deleting = $state(false);
</script>

<form
	class="washi-part"
	method="POST"
	action="?/deleteWord"
	{@attach enhance(() => {
		deleting = true;
		const written = writingOf(word);
		return async ({ result, update }) => {
			deleting = false;
			if (result.type === 'success') {
				ondeleted();
				toast.show(`Deleted ${written}`, 'normal');
				await update();
			} else {
				toast.show('The word was not deleted. Please try again.', 'problem');
			}
		};
	})}
>
	<h3>Delete <Japanese text={writingOf(word)} />?</h3>
	<p>“{word.meaning}”, its example and its note will be gone for good.</p>
	<input type="hidden" name="id" value={word.id} />
	<div class="buttons">
		<Button kind="secondary" onclick={oncancel}>Keep it</Button>
		<Button kind="delete" type="submit" saving={deleting}>
			{deleting ? 'Deleting' : 'Delete word'}
		</Button>
	</div>
</form>

<style>
	form {
		display: grid;
		align-content: center;
		gap: var(--space-4);
		min-width: 0;
		padding: 32px;

		@media (max-width: 767px) {
			padding: 0;
		}
	}

	h3 {
		padding-right: 40px; /* Room for the X */
		font-size: 32px;
		line-height: 1.2;

		@media (max-width: 767px) {
			font-size: 26px;
		}
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);

		/* Phones: two halves */
		@media (max-width: 767px) {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: var(--space-2);

			:global(.button) {
				padding-inline: 4px;
				white-space: nowrap;
			}
		}
	}
</style>
