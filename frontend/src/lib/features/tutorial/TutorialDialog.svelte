<!-- The start of the tutorial: what to learn first, then the first word. -->
<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Checkbox from '#lib/components/ui/Checkbox.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Tutorial } from './tutorial.svelte.ts';
	import { PAUSE_HOURS } from './tutorialPause.ts';
	import TutorialWord from './TutorialWord.svelte';
	import { writings } from '#lib/features/words/writing.ts';

	let { tutorial }: { tutorial: Tutorial } = $props();

	const choosing = $derived(tutorial.stage === 'choosing');
	const open = $derived(choosing || tutorial.stage === 'first word');

	const title = $derived.by(() => {
		if (choosing) return 'What do you want to learn first?';
		// They closed it before, with a word or two saved
		if (tutorial.place > 0) return 'Let’s go on with:';
		return 'Let’s get started with these 3 words, starting with:';
	});

	let pause = $state(false);

	/** The dialog also closes when the first word is started, and then the tutorial goes on */
	function close() {
		if (open) tutorial.close({ pause });
	}
</script>

{#snippet dontShow()}
	<Checkbox bind:checked={pause}>Don’t show again for {PAUSE_HOURS} hours</Checkbox>
{/snippet}

<Modal {open} {title} onclose={close}>
	{#if choosing}
		<!-- Takes the focus, so none of the three looks chosen -->
		<!-- svelte-ignore a11y_autofocus -->
		<div class="writings" role="group" tabindex="-1" autofocus>
			{#each writings as { value, text, sign } (value)}
				<button type="button" onclick={() => tutorial.choose(value)}>
					<span class="sign" lang="ja" aria-hidden="true">{sign}</span>
					{text}
				</button>
			{/each}
		</div>
		<div class="buttons">
			{@render dontShow()}
			<Button kind="secondary" onclick={close}>Close</Button>
		</div>
	{:else}
		<div class="word">
			<TutorialWord
				word={tutorial.word}
				place={Math.min(tutorial.place, 2)}
				of={tutorial.words.length}
			/>
		</div>
		<div class="buttons late">
			<Button kind="secondary" onclick={close}>Close</Button>
			<Button onclick={() => tutorial.start()}>Save this word</Button>
		</div>
		<div class="late">{@render dontShow()}</div>
	{/if}
</Modal>

<style>
	.writings {
		outline: none;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-3);
	}

	button {
		display: grid;
		justify-items: center;
		gap: var(--space-2);
		padding: var(--space-4) 4px;
		border: 1px solid var(--color-practice-edge);
		background-color: var(--color-practice-paper);
		color: inherit;
		font: inherit;
		font-weight: 600;
		cursor: pointer;

		&:hover {
			border-color: var(--color-sun-red);
			background-color: var(--color-practice-pointed);
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	.sign {
		font-size: clamp(52px, 17vw, 84px);
		font-weight: 300;
		line-height: 1.15;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		margin-top: var(--space-5);
	}

	/* On phones the main button is on top, and the checkbox is last */
	@media (max-width: 479px) {
		.buttons {
			flex-wrap: wrap-reverse;

			:global(.button) {
				flex: 1 1 100%;
			}
		}
	}

	/* The sentence first, then the word, then the buttons */
	.word {
		animation: reveal 700ms 700ms ease-out both;
	}

	.late {
		animation: reveal 500ms 1500ms ease-out both;
	}

	@keyframes reveal {
		from {
			opacity: 0;
			filter: blur(6px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.word,
		.late {
			animation: none;
		}
	}
</style>
