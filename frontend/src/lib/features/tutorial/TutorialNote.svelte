<!--
	The note that leads through the add-word form. On a wide window it hangs beside the part that is
	next, and on a small one it lies above the form.
-->
<script lang="ts">
	import FadingInk from '#lib/components/ui/FadingInk.svelte';
	import type { AddWordStep } from '#lib/features/words/addWordStep.ts';
	import { besideStep } from './besideStep.ts';
	import { guide } from './guide.ts';
	import type { Tutorial } from './tutorial.svelte.ts';
	import TutorialWord from './TutorialWord.svelte';

	interface Props {
		tutorial: Tutorial;
		step: AddWordStep;
		/** The element with the form */
		form: HTMLElement;
	}

	let { tutorial, step, form }: Props = $props();

	const place = $derived(Math.min(tutorial.place, tutorial.words.length - 1));
</script>

<aside aria-label="Tutorial" {@attach besideStep(form, step)}>
	<FadingInk written={tutorial.word}>
		<TutorialWord word={tutorial.word} {place} of={tutorial.words.length} />
	</FadingInk>
	<p class="next" role="status">{guide(place, step, tutorial.word)}</p>
	<button type="button" onclick={() => void tutorial.skip()}>Skip</button>
</aside>

<style>
	aside {
		--tutorial-square: 62px;

		display: grid;
		gap: var(--space-2);
		margin-bottom: var(--space-3);
		padding: var(--space-3) var(--space-4);
		border-left: 4px solid var(--color-sun-red);
		background-color: var(--color-paper);
		box-shadow: var(--shadow-floating);

		/* The word fills the note, so its place is in the corner */
		:global(.ink) {
			place-content: stretch;
			justify-items: stretch;
		}
	}

	.next {
		font-family: var(--font-english), var(--font-japanese); /* It can name a character */
		font-weight: 600;
		line-height: 1.35;
		text-align: center;
	}

	button {
		justify-self: center;
		min-height: 36px;
		padding: 0 var(--space-3);
		border: 0;
		background: none;
		color: var(--color-faded-ink);
		font: inherit;
		text-decoration: underline;
		text-underline-offset: 4px;
		cursor: pointer;

		&:hover {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
		}
	}

	/* In the free column left of the form. It glides to the part that is next. */
	@media (min-width: 1200px) {
		aside {
			--tutorial-square: calc(56 * var(--u, 1px));

			position: absolute;
			top: 0;
			right: calc(100% + 18px);
			width: calc(218 * var(--u, 1px));
			margin: 0;
			border-right: 4px solid var(--color-sun-red);
			border-left: 0;
			transform: translateY(var(--beside, 0));
			transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		aside {
			transition: none;
		}
	}
</style>
