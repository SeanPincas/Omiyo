<!--
	"Which one do you mean?" The words that sound like what was typed, five at a time. The arrows stand
	in the padding of the form, which is --side wide, so the words keep all of the room. Without words the
	five boxes stay, empty, with the `hint` above them.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { LeftIcon, RightIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import type { KnownWord } from './wordFinder.ts';
	import type { WordWriting } from './wordWriting.svelte.ts';

	interface Props {
		word: WordWriting;
		/** Whether the user already has this word. */
		isSaved: (word: KnownWord) => boolean;
		/** What to do, or what went wrong, while there are no words to pick */
		hint: Snippet;
	}

	let { word, isSaved, hint }: Props = $props();

	const id = $props.id();

	const ON_A_PAGE = 5;
	const pages = $derived(Math.ceil(word.suggestions.length / ON_A_PAGE));
	/** Starts at the picked word, or at the first page for new words */
	let page = $derived(
		word.choice ? Math.max(0, Math.floor(word.suggestions.indexOf(word.choice) / ON_A_PAGE)) : 0
	);
	const empty = $derived(
		ON_A_PAGE - Math.min(ON_A_PAGE, word.suggestions.length - page * ON_A_PAGE)
	);
	const shown = $derived(word.suggestions.slice(page * ON_A_PAGE, (page + 1) * ON_A_PAGE));
	let turned = $state(1);

	function turn(by: 1 | -1) {
		turned = by;
		page += by;
	}

	/** Long meanings get smaller letters, so every box stays the same size */
	const sizeOf = (meaning: string) =>
		meaning.length > 42 ? 'very-long' : meaning.length > 12 ? 'long' : undefined;
</script>

<div class="top">
	<p {id} class={{ question: word.suggestions.length }} aria-live="polite">
		{#if word.suggestions.length}Which one do you mean?{:else}{@render hint()}{/if}
	</p>
	{#if pages > 1}<span class="count" aria-live="polite">{page + 1} / {pages}</span>{/if}
</div>
<div class="row">
	<button
		type="button"
		class="turn"
		aria-label="Words before"
		disabled={page === 0}
		onclick={() => turn(-1)}
	>
		<Icon icon={LeftIcon} size={22} />
	</button>
	{#key page}
		<div class="choices" role="group" aria-labelledby={id} style:--turned={turned}>
			{#each shown as suggestion, place (place)}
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
							<Japanese text={suggestion.written} />
						</span>
						<span class={['meaning', sizeOf(suggestion.meaning)]} title={suggestion.meaning}>
							{suggestion.meaning}
						</span>
						{#if isSaved(suggestion)}<small>Saved</small>{/if}
					{/if}
				</button>
			{/each}
			{#each { length: empty }, place (place)}
				<span class="empty" style:--at={shown.length + place}></span>
			{/each}
		</div>
	{/key}
	<button
		type="button"
		class="turn next"
		aria-label="More words"
		disabled={page >= pages - 1}
		onclick={() => turn(1)}
	>
		<Icon icon={RightIcon} size={22} />
	</button>
</div>

<style>
	.top p {
		min-height: 24px;
		color: var(--color-faded-ink);
	}

	.top .question {
		color: inherit;
		font-size: max(15px, calc(16 * var(--u, 1px)));
		font-weight: 600;
	}

	.top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	.count {
		color: var(--color-faded-ink);
		font-size: var(--text-small);
	}

	.row {
		flex: 1;
		display: grid;
		position: relative;
		margin-top: var(--space-2); /* As between a label and its field */
	}

	.choices {
		display: grid;
		gap: 8px;
		animation: turn 180ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@keyframes turn {
		from {
			opacity: 0;
			transform: translateX(calc(var(--turned) * 14px));
		}
	}

	/* Phones: one row that can be pushed sideways, with three words in sight */
	@media (max-width: 767px) {
		.choices {
			grid-auto-columns: calc((100% - 16px) / 3);
			grid-auto-flow: column;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scrollbar-width: none;

			> * {
				scroll-snap-align: start;
			}
		}
	}

	/* Phones have no room at the sides, so there the arrows stand above the words */
	.turn {
		position: absolute;
		right: 40px;
		bottom: 100%;
		display: grid;
		place-items: center;
		width: 40px;
		height: 36px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-sun-red);
		cursor: pointer;

		&:hover:enabled {
			color: var(--color-sun-red-dark);
		}

		&:disabled {
			color: var(--color-line);
			cursor: default;
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: -2px;
		}
	}

	.next {
		right: 0;
	}

	@media (max-width: 767px) {
		.count,
		.turn:disabled {
			visibility: hidden;
		}
	}

	@media (min-width: 768px) {
		.choices {
			grid-template-columns: repeat(5, minmax(0, 1fr));
			gap: 10px;
		}

		/* As high as the words, and as wide as the padding of the form */
		.turn {
			inset: 0 100% 0 auto;
			width: var(--side, 24px);
			height: auto;
		}

		.next {
			inset: 0 auto 0 100%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.choices {
			animation: none;
		}
	}

	.choices button {
		container-type: size;
		position: relative;
		display: grid;
		grid-template-rows: 1fr auto;
		justify-items: center;
		min-height: calc(46 * var(--u, 1px) + 50px);
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--color-line);
		background-color: rgb(255 255 255 / 55%);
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
			outline-offset: -2px;
		}

		&[aria-pressed='true'] {
			border-color: var(--color-sun-red);
			background-color: var(--color-practice-pointed);
			box-shadow: inset 0 0 0 1px var(--color-sun-red);
		}
	}

	/* One quiet view runs behind all boxes. Each empty one is a window to its own part, --at. */
	.empty {
		--windows: 5;
		--gap: 10px;

		min-height: calc(46 * var(--u, 1px) + 50px);
		border: 1px solid var(--color-line);
		background: url('./artwork/quiet-mountains.webp') calc(var(--at) * 100% / (var(--windows) - 1))
			34% / calc((var(--windows) * 100% + (var(--windows) - 1) * var(--gap)) * var(--larger, 1))
			auto no-repeat;

		/* A tablet held sideways: narrow and high boxes, which the picture still has to fill */
		@media (min-width: 1024px) and (max-width: 1179px) {
			--larger: 1.22;
		}

		/* On phones three are in sight */
		@media (max-width: 767px) {
			--windows: 3;
			--gap: 8px;

			&:nth-child(n + 4) {
				display: none;
			}
		}
	}

	/* Two lines at most. All of it goes in the field below when the word is picked. */
	.meaning {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		max-width: 100%;
		overflow-wrap: anywhere;
		line-clamp: 2;
	}

	.long {
		font-size: 13px;
		line-height: 1.25;
	}

	.very-long {
		font-size: 12px;
		line-height: 1.25;
	}

	.written,
	.kana {
		display: grid;
		align-items: center;
	}

	.written {
		/* The same size for every word, and only smaller when the box is too narrow for all of it.
		   A higher box makes them larger. */
		font-size: min(max(calc(42 * var(--u, 1px)), min(44cqh, 80px)), 94cqi / var(--letters));
		line-height: 1.1;
		white-space: nowrap;
		font-weight: 300;
	}

	.kana {
		font-size: max(calc(24 * var(--u, 1px)), min(24cqh, 44px));
	}

	small {
		position: absolute;
		top: 4px;
		right: 7px;
		font-size: var(--text-small);
		font-weight: 600;
	}
</style>
