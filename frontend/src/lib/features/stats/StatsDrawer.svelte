<!-- The Stats button on the left edge, and the card with the user's progress that slides over the
	page. Every block is its own component beside this file. -->
<script lang="ts">
	import { CloseIcon, StatsIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Category, Progress } from '#lib/types/backend.ts';
	import ActivityCharts from './ActivityCharts.svelte';
	import KanaKnown from './KanaKnown.svelte';
	import { hiraganaTable, katakanaTable } from './kanaTable.ts';
	import KanjiCollected from './KanjiCollected.svelte';
	import ThisWeek from './ThisWeek.svelte';
	import TotalWords from './TotalWords.svelte';

	interface Props {
		progress: Progress;
		categories: Category[];
		/** Words per category ID. */
		counts: Record<number, number>;
	}

	let { progress, categories, counts }: Props = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement;
	/** The blocks are made the first time, and stay while the card slides away. */
	let wasOpened = $state(false);

	function open() {
		wasOpened = true;
		dialog.showModal();
	}

	const close = () => dialog.close();
</script>

<button type="button" class="edge open" aria-haspopup="dialog" onclick={open}>
	<Icon icon={StatsIcon} size={20} /><span>Stats</span>
</button>

<dialog
	bind:this={dialog}
	aria-labelledby="{id}-title"
	onpointerdown={(event) => event.target === dialog && close()}
>
	{#if wasOpened}
		<div class="card">
			<h2 id="{id}-title">Your progress</h2>
			<div class="blocks">
				<div class="words"><TotalWords {progress} {categories} {counts} /></div>
				<div class="week"><ThisWeek {progress} /></div>
				<div class="charts"><ActivityCharts {progress} /></div>
				<div class="letters">
					<KanaKnown name="Hiragana" table={hiraganaTable} known={progress.hiragana} />
					<KanaKnown name="Katakana" table={katakanaTable} known={progress.katakana} />
				</div>
				<div class="kanji"><KanjiCollected kanji={progress.kanji} /></div>
			</div>
		</div>
		<button type="button" class="edge close" onclick={close}>
			<Icon icon={CloseIcon} size={20} /><span>Close</span>
		</button>
	{/if}
</dialog>

<style>
	/* Black tabs, like the ends of the scroll */
	.edge {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: 14px 9px;
		border: 0;
		border-radius: 0 12px 12px 0;
		background-color: var(--color-ink);
		color: var(--color-on-ink);
		box-shadow: 0 6px 18px rgb(20 14 5 / 26%);
		font: inherit;
		font-size: 16px;
		line-height: 1.2;
		cursor: pointer;

		&:hover {
			background-color: var(--color-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	/* Phones and tablets: at the top of the page, on the line of the Add a word button */
	.open {
		position: absolute;
		z-index: 15;
		top: var(--top, var(--space-5));
		left: 0;
	}

	/* Phones: only the icon. Screen readers still get the word. */
	@media (max-width: 767px) {
		.open span {
			position: absolute;
			clip-path: inset(50%);
		}
	}

	dialog {
		/* One pixel of the design, which is 985px high. A low window scrolls inside the card. */
		--u: clamp(0.88px, (100svh - 40px) / 985, 1.4px);

		position: fixed;
		inset: 0 auto auto 0;
		width: 100%;
		max-width: none;
		height: 100%;
		max-height: none;
		margin: 0;
		padding: 0;
		overflow: visible;
		border: 0;
		background: none;
		color: inherit;
		translate: -104% 0;
		outline: none; /* The browser focuses it when it opens. A ring around everything would say nothing. */
		transition:
			translate 250ms cubic-bezier(0.22, 1, 0.36, 1),
			overlay 250ms allow-discrete,
			display 250ms allow-discrete;

		&[open] {
			translate: 0 0;
			transition-duration: 400ms;

			@starting-style {
				translate: -104% 0;
			}
		}

		&::backdrop {
			background: rgb(36 35 33 / 0%);
			transition:
				background-color 250ms,
				overlay 250ms allow-discrete,
				display 250ms allow-discrete;
		}

		&[open]::backdrop {
			background: rgb(36 35 33 / 40%);

			@starting-style {
				background: rgb(36 35 33 / 0%);
			}
		}
	}

	.card {
		height: 100%;
		padding: var(--space-5) var(--page-edge) var(--space-9);
		overflow: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--color-ink) transparent;
		background-color: rgb(248 246 240);
	}

	/* Phones: one block under another */
	.blocks {
		display: grid;
		margin-top: calc(12 * var(--u));
		font-size: max(15px, calc(16 * var(--u)));

		> div {
			min-width: 0;
			padding: calc(16 * var(--u)) 0;
			border-top: 1px solid var(--color-line);
		}

		:global(h3) {
			font-size: calc(18 * var(--u));
			line-height: 1.3;
		}
	}

	.letters {
		display: grid;
		align-content: space-between;
		gap: calc(14 * var(--u));
	}

	.close {
		position: absolute;
		top: 14px;
		right: 0;
		border-radius: 12px 0 0 12px;
	}

	/* From tablets on it is a floating card, with the page still visible beside it */
	@media (min-width: 1024px) {
		.edge {
			padding: 16px 8px;
			writing-mode: vertical-rl;
		}

		.open {
			position: fixed;
			top: 50%;
			translate: 0 -50%;
		}

		dialog {
			top: 20px;
			left: 20px;
			width: min(calc(1092 * var(--u)), 100vw - 84px);
			min-width: min(1000px, 100vw - 84px);
			height: fit-content;
		}

		.card {
			height: auto;
			max-height: calc(100svh - 40px);
			padding: calc(22 * var(--u)) calc(38 * var(--u)) calc(20 * var(--u));
			border: 1px solid rgb(255 255 255 / 90%);
			border-radius: 24px;
			background-color: rgb(248 246 240 / 94%);
			backdrop-filter: blur(22px) saturate(1.2);
			box-shadow: 0 26px 70px rgb(20 14 5 / 34%);
		}

		.blocks {
			grid-template-columns: repeat(2, minmax(0, 1fr));

			> .words,
			> .charts {
				padding-right: calc(34 * var(--u));
			}

			> .week,
			> .letters {
				padding-left: calc(34 * var(--u));
				border-left: 1px solid var(--color-line);
			}

			> .kanji {
				grid-column: 1 / -1;
				padding-bottom: 0;
			}
		}

		.close {
			top: 50%;
			right: auto;
			left: 100%;
			border-radius: 0 12px 12px 0;
			translate: 0 -50%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog,
		dialog[open],
		dialog::backdrop {
			transition: none;
		}
	}
</style>
