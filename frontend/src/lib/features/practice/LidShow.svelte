<!-- The lids of some games, one at a time. Swipe, or use the arrows, the dots or the arrow keys. A lid is one
	big button. -->
<script lang="ts">
	import { LeftIcon, RightIcon, type AppIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Practice } from './games.ts';
	import LidDrawing from './LidDrawing.svelte';

	interface Props {
		title: string;
		practices: Practice[];
		/** What the button on the lid says */
		action: string;
		onopen: (practice: Practice) => void;
	}

	let { title, practices, action, onopen }: Props = $props();

	const id = $props.id();
	let now = $state(0);
	let list: HTMLElement;

	function show(place: number) {
		const lid = list.children[place] as HTMLElement | undefined;
		if (!lid) return;
		list.scrollTo({ left: lid.offsetLeft - list.offsetLeft });
	}

	/** Swiping changes it too, so the place always comes from what is in sight */
	function look() {
		const step = list.scrollWidth / practices.length;
		now = Math.min(practices.length - 1, Math.round(list.scrollLeft / step));
	}

	function press(event: KeyboardEvent) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const place = Math.min(practices.length - 1, Math.max(0, now + step));
		list.children[place].querySelector('button')?.focus({ preventScroll: true });
		show(place);
	}
</script>

<section aria-labelledby="{id}-title">
	<div class="top">
		<h2 id="{id}-title">{title}</h2>
		<div class="dots">
			{#each practices as { id, name }, place (id)}
				<button
					type="button"
					aria-label={name}
					aria-current={place === now || undefined}
					onclick={() => show(place)}
				></button>
			{/each}
		</div>
	</div>
	<div class="show">
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<ul bind:this={list} onscroll={look} onkeydown={press}>
			{#each practices as practice, place (practice.id)}
				<li inert={place !== now}>
					<button type="button" onclick={() => onopen(practice)}>
						<LidDrawing drawing={practice.drawing} />
						<span class="words">
							<b>{practice.name}</b>
							<span class="rule">{practice.rule}</span>
							<span class="action">{action}</span>
						</span>
					</button>
				</li>
			{/each}
		</ul>
		{@render turn(-1, 'Card before', LeftIcon)}
		{@render turn(1, 'Next card', RightIcon)}
	</div>
</section>

{#snippet turn(step: 1 | -1, label: string, icon: AppIcon)}
	<button
		type="button"
		class={['turn', step > 0 && 'on']}
		aria-label={label}
		disabled={!practices[now + step]}
		onclick={() => show(now + step)}
	>
		<Icon {icon} size={24} />
	</button>
{/snippet}

<style>
	section {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: calc(7 * var(--u));
		min-width: 0;
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	h2 {
		font-size: calc(23 * var(--u));
		font-weight: 500;
		line-height: 1.3;
	}

	.dots {
		display: flex;

		button {
			padding: 11px 5px;
			border: 0;
			background: none;
			cursor: pointer;

			&::before {
				content: '';
				display: block;
				width: 9px;
				height: 9px;
				border-radius: 5px;
				background-color: var(--color-tile-line);
				transition:
					width 300ms ease,
					background-color 300ms ease;
			}

			&[aria-current]::before {
				width: 26px;
				background-color: var(--color-sun-red);
			}
		}
	}

	.show {
		position: relative;
		display: grid;
		flex: 1;
	}

	/* The room above is for a lid that is lifted */
	ul {
		display: flex;
		gap: 24px;
		overflow-x: auto;
		margin: -10px 0;
		padding: 10px 0;
		list-style: none;
		scroll-behavior: smooth;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}

	li {
		flex: 0 0 100%;
		scroll-snap-align: center;
		scroll-snap-stop: always;

		button {
			position: relative;
			isolation: isolate;
			display: flex;
			align-items: end;
			overflow: hidden;
			width: 100%;
			height: 100%;
			min-height: calc(240 * var(--u));
			padding: calc(34 * var(--u));
			border: 9px solid var(--color-lacquer);
			border-radius: calc(18 * var(--u));
			outline: 2px solid var(--color-lacquer-red);
			outline-offset: -10px;
			background-color: var(--color-lacquer);
			color: var(--color-on-lacquer);
			font: inherit;
			text-align: left;
			cursor: pointer;
			transition: translate 350ms cubic-bezier(0.22, 1, 0.36, 1);

			&:focus-visible {
				outline: 3px solid var(--color-gold);
			}
		}

		:global(svg) {
			position: absolute;
			z-index: -1;
			top: 9%;
			right: calc(24 * var(--u));
			width: auto;
			height: 82%;
		}
	}

	.words {
		display: grid;
		justify-items: start;
		gap: calc(5 * var(--u));
	}

	b {
		color: var(--color-gold);
		font-size: calc(31 * var(--u));
		font-weight: 500;
		line-height: 1.1;
	}

	.rule {
		max-width: 15em;
		color: var(--color-on-lacquer-faded);
		line-height: 1.3;
	}

	.action {
		margin-top: calc(8 * var(--u));
		padding: calc(11 * var(--u)) calc(34 * var(--u));
		border: 1.5px solid var(--color-gold);
		border-radius: 12px;
		background-color: var(--color-lacquer-red);
		font-size: calc(18 * var(--u));
		font-weight: 600;
		transition: filter 200ms ease;
	}

	li button:hover .action {
		filter: brightness(1.15);
	}

	@media (hover: hover) and (pointer: fine) {
		li button:hover {
			translate: 0 -6px;
		}
	}

	.turn {
		position: absolute;
		top: calc(50% - 28px);
		left: -14px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 56px;
		padding: 0;
		border: 1.5px solid var(--color-gold);
		border-radius: 9px;
		background-color: var(--color-lacquer-red);
		color: var(--color-on-lacquer);
		cursor: pointer;

		&:hover {
			background-color: var(--color-lacquer-red-light);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}

		&:disabled {
			visibility: hidden;
		}
	}

	.on {
		right: -14px;
		left: auto;
	}

	/* Narrow lids beside the large box */
	@media (min-width: 1200px) {
		li button {
			min-height: calc(220 * var(--u));
			padding: calc(26 * var(--u));
		}

		li :global(svg) {
			top: calc(10 * var(--u));
			right: 0;
			width: 100%;
			height: calc(100% - 158 * var(--u));
		}
	}

	@media (max-width: 1199px) {
		li button {
			min-height: 296px;
			padding: 24px 22px;
		}

		li :global(svg) {
			top: 14px;
			right: 34px;
			height: 52%;
		}

		.words {
			width: 100%;
		}
	}

	@media (max-width: 767px) {
		.words {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: 12px;
		}

		.action {
			grid-area: 1 / 2 / 3 / 3;
			align-self: center;
			margin: 0;
			padding: 11px 24px;
		}

		.turn {
			top: 34%;
			left: -6px;
		}

		.on {
			right: -6px;
			left: auto;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		ul {
			scroll-behavior: auto;
		}

		li button,
		.dots button::before {
			transition: none;
		}
	}
</style>
