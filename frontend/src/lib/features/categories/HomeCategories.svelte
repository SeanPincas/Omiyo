<!-- The categories from A to Z, seven tiles at a time, with how many words they have. The pages turn by
	themselves: slideShow.svelte.ts. The same modal adds and changes a category. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { cubicInOut } from 'svelte/easing';
	import { fade, fly } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import { AddIcon, LeftIcon, RightIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import type { AppIcon } from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Category } from '#lib/types/backend.ts';
	import CategoryModal from './CategoryModal.svelte';
	import { SlideShow } from './slideShow.svelte.ts';
	import { withSoftHyphen } from './softHyphen.ts';

	interface Props {
		categories: Category[];
		/** Words per category ID. A category without words is not in it. */
		counts: Record<number, number>;
		/** The address of the form action. */
		action: string;
	}

	let { categories, counts, action }: Props = $props();

	/** The category in the modal, "new" for an empty one, or nothing while it is closed */
	let editing = $state.raw<Category | 'new'>();

	const sorted = $derived([...categories].sort((a, b) => a.name.localeCompare(b.name)));
	const slides = new SlideShow(() => sorted.length);

	// A category that was just added shows itself. The newest has the highest ID.
	let known = untrack(() => categories.length);
	$effect(() => {
		if (sorted.length > known) {
			const newest = Math.max(...sorted.map(({ id }) => id));
			slides.showPlace(sorted.findIndex(({ id }) => id === newest));
		}
		known = sorted.length;
	});

	/** A page comes in from one side while the old one leaves at the other. */
	const slide = (way: number) => ({
		x: `${way * slides.direction * 102}%`,
		duration: prefersReducedMotion.current ? 0 : 650,
		easing: cubicInOut,
		opacity: 1
	});
</script>

