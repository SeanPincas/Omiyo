<!-- The end of the tutorial, over the Words page with the three new words. -->
<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { writingOf } from '#lib/features/words/wordText.ts';
	import type { Word } from '#lib/types/backend.ts';

	let { words, open, onclose }: { words: Word[]; open: boolean; onclose: () => void } = $props();
</script>

<Modal {open} title="Your journal has begun" {onclose}>
	<ul>
		{#each words as word (word.id)}
			<li>
				<span class="written"><Japanese text={writingOf(word)} /></span>
				<span class="meaning">{word.meaning}</span>
			</li>
		{/each}
	</ul>
	<div class="button"><Button onclick={onclose}>See my words</Button></div>
</Modal>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-3);
		margin: var(--space-2) 0 var(--space-5);
		padding: 0;
		list-style: none;
	}

	li {
		text-align: center;
		line-height: 1.35;
	}

	.written {
		display: block;
		font-size: clamp(36px, 12vw, 60px);
		font-weight: 300;
		line-height: 1.3;
	}

	.button {
		display: grid;
		justify-content: end;
	}
</style>
