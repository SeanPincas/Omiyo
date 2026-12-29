<!-- The lowest row of every layout: some signs, the space and Enter. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Key from './Key.svelte';
	import type { ScreenKeyboard } from './screenKeyboard.svelte.ts';

	let { keyboard, children }: { keyboard: ScreenKeyboard; children: Snippet } = $props();
</script>

<div class="last">
	{@render children()}
	<div class="space"><Key look="side" onpress={() => keyboard.type(' ')}>Space</Key></div>
	<div class="enter"><Key look="enter" onpress={() => void keyboard.enter()}>Enter</Key></div>
</div>

<style>
	.last {
		display: flex;
		gap: 3px;
		margin-top: 3px;

		> :global(.key) {
			flex: 0 0 clamp(36px, 7.6%, 56px);
		}
	}

	.space {
		flex: 1;
		display: grid;
		min-width: 0;
	}

	.enter {
		flex: 0 0 clamp(72px, 15%, 110px);
		display: grid;
	}
</style>
