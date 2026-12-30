<!--
	The whole background of a section: a torii in a quiet lake, with low mountains, stone lanterns, a
	pine branch and three cranes. The sky and the lake fill the positioned element around it, which sets `--horizon`: how far below its top the lake starts.
	Every part has its own place, so each screen gets its own arrangement and not a cropped picture.
-->
<script lang="ts">
	import pine from './artwork/torii/pine-branch.webp';
	import shore from './artwork/torii/shore.webp';
	import lanternsWater from './artwork/torii/stone-lanterns-water.webp';
	import lanterns from './artwork/torii/stone-lanterns.webp';
	import gate from './artwork/torii/torii-gate.webp';
	import Birds from './birds/Birds.svelte';
	import { cranesOverTheLake } from './birds/flock.ts';
	import Glints from './Glints.svelte';
	import Clouds from './clouds/Clouds.svelte';
	import { overTheTorii } from './clouds/skies.ts';
	import FallingLeaves from './leaves/FallingLeaves.svelte';
	import Reflection from './Reflection.svelte';
	import WaterRings from './WaterRings.svelte';

	/** Where the gate's feet go into the water, in percent from the top of its picture */
	const GATE_WATER = 51.6;
</script>

<!-- The sizes let the browser keep the place of a picture that is still loading -->
<div class="scene" aria-hidden="true">
	<div class="lake"></div>
	<div class="clouds"><Clouds sky={overTheTorii} /></div>
	<img class="shore" src={shore} alt="" width="2400" height="640" loading="lazy" />
	<!-- The sky once more, upside down under the horizon -->
	<div class="mirror">
		<div class="clouds"><Clouds sky={overTheTorii} rippling /></div>
		<div class="cranes"><Birds flock={cranesOverTheLake} kind="crane" rippling /></div>
		<div class="pine"><Reflection picture={pine} upsideDown /></div>
	</div>
	<div class="gate">
		<img
			src={gate}
			alt=""
			width="640"
			height="640"
			loading="lazy"
			style:--water="{100 - GATE_WATER}%"
		/>
		<Reflection picture={gate} from={GATE_WATER} />
	</div>
	<div class="cranes"><Birds flock={cranesOverTheLake} kind="crane" /></div>
	<div class="lanterns"><Reflection picture={lanternsWater} from={68} /></div>
	<div class="glints"><Glints fadeIn={90} /></div>
	<div class="lanterns">
		<div class="rings back"><WaterRings /></div>
		<div class="rings front"><WaterRings /></div>
		<img src={lanterns} alt="" width="740" height="1050" loading="lazy" />
	</div>
	<img class="pine" src={pine} alt="" width="991" height="564" loading="lazy" />
	<FallingLeaves />
</div>

