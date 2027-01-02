<!-- The only way to show an icon. Choose the picture from appIcons.ts. -->
<script lang="ts">
	import type { AppIcon } from './appIcons.ts';
	import { playWithParent } from './iconMotion.ts';
	import MovingDrawing from './MovingDrawing.svelte';

	let { icon, size = 20 }: { icon: AppIcon; size?: number } = $props();

	let playing = $state(false);
</script>

<!-- Hidden from screen readers: the button or link beside it says what it does. -->
<span class="icon" aria-hidden="true" {@attach playWithParent((value) => (playing = value))}>
	{#if 'parts' in icon}
		<MovingDrawing {icon} {size} strokeWidth={1.75} animate={playing} />
	{:else}
		{@const Picture = icon}
		<Picture {size} strokeWidth={1.75} animate={playing} />
	{/if}
</span>

<style>
	.icon {
		display: inline-flex;
		flex: none;
		/* The library plays when the picture itself is touched. Ours plays with the whole button. */
		pointer-events: none;
	}

	.icon :global(> *) {
		display: flex;
	}
</style>
