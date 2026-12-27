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
	import { finishKana, kanaToRomaji, typeKana } from '#lib/japanese/kana.ts';
	import { kanaLabels } from '#lib/japanese/practiceSquares.ts';
	import { FIRST_WORD, firstWords, problemWith } from './firstWord.ts';

	let word = $state(firstWords[0].kana);
	let box: HTMLInputElement;
	const problem = $derived(problemWith(word));

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth.userId);

	/** Only with a word that can be read. If not, they can fix it first. */
	function start(event: MouseEvent) {
		if (word.trim() && !problem) {
			sessionStorage.setItem(FIRST_WORD, finishKana(word));
			if (!signedIn) openSignIn('register')(event);
			return;
		}
		event.preventDefault();
		box.focus();
	}

	const samples = firstWords.map(({ kana, meaning }) => ({
		value: kana,
		text: kana,
		sound: kanaToRomaji(kana),
		lang: 'ja' as const,
		meaning: `${kana}, ${meaning}`
	}));

	function type(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		// A Japanese keyboard is still choosing
		if (event instanceof InputEvent && event.isComposing) {
			word = input.value;
			return;
		}
		const typed = typeKana(input.value, input.selectionStart ?? undefined);
		word = typed.text;
		if (input.value !== typed.text) {
			input.value = typed.text;
			input.setSelectionRange(typed.cursor, typed.cursor);
		}
	}
</script>

<div class="word-box">
	<h2 id="first-word" class="text-section">Start with one word you know.</h2>
	<p id="first-word-hint" class="hint">Type it in kana. Omiyo fills in the romaji.</p>

	<div class="box">
		<SquaresBox text={word} labels={problem ? [] : kanaLabels(word, 'romaji')}>
			<input
				bind:this={box}
				type="text"
				lang="ja"
				aria-label="A word in kana"
				aria-describedby="first-word-hint first-word-problem"
				autocomplete="off"
				autocapitalize="none"
				spellcheck="false"
				maxlength="100"
				value={word}
				oninput={type}
				oncompositionend={type}
				onblur={() => (word = finishKana(word))}
			/>
		</SquaresBox>
		<p id="first-word-problem" class="problem" role="status">{problem}</p>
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
		<Choices legend="Or try one of these" look="words" choices={samples} bind:value={word} />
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
		margin-top: var(--space-3);
		font-size: var(--text-lead);
		line-height: 1.5;
	}

	.box {
		display: grid;
		margin-top: var(--space-4);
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
			margin-bottom: var(--space-2);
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

		/* The button sits beside the paper, and the sounds stay under it. */
		.box {
			grid-template-columns: 1fr auto;
			column-gap: var(--space-3);
			margin-top: var(--space-5);
			text-align: left;
		}

		.start {
			grid-area: 1 / 2;
			margin: 0;
		}

		.samples :global(.choices-list) {
			justify-content: center;
			max-width: none;
		}
	}
</style>
