<!-- A few of the user's words, with a search over all of them. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { resolve } from '$app/paths';
	import { SearchIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Word, WordPage } from '#lib/types/backend.ts';

	interface Props {
		words: Word[];
		total: number;
		/** How many fit. */
		amount: number;
	}

	let { words, total, amount }: Props = $props();

	const PAUSE = 250;

	let search = $state('');
	/** The answer for a search, or what went wrong */
	let found = $state.raw<Word[] | 'failed'>();
	let timer: ReturnType<typeof setTimeout>;
	const shown = $derived(Array.isArray(found) ? found : words);

	function look() {
		clearTimeout(timer);
		if (!search.trim()) found = undefined;
		else timer = setTimeout(() => void ask(), PAUSE);
	}

	// A word was saved or changed, so what was found may be old
	$effect(() => {
		void words;
		untrack(() => search.trim() && void ask());
	});

	async function ask() {
		const asked = search.trim();
		const address = `${resolve('/(app)/words/search')}?text=${encodeURIComponent(asked)}`;
		const answer = await fetch(address)
			.then((response) => (response.ok ? (response.json() as Promise<WordPage>) : undefined))
			.catch(() => undefined);
		if (asked === search.trim()) found = answer?.items ?? 'failed';
	}
</script>

<section aria-labelledby="words-title" style:--amount={amount}>
	<div class="top box-top">
		<h2 id="words-title">Words</h2>
		<span>{total}</span>
	</div>
	<label class="search">
		<Icon icon={SearchIcon} />
		<input
			type="search"
			aria-label="Search your words"
			placeholder="Search words"
			maxlength="100"
			bind:value={search}
			oninput={look}
		/>
	</label>

	<ul class={[amount > 5 && 'many', amount < 5 && 'few']}>
		{#each shown.slice(0, amount) as word (word.id)}
			{@render row(word)}
		{/each}
	</ul>
	<p class="message" role="status">
		{#if found === 'failed'}The search did not work. Please try again.
		{:else if found?.length === 0}No word matches.
		{:else if total === 0}Your words will be here. Add the first one.{/if}
	</p>
	{#if total > 0}<MoreLink href={resolve('/(app)/words')}>Open all words</MoreLink>{/if}
</section>

{#snippet row(word: Word)}
	<li style:--letters={writingOf(word).length}>
		<span class="writing"><Japanese text={writingOf(word)} /></span>
		<span class="about">
			<span class="meaning">{word.meaning}</span>
			<span class="reading"><Reading of={kanaOf(word)} dash spelled={!word.kanji} /></span>
		</span>
	</li>
{/snippet}

<style>
	section {
		container-type: inline-size;
	}

	.top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;

		span {
			color: var(--color-faded-ink);
		}
	}

	.search {
		display: flex;
		align-items: center;
		gap: 10px;
		border-bottom: 1.5px solid var(--color-ink);
		cursor: text;

		&:focus-within {
			border-color: var(--color-sun-red);
			box-shadow: 0 1.5px 0 var(--color-sun-red);
		}
	}

	input {
		width: 100%;
		min-width: 0;
		height: calc(20px + 2 * var(--box-space, 12px));
		padding: 0;
		border: 0;
		outline: none; /* The line under it shows the focus */
		background: none;
		color: inherit;
		font: inherit;

		&::placeholder {
			color: var(--color-faded-ink);
			opacity: 1;
		}
	}

	ul {
		--big: calc(54 * var(--u, 1px));
		--column: min(calc(78 * var(--u, 1px)), 27cqi);

		margin: 0;
		padding: 0;
		list-style: none;

		&.few {
			--big: calc(84 * var(--u, 1px));
			--column: min(calc(112 * var(--u, 1px)), 34cqi);
		}

		&.many {
			--big: calc(38 * var(--u, 1px));
			--column: min(calc(62 * var(--u, 1px)), 25cqi);
		}
	}

	/* Below 1400px the list is as wide as the page, so it takes two columns */
	@media (min-width: 768px) and (max-width: 1399px) {
		ul {
			--list: 420px;
			--column: 98px;

			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--space-6);
		}
	}

	@media (max-width: 767px) {
		ul {
			--list: 300px;
			--column: min(94px, 33cqi);
		}
	}

	li {
		display: grid;
		grid-template-columns: var(--column) minmax(0, 1fr);
		align-items: center;
		min-height: calc(var(--list, 485px) / var(--amount));
		border-bottom: 1px solid var(--color-line);
	}

	/* A long word is written smaller, so the meanings stay in one line. The longest take two lines, so
	   they never run into the meaning. */
	.writing {
		padding-right: var(--space-2);
		font-size: clamp(15px, calc((var(--column) - 16px) / var(--letters)), var(--big));
		font-weight: 300;
		line-height: 1.1;
	}

	.about {
		display: grid;
		line-height: 1.3;
	}

	.meaning {
		overflow: hidden;
		font-size: calc(21 * var(--u, 1px));
		line-height: 1.4; /* Room for the tails of g and y */
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.reading {
		font-size: max(15px, calc(16 * var(--u, 1px)));
	}

	.few .meaning {
		font-size: calc(25 * var(--u, 1px));
	}

	.few .reading {
		font-size: calc(19 * var(--u, 1px));
	}

	/* Meaning and sound on one line, when there is room */
	@container (min-width: 300px) {
		.many .about {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: baseline;
			gap: var(--space-2);
		}
	}

	.many .meaning {
		font-size: max(15px, calc(17 * var(--u, 1px)));
	}

	.many .reading {
		font-size: max(15px, calc(15 * var(--u, 1px)));
	}

	.reading > :global(.reading) {
		column-gap: 0.2em;
		justify-content: flex-start;
	}

	.message {
		color: var(--color-faded-ink);

		&:not(:empty) {
			padding: var(--space-3) 0;
		}
	}

	section > :global(.more) {
		margin-top: calc(var(--box-space, 12px) - 5px);
	}

	/* Beside the paper, the rows share the height that is left */
	@media (min-width: 1400px) {
		section {
			display: flex;
			flex-direction: column;
		}

		ul {
			flex: 0 1 auto;
			display: grid;
			grid-template-rows: repeat(var(--amount), 1fr); /* All rows are equally high */
			height: 100%;
			min-height: 0;

			&:empty {
				display: none;
			}
		}

		li {
			min-height: 0;
		}
	}

	/* A narrow column beside the paper */
	@container (max-width: 225px) {
		.meaning {
			font-size: calc(19 * var(--u, 1px));
		}

		.few .meaning {
			font-size: calc(21 * var(--u, 1px));
		}

		.reading,
		.few .reading {
			font-size: 15px;
		}
	}
</style>
