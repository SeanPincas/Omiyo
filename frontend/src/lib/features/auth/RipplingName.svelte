<!-- "Omiyo", which ripples into Japanese and back. When: nameShow.svelte.ts -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { inJapanese, NameShow } from './nameShow.svelte.ts';
	import RippledText from './RippledText.svelte';

	let { inView }: { inView: boolean } = $props();

	const show = new NameShow(() => inView);
</script>

{#snippet name()}Omiyo{/snippet}

{#snippet japanese()}
	<span class="other">
		<span class="written"><Japanese text={inJapanese.written} /></span>
		<span class="sound"><Reading of={inJapanese.kana} dash /></span>
	</span>
{/snippet}

<!-- To a screen reader it is always the name -->
<p class="name">
	<span class="read-aloud">Omiyo</span>
	{#if show.changing}
		<RippledText>{@render (show.japanese ? name : japanese)()}</RippledText>
		<RippledText coming>{@render (show.japanese ? japanese : name)()}</RippledText>
	{:else}
		<span aria-hidden="true">{@render (show.japanese ? japanese : name)()}</span>
	{/if}
</p>

<style>
	/* Both writings have the same place and height, so the words below never move */
	.name {
		display: grid;
		height: 1em;
		font-size: clamp(56px, min(6.4vw, 12svh), 124px);
		font-weight: 500;
		line-height: 1;
		letter-spacing: -0.03em;
		white-space: nowrap;

		> :global(*) {
			grid-area: 1 / 1;
		}
	}

	.read-aloud {
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	/* The characters, with the sound under them */
	.other {
		display: grid;
		justify-items: start;
	}

	.written {
		font-size: 0.68em;
		font-weight: 400;
		line-height: 1;
	}

	.sound {
		margin-top: 0.15em;
		font-size: clamp(15px, 0.2em, 24px);
		font-weight: 400;
		letter-spacing: normal;
	}
</style>
