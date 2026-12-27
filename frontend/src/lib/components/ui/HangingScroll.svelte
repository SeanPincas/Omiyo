<!--
	A Japanese hanging scroll around its content, as wide as the element it is in: cloth with a wave
	pattern, a gold strip above and below the paper, and two lacquered rods with the same turned ends.
	--rod is the thickness of the rods, --cord the height of its string, 0 for none, and --cloth the
	space between the edge of the cloth and the paper. `rolled` rolls it up from below, until only
	the two rods are left. ROLL_TIME is how long that takes.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ROLL_TIME } from './rollTime.ts';

	let { rolled = false, children }: { rolled?: boolean; children: Snippet } = $props();
</script>

<div class={['hanging', { rolled }]} style:--roll-time="{ROLL_TIME}ms">
	<span class="cord"></span>
	<span class="rod"></span>
	<div class="sheet">
		<div class="cloth">
			<div class="paper">{@render children()}</div>
		</div>
		<div class="foot">
			<span class="roll"></span>
			<span class="rod"></span>
		</div>
	</div>
</div>

<style>
	/* 1 is hanging open, 0 is rolled up. A registered number can move smoothly. */
	@property --open {
		syntax: '<number>';
		inherits: true;
		initial-value: 1;
	}

	.hanging {
		--open: 1;
		--thick: var(--rod, 16px);
		--rod-end: calc(var(--thick) * 1.3);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		/* Falls open a little slower than it is pulled up */
		transition: --open calc(var(--roll-time) * 1.6) cubic-bezier(0.3, 0.9, 0.3, 1);

		&.rolled {
			--open: 0;

			transition: --open var(--roll-time) cubic-bezier(0.55, 0, 0.35, 1);
		}
	}

	/* Keeps its full height while rolled, so the upper rod stays on its nail */
	.sheet {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		width: 100%;
		margin-bottom: var(--thick);
	}

	.foot {
		position: absolute;
		top: calc(var(--open) * 100% + (1 - var(--open)) * 20px);
		display: grid;
		justify-items: center;
		width: 100%;
	}

	/* The cloth that is wound around the lower rod. It gets thicker as more is rolled up. */
	.roll {
		position: absolute;
		bottom: calc(100% - 3px);
		width: calc(100% - var(--rod-end) * 1.2);
		height: 22px;
		background:
			linear-gradient(
				rgb(60 40 12 / 34%),
				rgb(255 255 255 / 42%) 30%,
				rgb(255 255 255 / 0%) 55%,
				rgb(60 40 12 / 46%)
			),
			url('./artwork/scroll-cloth.webp') 0 0 / 256px;
		transform: scaleY(calc(1 - var(--open)));
		transform-origin: 50% 100%;
	}

	/* A twisted string going up to a nail above the panel */
	.cord {
		width: calc(var(--cord, 0px) * 4);
		height: var(--cord, 0px);
		background: url('./artwork/scroll-cord.svg') 50% 100% / 100% 100% no-repeat;
	}

	/* Black lacquer, with light along its upper side */
	.rod {
		position: relative;
		z-index: 1;
		width: calc(100% - var(--rod-end));
		height: var(--thick);
		background: linear-gradient(
			#5a544b,
			#8d8475 14%,
			#3a3631 26%,
			#1b1a18 55%,
			#0f0e0d 86%,
			#3b3731
		);
		box-shadow: 1px 4px 6px rgb(26 16 5 / 34%);

		/* The turned ends */
		&::before,
		&::after {
			content: '';
			position: absolute;
			top: 50%;
			left: 100%;
			width: var(--rod-end);
			height: var(--rod-end);
			margin-left: -1px;
			background: url('./artwork/scroll-rod-end.svg') 0 0 / 100% 100%;
			transform: translateY(-50%);
		}

		&::before {
			right: 100%;
			left: auto;
			margin: 0 -1px 0 0;
			transform: translateY(-50%) scaleX(-1);
		}
	}

	.cloth {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: calc(100% - var(--rod-end) * 1.2);
		padding: var(--cloth, 28px 14px);
		background: url('./artwork/scroll-cloth.webp') 50% 0 / 256px;
		box-shadow: 4px 10px 22px rgb(42 28 11 / 24%);
		/* Cut off where the lower rod is, with room for the shadow while it hangs open */
		clip-path: inset(0 -40px calc((1 - var(--open)) * 100% - max(0, var(--open) * 20 - 19) * 40px));

		/* Shadow under the upper rod, the soft bend above the lower one, and the two side edges */
		&::before {
			content: '';
			position: absolute;
			inset: 0;
			background:
				linear-gradient(
					rgb(18 12 4 / 40%),
					rgb(18 12 4 / 9%) 10px,
					rgb(18 12 4 / 0%) 34px calc(100% - 44px),
					rgb(18 12 4 / 9%) calc(100% - 20px),
					rgb(255 255 255 / 14%) calc(100% - 11px),
					rgb(18 12 4 / 34%)
				),
				linear-gradient(
					90deg,
					rgb(255 255 255 / 30%),
					rgb(18 12 4 / 10%) 3px,
					rgb(18 12 4 / 0%) 16px calc(100% - 16px),
					rgb(18 12 4 / 20%)
				);
			pointer-events: none;
		}
	}

	.paper {
		--strip: 8px;

		position: relative;
		background: url('./artwork/scroll-paper.webp') 0 0 / 360px;
		box-shadow:
			0 0 0 0.5px rgb(20 12 3 / 28%),
			1px 2px 3px rgb(20 12 3 / 26%);

		/* Woven strips with a little gold, above and below */
		&::before,
		&::after {
			content: '';
			position: absolute;
			bottom: 100%;
			left: 0;
			width: 100%;
			height: var(--strip);
			background: url('./artwork/scroll-brocade.webp') 50% 0 / auto 100%;
			box-shadow: 1px 1px 2px rgb(20 12 3 / 40%);
		}

		&::after {
			top: 100%;
			bottom: auto;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hanging,
		.hanging.rolled {
			transition: none;
		}
	}
</style>