<section class="box-middle" aria-labelledby="categories-title" {@attach slides.run}>
	<div class="top box-top">
		<h2 id="categories-title">Categories</h2>
		{#if slides.pages > 1}
			<div class="dots" aria-hidden="true">
				{#each { length: slides.pages }, page (page)}
					<span class={{ now: page === slides.page }}></span>
				{/each}
			</div>
		{/if}
		<Button small low icon={AddIcon} onclick={() => (editing = 'new')}>Add Category</Button>
	</div>
	<div>
		<div class="show">
			{@render turn(-1, 'Categories before', LeftIcon)}
			<div class="stage">
				{#key slides.page}
					<ul in:fly={slide(1)} out:fly={slide(-1)}>
						{#each sorted.slice(...slides.shown) as category (category.id)}
							<li>{@render tile(category)}</li>
						{/each}
						<!-- The neighbors, only to be seen behind the two buttons while nothing moves -->
						{#if slides.pages > 1}
							{#each [slides.shown[0] - 1, slides.shown[1] % sorted.length] as place, side (side)}
								<li
									class={['beside', side && 'after']}
									inert
									aria-hidden="true"
									in:fade|global={{ duration: 250, delay: 520 }}
									out:fade|global={{ duration: 120 }}
								>
									{@render tile(sorted.at(place)!)}
								</li>
							{/each}
						{/if}
					</ul>
				{/key}
			</div>
			{@render turn(1, 'More categories', RightIcon)}
		</div>
	</div>
</section>

{#snippet tile(category: Category)}
	{@const count = counts[category.id] ?? 0}
	<button
		type="button"
		class={{ filled: count }}
		aria-label="Edit {category.name}, {count} words"
		onclick={() => (editing = category)}
	>
		<span class="count">{count}</span>
		<Icon icon={categoryIcon(category.icon)} size={22} />
		<span class="name">{withSoftHyphen(category.name)}</span>
	</button>
{/snippet}

{#snippet turn(step: 1 | -1, label: string, icon: AppIcon)}
	<button
		type="button"
		class={['turn', step > 0 && 'on']}
		aria-label={label}
		disabled={slides.pages < 2}
		onclick={() => slides.turn(step)}
	>
		<Icon {icon} size={22} />
	</button>
{/snippet}

<CategoryModal {editing} {action} onclose={() => (editing = undefined)} />

<style>
	.top {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	h2 {
		margin-right: auto;
	}

	/* The tiles run on under the two buttons, where they fade and blur away */
	.show {
		--gap: 8px;
		--side: 36px;

		position: relative;
	}

	/* A half of the page: every pixel goes to the tiles */
	@media (min-width: 1200px) {
		.show {
			--gap: 6px;
			--side: 32px;
		}
	}

	/* The old and the new page share one place while they change */
	.stage {
		position: relative;
		display: grid;
		margin-block: -3px;
		padding-block: 3px;
		overflow: clip;
		mask: linear-gradient(
			90deg,
			transparent,
			rgb(0 0 0 / 60%) calc(var(--side) * 0.5),
			#000 var(--side) calc(100% - var(--side)),
			rgb(0 0 0 / 60%) calc(100% - var(--side) * 0.5),
			transparent
		);

		&::before,
		&::after {
			content: '';
			position: absolute;
			z-index: 1;
			inset: 0 auto 0 0;
			width: var(--side);
			backdrop-filter: blur(2.5px);
			mask: linear-gradient(90deg, #000 45%, transparent);
			pointer-events: none;
		}

		&::after {
			inset: 0 0 0 auto;
			transform: scaleX(-1);
		}
	}

	ul {
		grid-area: 1 / 1;
		display: grid;
		grid-template-columns: repeat(7, minmax(0, var(--tile, 1fr)));
		justify-content: space-between;
		gap: var(--gap);
		position: relative;
		min-width: 0;
		margin: 0 var(--side);
		padding: 0;
		list-style: none;
	}

	li {
		aspect-ratio: 1;
		container-type: inline-size;
	}

	@media (min-width: 1200px) {
		/* A little higher than wide, when the window has room */
		li {
			width: 100%;
			aspect-ratio: 1 / 1.3;
			max-height: var(--row);
		}
	}

	.beside {
		position: absolute;
		top: 0;
		right: calc(100% + var(--gap));
		width: var(--tile, calc((100% - 6 * var(--gap)) / 7));
	}

	.after {
		right: auto;
		left: calc(100% + var(--gap));
	}

	li button {
		position: relative;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 4px;
		width: 100%;
		height: 100%;
		padding: 6px 0 2px;
		border: 1px solid var(--color-tile-line);
		border-radius: var(--radius);
		background-color: rgb(255 254 251 / 72%);
		color: var(--color-soft-ink);
		font: inherit;
		text-align: center;
		cursor: pointer;
		transition: border-color 150ms ease;

		&:hover {
			border-color: var(--color-sun-red);
			color: var(--color-sun-red-dark);
		}
	}

	li :global(svg) {
		width: clamp(22px, 30cqi, 34px);
		height: auto;
	}

	button:focus-visible {
		outline: 2px solid var(--color-sun-red);
		outline-offset: 1px;
	}

	/* A long name takes two rows, broken at a good place */
	.name {
		max-width: 100%;
		font-size: clamp(9px, 17.2cqi, max(15px, calc(15 * var(--u, 1px))));
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.01em;
		hyphens: manual;
		overflow-wrap: anywhere;
	}

	/* In the corner. Red when there are words. */
	.count {
		position: absolute;
		top: -1px;
		right: -1px;
		min-width: 20px;
		padding: 0 5px;
		border-radius: 0 var(--radius) 0 var(--radius);
		font-size: 13px;
		line-height: 19px;
	}

	.filled {
		border-color: var(--color-practice-edge);
		color: var(--color-ink);

		.count {
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
			font-weight: 600;
		}
	}

	/* A little see-through, so the tile behind it is still there */
	.turn {
		position: absolute;
		z-index: 2;
		top: calc(50% - 22px);
		left: 0;
		display: grid;
		place-items: center;
		width: 28px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background-color: color-mix(in srgb, var(--color-sun-red) 86%, transparent);
		color: var(--color-on-sun-red);
		cursor: pointer;

		&:hover {
			background-color: var(--color-sun-red-dark);
		}

		&:disabled {
			visibility: hidden;
		}
	}

	.on {
		right: 0;
		left: auto;
	}

	.dots {
		display: flex;
		gap: 7px;

		span {
			width: 7px;
			height: 7px;
			border-radius: 4px;
			background-color: var(--color-tile-line);
			transition:
				width 300ms ease,
				background-color 300ms ease;
		}

		.now {
			width: 20px;
			background-color: var(--color-sun-red);
		}
	}

	/* Hardly any height: the names are enough */
	@media (min-width: 1200px) and (max-height: 625px) {
		li :global(.icon) {
			display: none;
		}
	}

	/* Phones: four and three. The two buttons stand where the eighth tile would be. */
	@media (max-width: 599px) {
		.show {
			--side: 0px;
		}

		.stage {
			margin-block: 0;
			padding-block: 0;
			mask: none;

			&::before,
			&::after {
				display: none;
			}
		}

		.beside {
			display: none;
		}

		ul {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.turn {
			--quarter: calc((100% - 3 * var(--gap)) / 4);

			top: auto;
			right: calc(var(--quarter) / 2 + 2px);
			bottom: 0;
			left: auto;
			width: calc(var(--quarter) / 2 - 2px);
			height: calc((100% - var(--gap)) / 2);
			background-color: var(--color-sun-red);
		}

		.on {
			right: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dots span {
			transition: none;
		}
	}
</style>
