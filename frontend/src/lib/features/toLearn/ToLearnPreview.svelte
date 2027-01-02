<!-- A few of the words for later, under the categories. A click opens the whole list. -->
<script lang="ts">
	import { NextIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { writingOf } from '#lib/features/words/wordText.ts';
	import type { ToLearnPage } from '#lib/types/backend.ts';

	let { list, onopen }: { list: ToLearnPage; onopen: () => void } = $props();

	/** More than fit. Those that do not fit whole are left out by the box. */
	const SHOWN = 6;
</script>

<button type="button" class="red-lines" aria-haspopup="dialog" onclick={onopen}>
	<span class="top">
		To learn
		{#if list.total}<span class="number">{list.total}</span>{/if}
	</span>
	{#if !list.total}<span class="none">No words yet</span>{/if}
	<span class="words" hidden={!list.total}>
		{#each list.items.slice(0, SHOWN) as word (word.id)}
			<span class={[!word.kanji && 'no-kanji']}><Japanese text={writingOf(word)} /></span>
		{/each}
	</span>
	<span class="go">Open <Icon icon={NextIcon} size={18} /></span>
</button>

<style>
	button {
		/* Fills the room that the categories leave, but never gets much taller than what is in it */
		flex: 1 0 auto;
		max-height: max(156px, calc(172 * var(--u)));
		display: grid;
		grid-template-rows: auto 1fr auto;
		align-items: center;
		gap: 2px;
		width: 100%;
		padding: 13px 16px;
		border-radius: var(--radius-large);
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
		/* It lies on the page, so it needs less shadow than a dialog */
		box-shadow:
			inset 0 0 0 5px var(--color-sheet),
			inset 0 0 0 6px var(--color-practice-line-pale),
			0 6px 16px rgb(36 35 33 / 8%);

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: calc(18 * var(--u));
		font-weight: 600;
	}

	/* One line. A word that does not fit goes to the next one, which is not shown. */
	.words {
		display: flex;
		flex-wrap: wrap;
		gap: 0 14px;
		height: calc(38 * var(--u));
		overflow: hidden;
		font-size: calc(29 * var(--u));
		font-weight: 300;
		line-height: calc(38 * var(--u));
		white-space: nowrap;
	}

	.none {
		color: var(--color-faded-ink);
	}

	[hidden] {
		display: none;
	}

	.go {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--color-sun-red);
		font-weight: 600;
	}

	button:hover .go {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
</style>
