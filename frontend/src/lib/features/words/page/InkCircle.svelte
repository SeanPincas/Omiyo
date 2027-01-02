<!-- What stands in the place of the words when there are none to show: a circle of ink, 円相, with a small
	picture in it, a line of text, and what can be done. While words are fetched the circle is being drawn. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import enso from '#lib/features/stats/artwork/enso.webp';
	import type { AppIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		icon: AppIcon;
		text: string;
		/** The circle is drawn again and again */
		drawing?: boolean;
		/** Such as a link */
		children?: Snippet;
	}

	let { icon, text, drawing = false, children }: Props = $props();
</script>

<div class="empty">
	<span class={['circle', { drawing }]} aria-hidden="true">
		<img src={enso} alt="" />
		<span class="picture"><Icon {icon} size={44} /></span>
	</span>
	<p>{text}</p>
	{@render children?.()}
</div>

<style>
	.empty {
		display: grid;
		justify-items: center;
		gap: calc(10 * var(--u));
		font-size: calc(20 * var(--u));
		text-align: center;
	}

	.circle {
		position: relative;
		display: grid;
		place-items: center;
		width: clamp(120px, calc(168 * var(--u)), 32svh);
		aspect-ratio: 1;
		margin-bottom: calc(4 * var(--u));
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		opacity: 0.86;
	}

	.picture {
		display: grid;
		color: var(--color-ink);
	}

	/* The brush goes around once, and the ink dries away */
	@property --drawn {
		syntax: '<angle>';
		inherits: false;
		initial-value: 360deg;
	}

	.drawing img {
		mask: conic-gradient(from 322deg, #000 var(--drawn), transparent calc(var(--drawn) + 14deg));
		animation: draw 1.8s cubic-bezier(0.45, 0, 0.3, 1) infinite;
	}

	@keyframes draw {
		from {
			--drawn: 0deg;
		}

		70% {
			--drawn: 360deg;
			opacity: 0.86;
		}

		to {
			--drawn: 360deg;
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.drawing img {
			mask: none;
			animation: none;
		}
	}
</style>
