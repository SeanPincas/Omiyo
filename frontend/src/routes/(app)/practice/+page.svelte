<!-- Stats on the left, games and quiet practices on the right. The design: context/GAMES_DESIGN.md -->
<script lang="ts">
	import valley from '#lib/features/landing/artwork/valley.webp';
	import StatsBox from '#lib/features/practice/box/StatsBox.svelte';
	import GameWindow from '#lib/features/practice/GameWindow.svelte';
	import { memoryGames, quietPractices, type Practice } from '#lib/features/practice/games.ts';
	import LidShow from '#lib/features/practice/LidShow.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let playing = $state.raw<Practice>();
	const open = (practice: Practice) => (playing = practice);
</script>

<svelte:head><title>Practice | Omiyo</title></svelte:head>

<div class="scene">
	<img class="hills" src={valley} alt="" />
	<main class="page-width">
		<h1>Practice</h1>
		<StatsBox stats={data.stats} />
		<div class="lids">
			<LidShow title="Memory games" practices={memoryGames} action="Play" onopen={open} />
			<LidShow title="Quiet practice" practices={quietPractices} action="Open" onopen={open} />
		</div>
	</main>
</div>

<GameWindow
	practice={playing}
	words={data.words}
	categories={data.categories}
	form={data.form}
	onclose={() => (playing = undefined)}
/>

<style>
	/* --u is one pixel of the design. Like Home, it follows the height and the width of a large window, so
	   everything fits one screen. */
	.scene {
		--u: 1px;

		position: relative;
		isolation: isolate;
		overflow: clip;
		min-height: calc(100svh - 65px);
		padding: var(--page-gap, calc(18 * var(--u))) 0 calc(40 * var(--u));
	}

	.hills {
		position: fixed; /* It stays in sight, also when a small screen scrolls */
		z-index: -1;
		inset: auto 0 -46px;
		width: 100%;
		height: 300px;
		object-fit: fill;
		opacity: 0.62;
		mask-image: linear-gradient(transparent, #000 60%);
	}

	main {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 14px clamp(22px, 2.8vw, 56px);
	}

	h1 {
		font-size: calc(38 * var(--u));
		line-height: 1.15;
	}

	.lids {
		display: flex;
		flex-direction: column;
		gap: calc(14 * var(--u));
		min-width: 0;
	}

	/* Phones and tablets: playing comes first */
	@media (max-width: 1199px) {
		.lids {
			order: -1;
		}

		h1 {
			order: -2;
		}
	}

	@media (min-width: 768px) and (max-width: 1199px) {
		.lids {
			flex-direction: row;
			gap: 30px;
		}
	}

	@media (min-width: 1200px) {
		.scene {
			--window: calc(100svh - 65px);
			--u: clamp(0.72px, min(var(--window) / 818, 100vw / 1440, var(--width-page) / 1248), 1.9px);
			--top: calc(16 * var(--u));

			padding-block: var(--top) calc(26 * var(--u));
		}

		h1 {
			grid-column: 1 / -1;
		}

		main {
			grid-template-columns: minmax(0, 7fr) minmax(0, 3fr);
			grid-template-rows: auto 1fr;
			min-height: calc(var(--window) - 42 * var(--u));

			--text-body: max(15px, calc(17 * var(--u)));

			gap: calc(12 * var(--u)) calc(34 * var(--u));
			font-size: var(--text-body);
		}
	}
</style>
