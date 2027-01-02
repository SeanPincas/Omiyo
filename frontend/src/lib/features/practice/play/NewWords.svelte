<!-- After a game: which of the words that Omiyo added are kept for later -->
<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import Button from '#lib/components/ui/Button.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import paper from '#lib/components/ui/artwork/scroll-paper.webp';
	import { keepForLater } from '#lib/features/toLearn/keepForLater.ts';
	import Check from './Check.svelte';
	import type { GameWord } from './dealWords.ts';

	interface Props {
		open: boolean;
		words: GameWord[];
		onclose: () => void;
		/** They are in the list for later now */
		onkept: () => void;
	}

	let { open, words, onclose, onkept }: Props = $props();

	const picked = new SvelteSet<GameWord>();
	let saving = $state(false);

	const pick = (word: GameWord) => (picked.has(word) ? picked.delete(word) : picked.add(word));

	async function keep() {
		saving = true;
		await keepForLater([...picked].flatMap(({ added }) => added ?? []));
		saving = false;
		picked.clear();
		onkept();
	}
</script>

<Modal {open} title="Keep any new words?" {onclose}>
	<p>Your own words were in the game too. These came from Omiyo.</p>
	<div class="cards" style:--paper="url({paper})">
		{#each words as word (word)}
			<button type="button" aria-pressed={picked.has(word)} onclick={() => pick(word)}>
				<span class="written" style:--letters={(word.added?.kanji ?? word.kana).length}>
					<Japanese text={word.added?.kanji ?? word.kana} />
				</span>
				<span>
					{#if word.added?.kanji}<span class="kana" lang="ja">{word.kana}</span>{/if}
					{word.sound}
				</span>
				<b>{word.meaning}</b>
				{#if picked.has(word)}<Check />{/if}
			</button>
		{/each}
	</div>
	<div class="buttons">
		<Button kind="secondary" onclick={onclose}>Not now</Button>
		<Button disabled={!picked.size} {saving} onclick={() => void keep()}>
			{picked.size ? `Keep ${picked.size} to learn` : 'Keep to learn'}
		</Button>
	</div>
</Modal>

<style>
	.cards {
		--u: 0.7px; /* For the check */

		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 14px 12px;
		margin: 18px 0 20px;
	}

	.cards > button {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 2px;
		min-width: 0;
		min-height: 150px;
		padding: 8px 2px;
		border: 1.5px solid var(--color-tile-line);
		border-radius: 14px;
		background: var(--paper) 0 0 / 360px;
		color: inherit;
		font: inherit;
		font-size: 16px;
		line-height: 1.3;
		cursor: pointer;
		overflow-wrap: anywhere;
		transition:
			border-color 200ms ease,
			box-shadow 200ms ease;

		&:hover {
			border-color: var(--color-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 4px;
		}

		&[aria-pressed='true'] {
			border-color: var(--color-sun-red);
			box-shadow: 0 0 0 2px var(--color-sun-red);
		}
	}

	.written {
		font-size: min(42px, 23vw / var(--letters), 126px / var(--letters));
		white-space: nowrap;
		font-weight: 300;
		line-height: 1.3;
	}

	b {
		font-size: 17px;
		font-weight: 600;
	}

	.buttons {
		display: flex;
		justify-content: center;
		gap: var(--space-3);

		@media (max-width: 479px) {
			display: grid;
			grid-template-columns: 1fr 1fr;

			:global(.button) {
				padding-inline: 4px;
				white-space: nowrap;
			}
		}
	}
</style>
