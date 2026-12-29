<!--
	Writing that ripples away like a reflection in water, or with `coming` settles out of the ripple.
	Like the reflections on the lake (landing/ripple.ts) it is cut into thin strips. Each sways a little
	after the one above it, so waves travel down through the letters.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { RIPPLE_TIME } from './nameShow.svelte.ts';

	let { coming = false, children }: { coming?: boolean; children: Snippet } = $props();

	const STRIPS = 44;
	/** Room for letters that hang below the line, in parts of the height */
	const BELOW = 0.34;

	const cut = (strip: number) => {
		const part = (100 * (1 + BELOW)) / STRIPS;
		// A little overlap, so no line shows between two strips
		return `inset(${strip * part}% -50% ${100 - (strip + 1) * part - 0.6}%)`;
	};
</script>

<span class={['ripple', { coming }]} style:--time="{RIPPLE_TIME}ms" aria-hidden="true">
	{#each { length: STRIPS }, strip (strip)}
		<span class="strip" style:clip-path={cut(strip)} style:--at={strip / STRIPS}>
			{@render children()}
		</span>
	{/each}
</span>

<style>
	/* 0 is still water, 1 is so rippled that nothing can be read. A registered number can move. */
	@property --rippled {
		syntax: '<number>';
		inherits: true;
		initial-value: 0;
	}

	@property --travel {
		syntax: '<number>';
		inherits: true;
		initial-value: 0;
	}

	.ripple {
		display: grid;
		animation:
			ripple calc(var(--time) * 0.54) ease-in both,
			travel var(--time) linear both;

		&.coming {
			animation:
				ripple calc(var(--time) * 0.54) calc(var(--time) * 0.46) ease-in reverse both,
				travel var(--time) linear both;
		}
	}

	/* All strips lie on each other, and each shows only its own part */
	.strip {
		--waves: 3.4;
		--sway: calc(sin((var(--at) * var(--waves) - var(--travel)) * 1turn) * var(--rippled));

		grid-area: 1 / 1;
		height: 1em;
		opacity: calc(1.7 - 1.7 * var(--rippled));
		transform: translateX(calc(var(--sway) * (0.05em + 0.07em * var(--at))));
	}

	@keyframes ripple {
		from {
			--rippled: 0;
		}
		to {
			--rippled: 1;
		}
	}

	@keyframes travel {
		from {
			--travel: 0;
		}
		to {
			--travel: 1.5;
		}
	}
</style>
