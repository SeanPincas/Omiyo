<!-- "Which one do you mean?" The words that sound like what was typed, side by side. -->
<script lang="ts">
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import type { WordWriting } from './wordWriting.svelte.ts';

	interface Props {
		word: WordWriting;
		/** Whether the user already has this written word. */
		isSaved: (written: string) => boolean;
	}

	let { word, isSaved }: Props = $props();

	const id = $props.id();
</script>

<p {id} class="question">Which one do you mean?</p>
<div class="choices" role="group" aria-labelledby={id}>
	{#each word.suggestions as suggestion, place (place)}
		<button
			type="button"
			aria-pressed={word.choice === suggestion}
			onclick={() => word.pick(suggestion)}
		>
			{#if suggestion === 'no kanji'}
				<span class="kana" lang="ja">{word.kana}</span>
				{kanaToRomaji(word.kana)}, no kanji
			{:else}
				<span class="written" lang="ja" style:--letters={suggestion.written.length}>
					{suggestion.written}
				</span>
				{suggestion.meaning}
				{#if isSaved(suggestion.written)}<small>Saved</small>{/if}
			{/if}
		</button>
	{/each}
</div>

<style>
	.question {
		font-size: max(15px, calc(16 * var(--u, 1px)));
		font-weight: 600;
	}

	.choices {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(118px, 1fr));
		gap: 10px;
		margin-top: 4px;
	}

	button {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		min-height: calc(84 * var(--u, 1px));
		padding: var(--space-1) var(--space-2) var(--space-2);
		border: 1px solid var(--color-line);
		background: none;
		color: inherit;
		font: inherit;
		font-size: max(15px, calc(16 * var(--u, 1px)));
		line-height: 1.3;
		text-align: center;
		cursor: pointer;

		&:hover {
			border-color: var(--color-practice-edge);
			background-color: var(--color-practice-pointed);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}

		&[aria-pressed='true'] {
			border-color: var(--color-sun-red);
			background-color: var(--color-practice-pointed);
			box-shadow: inset 0 0 0 1px var(--color-sun-red);
		}
	}

	.written,
	.kana {
		display: grid;
		align-items: center;
		height: calc(46 * var(--u, 1px));
	}

	.written {
		font-size: min(calc(42 * var(--u, 1px)), 104px / var(--letters));
		font-weight: 300;
	}

	.kana {
		font-size: calc(24 * var(--u, 1px));
	}

	small {
		position: absolute;
		top: 4px;
		right: 7px;
		color: var(--color-sun-red);
		font-size: var(--text-small);
		font-weight: 600;
	}
</style>
