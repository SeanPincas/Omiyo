<!-- A Lucide drawing whose parts move once while `animate` is on. Icon.svelte shows it. -->
<script lang="ts">
	import type { MovingIcon } from './movingIcons.ts';

	interface Props {
		icon: MovingIcon;
		size: number;
		strokeWidth: number;
		animate: boolean;
	}

	let { icon, size, strokeWidth, animate }: Props = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
>
	{#each icon.parts as [move, shape], part (part)}
		{@const { tag, ...attributes } = typeof shape === 'string' ? { tag: 'path', d: shape } : shape}
		<!-- pathLength makes every line 1 long, so one move can draw them all -->
		<svelte:element
			this={tag}
			{...attributes}
			{...animate && move === 'draw' ? { pathLength: 1 } : {}}
			class={animate ? move : undefined}
			style:--part={part}
		/>
	{/each}
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
	}

	/* The parts of one icon turn around the middle of the icon */
	.sway,
	.hop,
	.drift,
	.turn,
	.flap {
		transform-origin: 12px 12px;
	}

	.pop {
		animation: pop 350ms calc(var(--part) * 80ms) cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
		transform-box: fill-box;
		transform-origin: center;
	}

	.draw {
		animation: draw 500ms calc(var(--part) * 80ms) cubic-bezier(0.65, 0, 0.35, 1) backwards;
		stroke-dasharray: 1;
	}

	.lift {
		animation: lift 600ms ease-in-out;
	}

	.back {
		animation: back 500ms ease-in-out;
	}

	.sway {
		animation: sway 1.1s ease-in-out;
	}

	.hop {
		animation: hop 600ms ease-in-out;
	}

	.swing {
		animation: swing 900ms ease-in-out;
		transform-box: fill-box;
		transform-origin: top center;
	}

	.drift {
		animation: drift 1.15s ease-in-out;
	}

	.turn {
		animation: turn 1s ease-in-out;
	}

	.flap {
		animation: flap 600ms ease-in-out;
	}

	.shake {
		animation: shake 700ms ease-in-out;
	}

	@keyframes pop {
		from {
			scale: 0;
		}
	}

	@keyframes draw {
		from {
			opacity: 0;
			stroke-dashoffset: 1;
		}
		1% {
			opacity: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes lift {
		50% {
			translate: 0 -2.5px;
		}
	}

	@keyframes back {
		50% {
			translate: -2.5px 0;
		}
	}

	@keyframes sway {
		20%,
		60% {
			rotate: -10deg;
		}
		40% {
			rotate: 10deg;
		}
		80% {
			rotate: 5deg;
		}
	}

	@keyframes hop {
		33% {
			translate: 0 -1.5px;
			rotate: -2deg;
		}
		66% {
			translate: 0 -1px;
			rotate: 2deg;
		}
	}

	@keyframes swing {
		25% {
			rotate: 15deg;
		}
		50% {
			rotate: -10deg;
		}
		75% {
			rotate: 5deg;
		}
	}

	@keyframes drift {
		25% {
			translate: 2px -4px;
			rotate: -8deg;
		}
		50% {
			translate: -2px -2px;
			rotate: 4deg;
		}
		75% {
			translate: 1px -1px;
			rotate: -3deg;
		}
	}

	@keyframes turn {
		25%,
		75% {
			scale: 0.1 1;
		}
		50% {
			scale: 1;
		}
	}

	@keyframes flap {
		50% {
			scale: 0.82 1;
		}
	}

	@keyframes shake {
		20%,
		60% {
			translate: -1px 0;
		}
		40%,
		80% {
			translate: 1px -0.5px;
		}
	}
</style>
