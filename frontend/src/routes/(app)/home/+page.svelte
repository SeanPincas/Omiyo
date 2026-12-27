<!-- The Home page. The plan and the approved mockup: context/FRONTEND_IMPLEMENTATION_PLAN.md, Phase 5 -->
<script lang="ts">
	import { onMount } from 'svelte';
	import HomeCategories from '#lib/features/categories/HomeCategories.svelte';
	import { wordsOfTheDay, wordsOnHome } from '#lib/features/home/amounts.ts';
	import HomeWords from '#lib/features/home/HomeWords.svelte';
	import NewestWords from '#lib/features/home/NewestWords.svelte';
	import QuickPractice from '#lib/features/home/QuickPractice.svelte';
	import WordOfTheDay from '#lib/features/home/WordOfTheDay.svelte';
	import valley from '#lib/features/landing/artwork/valley.webp';
	import { keepTimeZone } from '#lib/features/settings/savePreferences.ts';
	import AddWord from '#lib/features/words/AddWord.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const amount = $derived(wordsOnHome[data.preferences.words_on_home]);

	onMount(() => void keepTimeZone(data.preferences));
</script>

<svelte:head><title>Home | Omiyo</title></svelte:head>

<div class="scene">
	<img class="hills" src={valley} alt="" />
	<main class="page-width">
		<div class="words">
			<HomeWords words={data.listed} total={data.progress.total_words} {amount} />
		</div>
		<div class="add">
			<AddWord categories={data.categories} savedWords={data.newest} action="?/addWord" />
		</div>
		<div class="day">
			<WordOfTheDay
				timeZone={data.preferences.time_zone ?? 'UTC'}
				perDay={wordsOfTheDay[data.preferences.words_of_the_day]}
			/>
		</div>
		<div class="practice">
			<QuickPractice words={data.newest} progress={data.progress} />
		</div>
		<div class="newest glass"><NewestWords words={data.newest.slice(0, amount)} /></div>
		<div class="categories glass">
			<HomeCategories
				categories={data.categories}
				counts={data.wordsPerCategory}
				action="?/saveCategory"
			/>
		</div>
	</main>
</div>

<style>
	/* --u is one pixel of the design, made for a window of 1536 by 911. From 1400px the page follows
	   the height and the width of the window: text, scroll, fields and columns all use --u, so
	   everything fits one screen. A window lower than 800px shows the paper first, and the last row
	   is one small scroll away. The text never gets smaller than 15px. */
	.scene {
		--u: 1px;

		position: relative;
		isolation: isolate;
		overflow: clip;
		min-height: calc(100svh - 65px);
		padding: var(--space-5) 0 var(--space-7);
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

	/* Phones: adding a word first, then everything else in one column */
	main {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'add' 'day' 'practice' 'words' 'newest' 'categories';
		gap: var(--space-6);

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

	.glass {
		padding: var(--space-4) clamp(14px, 1.8vw, 26px) 18px;
	}

	@media (min-width: 768px) {
		main {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-areas:
				'add add'
				'day practice'
				'words words'
				'newest newest'
				'categories categories';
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
			padding-bottom: calc(12 * var(--u));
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
			--u: clamp(0.92px, min(var(--window) / 868, 100vw / 1500), 1.6px);
			--space: calc(20 * var(--u));

			min-height: var(--window);
			padding: var(--space) 0;
		}

		main {
			--text-body: max(15px, calc(17 * var(--u)));
			--text-small: max(15px, calc(15 * var(--u)));
			--field-height: calc(52 * var(--u));

			/* The paper fills the window by itself */
			grid-template-rows: auto minmax(0, 1fr) auto;
			/* The paper takes 70%, and both sides share the rest equally */
			--gap: clamp(22px, 1.9vw, 48px);

			grid-template-columns: minmax(0, 1fr) 35% 35% minmax(0, 1fr);
			grid-template-areas:
				'words add add day'
				'words add add practice'
				'newest newest categories categories';
			gap: var(--space) 0;
			font-size: var(--text-body);
		}

		.add {
			min-height: calc(var(--window) - 2 * var(--space));
		}

		.words {
			display: grid;
			margin-right: var(--gap);
		}

		.day,
		.practice {
			margin-left: var(--gap);
		}

		.glass {
			padding: calc(14 * var(--u)) calc(24 * var(--u));
		}

		.newest {
			margin-right: calc(var(--space) / 2);
		}

		.categories {
			margin-left: calc(var(--space) / 2);
		}
	}

	/* High enough for everything at once */
	@media (min-width: 1400px) and (min-height: 800px) {
		main {
			min-height: calc(var(--window) - 2 * var(--space));
		}

		.add {
			min-height: 0;
		}
	}
</style>
