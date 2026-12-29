<!--
	"Start with one word you know." The sign-in popup opens over it, so the word is still here when the
	popup closes. The add-word form on Home picks it up from the browser's storage.
-->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import Choices from '#lib/components/ui/Choices.svelte';
	import SquaresBox from '#lib/components/ui/SquaresBox.svelte';
	import { openSignIn } from '#lib/features/auth/signInPopup.svelte.ts';
	import { kanaLabels } from '#lib/japanese/practiceSquares.ts';
	import { leaveWord } from '#lib/features/words/waitingWord.ts';
	import { writings } from '#lib/features/words/writing.ts';
	import { shortened } from './firstWord.ts';
	import { WordBoxState } from './wordBox.svelte.ts';

	const word = new WordBoxState();
	let box: HTMLInputElement;

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth.userId);

	/** Only with a word that can be read. If not, they can fix it first. */
	function start(event: MouseEvent) {
		if (word.word) {
			leaveWord(word.word);
			if (!signedIn) openSignIn('register')(event);
			return;
		}
		event.preventDefault();
		box.focus();
	}

	const choices = $derived(
		word.offered.map((offered, place) => ({
			...shortened(offered),
			value: offered.written,
			lang: 'ja' as const,
			own: word.own.includes(offered) && place === 0,
			meaning: `${offered.written}, ${offered.meaning ?? 'your word'}`
		}))
	);

	function type(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		// A Japanese keyboard is still choosing
		if (event instanceof InputEvent && event.isComposing) return word.keep(input.value);
		const { text, cursor } = word.type(input.value, input.selectionStart ?? undefined);
		if (input.value !== text) {
			input.value = text;
			input.setSelectionRange(cursor, cursor);
		}
	}
</script>

<div class="word-box">
	<h2 id="first-word" class="text-section">Start with one word you know.</h2>
	<p id="first-word-hint" class="hint">
		{word.writing === 'kanji'
			? 'Type how it sounds. Omiyo finds the kanji.'
			: 'Type it in kana. Omiyo fills in the romaji.'}
	</p>

	<div class="writings">
		<Choices
			legend="Write it in"
			choices={writings.map(({ value, text }) => ({ value, text }))}
			bind:value={word.writing}
		/>
	</div>

	<div class="box">
		<SquaresBox text={word.kana} labels={word.problem ? [] : kanaLabels(word.kana, 'romaji')}>
			<input
				bind:this={box}
				type="text"
				class="kana"
				lang="ja"
				aria-label="A word in kana"
				aria-describedby="first-word-hint first-word-problem"
				autocomplete="off"
				autocapitalize="none"
				spellcheck="false"
				maxlength="100"
				value={word.kana}
				oninput={type}
				oncompositionend={type}
				onblur={() => word.finish()}
			/>
		</SquaresBox>
		<p id="first-word-problem" class="problem" role="status">
			{word.problem ?? (word.unknown ? 'Omiyo does not know a kanji for this yet.' : '')}
		</p>
		<div class="start">
			{#if signedIn}
				<Button href={resolve('/(app)/home')} onclick={start}>Start with this word</Button>
			{:else}
				<Button href={resolve('/(public)/signin?register')} onclick={start}>
					Start with this word
				</Button>
			{/if}
		</div>
	</div>

	<div class="samples">
		<Choices
			legend="Or try one of these"
			look="words"
			{choices}
			bind:value={() => word.picked, (written) => word.pick(written ?? '')}
		/>
	</div>
</div>

<style>
	/* A soft mist, so the words stay easy to read on the water */
	.word-box {
		position: relative;
		isolation: isolate;

		&::before {
			content: '';
			position: absolute;
			z-index: -1;
			inset: -48px calc(-1 * var(--page-edge)) -24px;
			background: radial-gradient(
				closest-side,
				rgb(243 240 232 / 82%) 45%,
				rgb(243 240 232 / 50%) 75%,
				rgb(243 240 232 / 0%)
			);
		}
	}

	.hint {
		margin-top: var(--space-2);
		font-size: var(--text-lead);
		line-height: 1.5;
	}

	/* The three names say enough by themselves. Screen readers still get the question. */
	.writings {
		margin-top: var(--space-2);

		:global(legend) {
			position: absolute;
			clip-path: inset(50%);
		}

		:global(.choices-list) {
			gap: 0 var(--space-5);

			/* One row, on the smallest phone too */
			@media (max-width: 479px) {
				flex-wrap: nowrap;
				justify-content: space-between;
				gap: var(--space-1);
				font-size: clamp(15px, 4.4vw, 17px);
			}
		}

		:global(.choice) {
			min-height: 40px;

			@media (max-width: 479px) {
				min-height: 44px;
				gap: clamp(3px, 1.6vw, 8px);
			}
		}
	}

	.box {
		display: grid;
		margin-top: var(--space-1);
	}

	.problem {
		position: absolute;
		margin-top: 60px;
		font-size: var(--text-small);
	}

	.start {
		display: grid;
		margin-top: var(--space-2);
	}

	.samples {
		margin-top: var(--space-4);

		:global(legend) {
			color: var(--color-ink);
			margin-bottom: 2px;
		}

		/* Always one row, so the lake under it stays in place when a word is added. On phones it
		   moves sideways under a finger. The padding leaves room for the focus ring. */
		:global(.choices-list) {
			flex-wrap: nowrap;
			justify-content: safe center;
			max-width: none;
			margin-inline: calc(-1 * var(--page-edge));
			padding: 6px var(--page-edge);
			overflow-x: auto;
			scrollbar-width: none;
		}

		:global(.choice) {
			flex: none;
		}
	}

	@media (min-width: 768px) {
		.word-box {
			text-align: center;

			&::before {
				inset: -40px -90px -20px;
			}
		}

		.hint {
			margin-inline: auto;
		}

		.writings :global(.choices-list) {
			justify-content: center;
		}

		/* The button sits beside the paper, and the sounds stay under it. */
		.box {
			grid-template-columns: 1fr auto;
			column-gap: var(--space-3);
			margin-top: var(--space-2);
			text-align: left;
		}

		/* The boat is right under the words */
		.samples {
			margin-top: var(--space-1);
		}

		.start {
			grid-area: 1 / 2;
			margin: 0;
		}
	}

	@media (min-width: 1024px) {
		/* Wider than the paper, so five words fit */
		.samples {
			margin-inline: -90px;
		}
	}

	@media (max-width: 767px) {
		.samples :global(.choices-list) {
			justify-content: start;
		}
	}
</style>
