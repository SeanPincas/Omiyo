<!-- One word: a hanging scroll with its character, and its other parts beside it. -->
<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import type { SampleEntry } from './sampleEntries.ts';
	import WordScroll from '#lib/features/words/WordScroll.svelte';
	import SoundedText from './SoundedText.svelte';

	let { entry }: { entry: SampleEntry } = $props();
</script>

<div class="look">
	<div class="scroll"><WordScroll written={entry.kanji} kana={entry.hiragana} /></div>

	<div class="parts">
		<h3 class="meaning">{entry.meaning}</h3>
		<SoundedText words={[[{ text: entry.hiragana }]]} />
		<div class="example">
			<SoundedText words={entry.example} />
			<p>{entry.exampleMeaning}</p>
		</div>
		<p class="category">
			<Icon icon={categoryIcon(entry.categoryIcon)} size={22} />
			{entry.category}
		</p>
	</div>
</div>

<style>
	.look {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--space-6) clamp(28px, 4.6cqi, 72px);
		height: 100%;
		padding: 0 var(--space-5) var(--space-6);
	}

	@container (min-width: 600px) {
		.look {
			flex-wrap: nowrap;
			padding: 0 var(--space-4) 0 clamp(26px, 5cqi, 64px);
		}
	}

	.scroll {
		flex: none;
		align-self: start;
	}

	/* The word itself is centered. Its sentence and category below the line start at the left. */
	.parts {
		--size: clamp(27px, 3.9cqi, 40px);

		flex: 1 1 280px;
		display: grid;
		justify-items: center;
		min-width: 0;
		max-width: 500px;
		text-align: center;
	}

	h3 {
		margin-bottom: calc(var(--tall) * 0.02);
		font-size: clamp(36px, var(--tall) * 0.13, 60px);
		line-height: 1.1;
	}

	.example {
		--place: flex-start;

		width: 100%;
		margin-top: calc(var(--tall) * 0.045);
		padding-top: calc(var(--tall) * 0.045);
		border-top: 1px solid var(--color-tile-line);
		text-align: left;

		p {
			margin-top: var(--space-2);
		}
	}

	.category {
		justify-self: start;
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-top: calc(var(--tall) * 0.045);
		color: var(--color-soft-ink);
	}
</style>
