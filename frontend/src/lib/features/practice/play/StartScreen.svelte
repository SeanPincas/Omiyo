<!-- Before a game: the form, how many turns, and which words -->
<script lang="ts">
	import { WordsIcon } from '#lib/components/ui/appIcons.ts';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import { categoryChoices } from '#lib/features/categories/categoryChoices.ts';
	import valley from '#lib/features/landing/artwork/valley.webp';
	import { writings } from '#lib/features/words/writing.ts';
	import type { Category } from '#lib/types/backend.ts';
	import type { GameChoices } from './gameChoices.svelte.ts';
	import { intensities, LIVES, type Intensity } from './rules.ts';
	import Suns from './Suns.svelte';

	interface Props {
		name: string;
		rule: string;
		choices: GameChoices;
		byCategory: boolean;
		categories: Category[];
		/** How many saved words can be played, in a category or in all */
		countWords: (categoryId?: number) => number;
		onstart: () => void;
	}

	let { name, rule, choices, byCategory, categories, countWords, onstart }: Props = $props();

	const levels = Object.entries(intensities) as [Intensity, (typeof intensities)[Intensity]][];
	const wordChoices = $derived([
		{ value: '', text: 'All categories', icon: WordsIcon, count: countWords() },
		...categoryChoices(categories).map((choice) => ({
			...choice,
			count: countWords(Number(choice.value))
		}))
	]);
</script>

<div class="start">
	<img src={valley} alt="" />
	<h2>{name}</h2>
	<p>{rule}</p>
	<div class="forms" role="group" aria-label="Form">
		{#each writings as { value, text, sign } (value)}
			<button
				type="button"
				aria-pressed={choices.form === value}
				onclick={() => (choices.form = value)}
			>
				<span lang="ja" aria-hidden="true">{sign}</span>
				{text}
			</button>
		{/each}
	</div>
	<div class="levels" role="group" aria-label="Turns">
		{#each levels as [level, { name, turns }] (level)}
			<button
				type="button"
				aria-pressed={choices.intensity === level}
				onclick={() => (choices.intensity = level)}
			>
				<b>{name}</b>
				{turns} turns
			</button>
		{/each}
	</div>
	{#if byCategory}<div class="words">
			<Dropdown
				label="Words from"
				choices={wordChoices}
				bind:value={
					() => String(choices.categoryId ?? ''),
					(id) => (choices.categoryId = id ? Number(id) : undefined)
				}
			/>
		</div>{/if}
	<button type="button" class="go" onclick={onstart}>Start</button>
	<p class="lives"><Suns lives={LIVES} /> {LIVES} lives. Your last choice is remembered.</p>
</div>

<style>
	.start {
		position: relative;
		isolation: isolate;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: calc(15 * var(--u));
		height: 100%;
		text-align: center;
	}

	img {
		position: absolute;
		z-index: -1;
		inset: auto 0 0;
		width: 100%;
		height: calc(230 * var(--u));
		object-fit: fill;
		opacity: 0.27;
		mask-image: linear-gradient(transparent, #000 45%);
	}

	h2 {
		font-size: calc(44 * var(--u));
		font-weight: 500;
		line-height: 1;
	}

	p {
		max-width: calc(760 * var(--u));
		font-size: calc(20 * var(--u));
	}

	.forms,
	.levels {
		display: grid;
		grid-template-columns: repeat(3, calc(190 * var(--u)));
		gap: calc(16 * var(--u));
	}

	button {
		border: 1.5px solid var(--color-ink);
		border-radius: calc(14 * var(--u));
		background-color: var(--color-sheet);
		color: inherit;
		font: inherit;
		cursor: pointer;
		transition:
			background-color 250ms ease,
			border-color 250ms ease,
			color 250ms ease;

		&:hover {
			border-color: var(--color-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}

		&[aria-pressed='true'] {
			border-color: var(--color-sun-red);
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
		}
	}

	.forms button {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: calc(8 * var(--u));
		height: calc(128 * var(--u));
		font-size: calc(20 * var(--u));
		font-weight: 600;
	}

	.forms span {
		font-size: calc(66 * var(--u));
		font-weight: 300;
		line-height: 1;
	}

	.levels button {
		min-height: calc(68 * var(--u));
		font-size: max(15px, calc(18 * var(--u)));
		line-height: 1.35;
	}

	b {
		display: block;
		font-size: calc(20 * var(--u));
		font-weight: 600;
	}

	/* The label stands beside its field here */
	.words {
		width: calc(400 * var(--u));

		--field-height: calc(50 * var(--u));

		:global(.field) {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			align-items: center;
			gap: calc(14 * var(--u));
			text-align: left;
		}

		:global(.field-label) {
			margin: 0;
			font-size: calc(19 * var(--u));
			font-weight: 400;
		}
	}

	.go {
		width: calc(240 * var(--u));
		min-height: calc(52 * var(--u));
		border-color: var(--color-ink);
		background-color: var(--color-ink);
		color: var(--color-on-ink);
		font-size: calc(20 * var(--u));
		font-weight: 600;

		&:hover {
			background-color: var(--color-sun-red);
		}
	}

	.lives {
		display: flex;
		align-items: center;
		gap: calc(14 * var(--u));
		font-size: max(15px, calc(17 * var(--u)));
		text-align: left;
	}

	@media (max-width: 1023px) {
		.start {
			padding: 12px 16px;
			gap: clamp(8px, 1.9svh, 16px);
		}

		h2 {
			font-size: clamp(30px, 5.4svh, 42px);
		}

		p {
			font-size: 18px;
		}

		.forms,
		.levels {
			grid-template-columns: repeat(3, minmax(0, 170px));
			justify-content: center;
			gap: 10px;
			width: 100%;
		}

		.forms button {
			gap: 6px;
			height: clamp(82px, 16svh, 130px);
			font-size: 17px;
		}

		.forms span {
			font-size: clamp(38px, 8svh, 64px);
		}

		.levels button {
			min-height: clamp(52px, 8svh, 66px);
			font-size: 16px;
		}

		b {
			font-size: 18px;
		}

		.words {
			width: min(400px, 100%);

			--field-height: 50px;

			:global(.field-label) {
				font-size: 17px;
			}
		}

		.go {
			width: min(400px, 100%);
			min-height: 50px;
			font-size: 19px;
		}

		.lives {
			font-size: 15px;
		}
	}

	/* The smallest phones have no room for the label beside the field */
	@media (max-width: 359px) {
		.words :global(.field) {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}

		.words {
			--field-height: 46px;
		}
	}
</style>