<style>
	.scene {
		/* Between the edge of the window and the words */
		--side: calc((100vw - var(--width-page)) / 2);
		--gate: 172px;
		--lanterns: 176px;
		--pine: 250px;

		position: absolute;
		z-index: -1;
		inset: 0;
		overflow: hidden;
		/* Nothing is drawn or moved while it is out of view */
		content-visibility: auto;
		/* A soft sky, lightest where it meets the mountains */
		background: linear-gradient(transparent, rgb(36 35 33 / 6%) 45%, transparent) 0 0 / 100%
			var(--horizon) no-repeat;

		/* The painting ends in mist, not in a line. Paper on top, because a mask over moving things
		   is slow. */
		&::after {
			content: '';
			position: absolute;
			inset: auto 0 -1px;
			height: 73px;
			background: linear-gradient(
				rgb(from var(--color-old-white) r g b / 0%),
				var(--color-old-white)
			);
		}
	}

	img,
	.mirror,
	.gate,
	.cranes,
	.lanterns,
	.pine {
		position: absolute;
	}

	img {
		max-width: none;
		height: auto;
	}

	/* As high as the sky, and turned over along the horizon */
	.mirror {
		inset: var(--horizon) 0 auto;
		height: var(--horizon);
		transform: scaleY(-1);
	}

	.mirror > div {
		opacity: 0.36;
	}

	/* The whole sky. The words have their own shadow, so these stay very pale. */
	.clouds {
		position: absolute;
		inset: 0 0 auto;
		height: var(--horizon);
		color: rgb(36 35 33 / 11%);
	}

	.mirror > .clouds {
		opacity: 0.8;
	}

	/* The open water, from the horizon to the end of the section */
	.lake {
		position: absolute;
		inset: var(--horizon) 0 0;

		background: linear-gradient(rgb(36 35 33 / 2%), rgb(36 35 33 / 9%));
	}

	/* The same moving light as on the lake above. It starts softly at the horizon. */
	.glints {
		position: absolute;
		inset: var(--horizon) 0 0;
	}

	/* In the picture the lake starts at 150 of 640 */
	.shore {
		--wide: max(100vw, 1200px);

		top: calc(var(--horizon) - var(--wide) * 150 / 2400);
		left: calc(50% - var(--wide) / 2);
		width: var(--wide);
	}

	/* Its feet are at 330 of 640, a little in front of the horizon. */
	.gate {
		top: calc(var(--horizon) - var(--gate) * 0.43);
		right: 0;
		width: var(--gate);
		aspect-ratio: 1;

		/* Only the gate itself. Its reflection is a part of its own. */
		img {
			width: 100%;
			clip-path: inset(0 0 var(--water) 0);
		}
	}

	.cranes {
		top: calc(var(--horizon) - 116px);
		left: 0;
		width: 66%;
		aspect-ratio: 590 / 220;
	}

	/* Phones and tablets: in the free corner under the last words */
	.lanterns {
		right: 12px;
		bottom: 0;
		width: var(--lanterns);
		aspect-ratio: 740 / 1050;

		img {
			width: 100%;
		}
	}

	/* Around the stone, where it goes into the water */
	.rings {
		position: absolute;

		&.back {
			inset: 66.5% 46% 23% -3%;
		}

		&.front {
			inset: 74.5% 1% 13.5% 29%;
		}
	}

	.pine {
		top: 0;
		left: 0;
		width: var(--pine);
		aspect-ratio: 991 / 564;
		transform-origin: 0 60%;
		animation: sway 13s ease-in-out infinite;
	}

	/* Light wind, a stronger breath of it, and rest */
	@keyframes sway {
		0%,
		100% {
			transform: rotate(-0.4deg);
		}
		18% {
			transform: rotate(0.8deg) skewY(0.3deg);
		}
		34% {
			transform: rotate(0.1deg);
		}
		56% {
			transform: rotate(2.1deg) skewY(0.7deg);
		}
		70% {
			transform: rotate(0.9deg) skewY(0.2deg);
		}
		82% {
			transform: rotate(1.4deg) skewY(0.4deg);
		}
	}

	@media (max-width: 767px) {
		.mirror > .pine {
			opacity: 0.12;
		}
	}

	@media (min-width: 768px) {
		.scene {
			--gate: clamp(200px, min(20vw, 40svh), 300px);
			--lanterns: 92px;
			--pine: 214px;
		}

		.cranes {
			top: 0;
			left: 39.5%;
			width: min(36%, 100svh);
		}
	}

	/* From here there is room beside the words: lanterns on the left, the gate on the right */
	@media (min-width: 1400px) {
		.scene {
			--gate: clamp(230px, min(var(--side) * 1.12, 44svh), 470px);
			--lanterns: clamp(150px, min(var(--side) - 30px, 37svh), 350px);
			--pine: min(var(--side) * 0.98, 62svh);
		}

		.gate {
			right: max(-6px, calc((var(--side) - var(--gate)) / 2 - 14px));
		}

		.lanterns {
			right: auto;
			bottom: clamp(-24px, -1svh, -8px);
			left: max(8px, calc((var(--side) - var(--lanterns)) / 2 - 8px));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pine {
			animation: none;
		}
	}
</style>
