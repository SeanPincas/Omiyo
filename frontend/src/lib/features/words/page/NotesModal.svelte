<!-- The note and the example of a word, opened from the table. From here they can be written too. -->
<script lang="ts">
	import { EditIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Word } from '#lib/types/backend.ts';
	import WordNotes from '../WordNotes.svelte';
	import WordTitle from '../WordTitle.svelte';
	import { hasNotes } from '../wordText.ts';

	let { word = $bindable(), onedit }: { word?: Word; onedit: (word: Word) => void } = $props();

	function edit(shown: Word) {
		word = undefined;
		onedit(shown);
	}
</script>

<Modal open={!!word} title="Notes and examples" phone="sheet" onclose={() => (word = undefined)}>
	{#if word}
		<div>
			<WordTitle {word} />
			{#if hasNotes(word)}<WordNotes {word} />{:else}<p>Nothing written yet.</p>{/if}
			<span>
				<Button small kind="secondary" icon={EditIcon} onclick={() => word && edit(word)}>
					{hasNotes(word) ? 'Edit' : 'Write something'}
				</Button>
			</span>
		</div>
	{/if}
</Modal>

<style>
	div {
		display: grid;
		gap: var(--space-4);
	}

	p {
		color: var(--color-faded-ink);
	}
</style>
