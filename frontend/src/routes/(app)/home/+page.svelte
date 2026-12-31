<!-- The Home page. The plan and the approved mockup: context/FRONTEND_IMPLEMENTATION_PLAN.md, Phase 5 -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { browser } from '$app/env';
	import { isWordWaiting } from '#lib/features/words/waitingWord.ts';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import HomeCategories from '#lib/features/categories/HomeCategories.svelte';
	import { questionsOnHome, wordsOfTheDay, wordsOnHome } from '#lib/features/home/amounts.ts';
	import AddWordFold from '#lib/features/home/AddWordFold.svelte';
	import HomeWords from '#lib/features/home/HomeWords.svelte';
	import NewestWords from '#lib/features/home/NewestWords.svelte';
	import QuickPractice from '#lib/features/home/QuickPractice.svelte';
	import WordOfTheDay from '#lib/features/home/WordOfTheDay.svelte';
	import valley from '#lib/features/landing/artwork/valley.webp';
	import { keepTimeZone } from '#lib/features/settings/savePreferences.ts';
	import StatsDrawer from '#lib/features/stats/StatsDrawer.svelte';
	import { Tutorial } from '#lib/features/tutorial/tutorial.svelte.ts';
	import TutorialDialog from '#lib/features/tutorial/TutorialDialog.svelte';
	import TutorialNote from '#lib/features/tutorial/TutorialNote.svelte';
	import type { AddWordStep } from '#lib/features/words/addWordStep.ts';
	import AddWord from '#lib/features/words/AddWord.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const amount = $derived(wordsOnHome[data.preferences.words_on_home]);

	/** They came from the landing page with a word, so the tutorial does not get in its way */
	const bringsWord = browser && isWordWaiting();
	const tutorial = new Tutorial(() => data.newest);
	let step = $state<AddWordStep>('sound');
	let form = $state<HTMLElement>();
	/** Phones and tablets show the add-word card only after a tap on its button */
	let adding = $state(false);

	onMount(() => {
		void keepTimeZone(data.preferences);
		adding = bringsWord;
		tutorial.begin({
			over: data.preferences.tutorial_done || bringsWord,
			asked: page.url.searchParams.has('tutorial')
		});
		// It was asked for once, not again with every refresh
		if (page.url.search) void goto(resolve('/(app)/home'), { replace: true });
	});

	// Every word of the tutorial starts in the sound box, and after the last one it is over
	$effect(() => {
		if (!tutorial.guiding) return;
		if (tutorial.place < tutorial.words.length) {
			form?.querySelector<HTMLInputElement>('input[name="kana"]')?.focus();
		} else {
			untrack(() => void finishTutorial());
		}
	});

	async function finishTutorial() {
		await tutorial.finish();
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved inside
		await goto(`${resolve('/(app)/words')}?tutorial`);
	}
</script>

<svelte:head><title>Home | Omiyo</title></svelte:head>

