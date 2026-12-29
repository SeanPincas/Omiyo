<!--
	Something written in ink. When `written` changes, the old ink blurs away and the new ink appears
	in the same place.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { blur } from 'svelte/transition';

	interface Props {
		/** What the children show */
		written: unknown;
		children: Snippet;
	}

	let { written, children }: Props = $props();

	const FADE = 650;
	const ink = (delay: number) =>
		prefersReducedMotion.current ? { duration: 0 } : { duration: FADE, amount: 7, delay };
</script>

<div class="paper">
	{#key written}
		<div class="ink" in:blur={ink(FADE * 0.7)} out:blur={ink(0)}>{@render children()}</div>
	{/key}
</div>

<style>
	.paper {
		display: grid;
		height: 100%;
	}

	/* The old and the new writing share one place while they change */
	.ink {
		grid-area: 1 / 1;
		display: grid;
		place-content: center;
		justify-items: center;
		text-align: center;
	}
</style>