<div class="scene">
	<img class="hills" src={valley} alt="" />
	{#if tutorial.guiding}<div class="dim"></div>{/if}
	<main class="page-width">
		<div class="words glass-small" inert={tutorial.guiding}>
			<HomeWords words={data.listed} total={data.progress.total_words} {amount} />
		</div>
		<div class={['add', { guiding: tutorial.guiding }]}>
			{#if tutorial.guiding && form}<TutorialNote {tutorial} {step} {form} />{/if}
			<div class="form" bind:this={form}>
				<AddWordFold bind:open={adding} always={tutorial.guiding}>
					<!-- A new form for every word of the tutorial, so nothing is left from the one before -->
					{#key tutorial.guiding && tutorial.word}
						<AddWord
							categories={data.categories}
							savedWords={data.newest}
							action="?/addWord"
							categoryAction="?/saveCategory"
							finder={tutorial.guiding ? tutorial.finder : undefined}
							writing={tutorial.guiding ? tutorial.writing : undefined}
							onstep={(next: AddWordStep) => (step = next)}
						/>
					{/key}
				</AddWordFold>
			</div>
		</div>
		<div class="day glass-small" inert={tutorial.guiding}>
			<WordOfTheDay
				timeZone={data.preferences.time_zone ?? 'UTC'}
				perDay={wordsOfTheDay[data.preferences.words_of_the_day]}
			/>
		</div>
		<div class="practice glass-small" inert={tutorial.guiding}>
			<QuickPractice
				words={data.newest}
				progress={data.progress}
				timeZone={data.preferences.time_zone ?? 'UTC'}
				perDay={questionsOnHome[data.preferences.questions_on_home]}
			/>
		</div>
		<div class="newest glass" inert={tutorial.guiding}>
			<NewestWords words={data.newest.slice(0, amount)} />
		</div>
		<div class="categories glass" inert={tutorial.guiding}>
			<HomeCategories
				categories={data.categories}
				counts={data.wordsPerCategory}
				action="?/saveCategory"
			/>
		</div>
	</main>
	{#if !tutorial.guiding}
		<StatsDrawer
			progress={data.progress}
			categories={data.categories}
			counts={data.wordsPerCategory}
		/>
	{/if}
</div>

<TutorialDialog {tutorial} />

<style>
	/* --u is one pixel of the design, made for a window of 1536 by 911. From 1400px the page follows
	   the height and the width of the window: text, scroll, fields and columns all use --u, so
	   everything fits one screen. A low window gets less space between things, and the same letters. The
	   text never gets smaller than 15px. */
	.scene {
		--u: 1px;

		position: relative;
		isolation: isolate;
		overflow: clip;
		min-height: calc(100svh - 65px);
		padding: var(--page-gap, var(--space-5)) 0 var(--space-6);
	}

	.hills {
		position: absolute;
		z-index: -1;
		inset: auto 0 -46px;
		width: 100%;
		height: 330px;
		object-fit: fill;
		opacity: 0.62;
		mask-image: linear-gradient(transparent, #000 45%);
	}

	/* Phones and tablets: a button to add a word, the two small things of today, and then everything
	   else */
	main {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-areas:
			'add add'
			'day day'
			'practice practice'
			'words words'
			'newest newest'
			'categories categories';
		gap: var(--page-gap, var(--space-5));

		:global(h2) {
			font-size: calc(21 * var(--u));
			line-height: 1.25;
		}
	}

	.words {
		grid-area: words;
	}

	.add {
		grid-area: add;
		display: grid;

		/* The list of categories opens over the boxes below */
		position: relative;
		z-index: 1;

		&.guiding {
			z-index: 2;

			/* Glass would let the dark around it through */
			:global(form.glass) {
				background: var(--color-paper);
			}
		}
	}

	.form {
		display: grid;
		min-width: 0;
	}

	/* During the tutorial only the form is lit */
	.dim {
		position: absolute;
		z-index: 1;
		inset: 0;
		background-color: rgb(36 35 33 / 52%);
		animation: dim 500ms ease-out;
	}

	@keyframes dim {
		from {
			opacity: 0;
		}
	}

	.day {
		grid-area: day;
	}

	.practice {
		grid-area: practice;
	}

	.newest {
		grid-area: newest;
	}

	.categories {
		grid-area: categories;
	}

	/* --box-space is the one space of every box: over the title, over and under the line, between the
	   parts, and under the last one */
	.scene {
		--box-space: 12px;
	}

	.newest,
	.categories {
		padding: var(--box-space) clamp(14px, 1.8vw, 26px);
	}

	@media (max-width: 1023px) {
		.scene {
			--u: 0.86px;
		}

		/* The mountains stay where they are, and the cards slide over them */
		.hills {
			position: fixed;
			bottom: 0;
			height: 52svh;
			object-fit: cover;
			object-position: 68% 100%;
		}

		.add {
			--form-gap: 10px;
			--form-padding: 14px;
			--field-height: 46px;
			--button-height: 46px;
		}

		.glass,
		.glass-small {
			padding: var(--box-space);
		}
	}

	/* A small phone, or one with the bars of its browser: the whole card still fits */
	@media (max-width: 767px) and (max-height: 640px) {
		.scene {
			--top: 10px;

			padding-top: var(--top);
		}

		.add {
			--u: 0.7px;
			--form-gap: 5px;
			--form-padding: 8px;
			--field-height: 36px;
			--button-height: 36px;
			--row-height: 40px;
		}
	}

	@media (min-width: 768px) and (max-width: 1023px) {
		.scene {
			--u: 1px;
		}

		main {
			grid-template-areas:
				'add add'
				'day practice'
				'words words'
				'newest newest'
				'categories categories';
		}

		.scene {
			--box-space: 14px;
		}
	}

	@media (min-width: 1024px) {
		main {
			grid-template-columns: minmax(0, 1fr) 286px;
			grid-template-rows: auto 1fr;
			grid-template-areas:
				'add day'
				'add practice'
				'words words'
				'newest newest'
				'categories categories';
			gap: var(--space-5) var(--space-6);
		}

		.day {
			padding-bottom: var(--box-space);
			border-bottom: 1px solid var(--color-line);
		}
	}

	/* The words on the left, the paper in the middle. The last row is shared by two halves. */
	@media (min-width: 1400px) {
		.hills {
			height: 46%;
			opacity: 0.8;
		}

		.scene {
			--window: calc(100svh - 65px);
			--u: clamp(0.8px, min(var(--window) / 868, 100vw / 1500), 1.6px);
			--space: calc(20 * var(--u));
			--box-space: calc(10 * var(--u));

			/* How high the tiles of the categories can be. The newest words follow them. In a very wide
			   window the sides are higher, so less is left. */
			--wide: max(0px, (100vw - 1560px) * 0.045);
			--row: calc(110px + (100svh - 776px) * 0.32 - var(--wide));

			min-height: var(--window);
			padding: var(--space) 0;
		}

		main {
			--text-body: max(15px, calc(17 * var(--u)));
			--text-small: max(15px, calc(15 * var(--u)));
			--field-height: calc(52 * var(--u));

			/* The last row ends at the bottom of the window. What is left over goes to the paper. */
			min-height: calc(var(--window) - 2 * var(--space));
			/* What is left over goes to the first two rows, in equal parts */
			grid-template-rows: auto auto min-content;
			/* The two sides are equal. The paper is the 69 between them, in two columns, so the
			   last row can be split in the middle. */
			--gap: clamp(18px, 1.35vw, 28px);

			grid-template-columns: minmax(0, 18fr) minmax(0, 34.5fr) minmax(0, 34.5fr) minmax(0, 18fr);
			grid-template-areas:
				'words add add day'
				'words add add practice'
				'newest newest categories categories';
			gap: var(--space) 0;
			font-size: var(--text-body);
		}

		.add {
			margin-inline: var(--gap); /* From the paper, because the sides need every pixel */
		}

		.words {
			display: grid;
		}

		/* The line above it has the same space on both sides */
		.practice {
			margin-top: calc(var(--box-space) - var(--space));
		}

		/* More space in a high window */
		.newest,
		.categories {
			--box-space: clamp(
				calc(12 * var(--u)),
				calc(12 * var(--u) + (100svh - 855px) * 0.08),
				calc(17 * var(--u))
			);

			padding-inline: calc(16 * var(--u));
		}

		.newest {
			margin-right: calc(var(--space) / 2);
		}

		.categories {
			margin-left: calc(var(--space) / 2);
		}
	}

	/* A low window, such as a laptop with many bars in its browser: closer together, not smaller */
	@media (min-width: 1400px) and (max-height: 775px) {
		.scene {
			--space: 10px;
			--form-gap: 10px;
			--form-padding: 12px;
			--button-height: 44px;
			--box-space: 7px;
			--row: calc(90px + (100svh - 721px) * 0.95 - var(--wide));
		}

		.newest,
		.categories {
			--box-space: 9px;
		}
	}

	@media (min-width: 1400px) and (max-height: 720px) {
		.scene {
			--box-space: 5px;
			--row: calc(74px + (100svh - 681px));
		}
	}

	/* Hardly any room */
	@media (min-width: 1400px) and (max-height: 680px) {
		.scene {
			--tile: 56px;
			--row: calc(56px + (100svh - 639px) * 0.5);
			--form-gap: 6px;
			--form-padding: 10px;
		}
	}

	@media (min-width: 1400px) and (max-height: 680px) {
		.newest,
		.categories {
			--box-space: clamp(4px, (100svh - 623px) / 4, 8px);
		}
	}
</style>
