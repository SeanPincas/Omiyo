<!-- A small working picture of the word list, with made-up entries. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import EntryScroll from './EntryScroll.svelte';
	import { sampleEntries, searchEntries } from './sampleEntries.ts';

	let search = $state('');
	let chosen = $state.raw(sampleEntries[0]);
	const found = $derived(searchEntries(search));
</script>

<section id="features" class="background-stain" aria-labelledby="features-title">
	<div class="page-width">
		<h2 id="features-title" class="text-section">Keep every part of a word together.</h2>
		<p class="text-lead">Writing, readings, meaning, notes and an example, all in one entry.</p>

		<div class="panel">
			<div class="list">
				<div class="search">
					<TextField
						label="Search"
						type="search"
						placeholder="Word or meaning"
						bind:value={search}
					/>
				</div>
				<div class="words">
					{#each found as entry (entry.kanji)}
						<button
							type="button"
							aria-pressed={entry === chosen}
							aria-label="{entry.kanji}, {entry.meaning}"
							onclick={() => (chosen = entry)}
						>
							<span class="japanese-word"><Japanese text={entry.kanji} /></span>
							<span class="about">
								<span class="meaning">{entry.meaning}</span>
								<span class="reading"><Reading of={entry.hiragana} /></span>
							</span>
						</button>
					{/each}
				</div>
				<p class="none" role="status">
					{#if found.length === 0}No sample word matches. Try “rain” or “inu”.{/if}
				</p>
			</div>

			<div class="details">
				<EntryScroll entry={chosen} />
			</div>
		</div>

		<p class="note">Sample entries. Yours will be the words you add.</p>
	</div>
</section>

<style>
	section {
		padding: var(--section-space) 0;
	}

	.text-lead {
		margin-top: var(--space-4);
	}

	.panel {
		overflow: hidden;
		margin-top: var(--space-6);
		border: 1px solid var(--color-line);
		border-radius: var(--radius-large);
		background-color: var(--color-paper);
	}

	.list {
		padding: var(--space-5) 0 var(--space-2);
		border-bottom: 1px solid var(--color-line);
	}

	.search {
		padding: 0 var(--space-5) var(--space-3);
	}

	/* Phones: a row to swipe */
	.words {
		display: flex;
		overflow-x: auto;
		padding: 0 var(--space-3) var(--space-2);
		scrollbar-width: none;
	}

	button {
		flex: none;
		min-width: 56px;
		min-height: 48px;
		padding: var(--space-2) var(--space-3);
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;

		&:hover {
			background-color: var(--color-old-white);
		}

		&[aria-pressed='true'] {
			background-color: var(--color-selected);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: -2px;
		}
	}

	.reading {
		font-size: 15px;
		line-height: 1.2;
	}

	.meaning {
		display: none;
	}

	.none {
		padding: 0 var(--space-5);
	}

	/* The scroll sizes itself from --tall, the height it can fill */
	.details {
		--tall: clamp(290px, 104cqi, 440px);

		container-type: inline-size;
	}

	.note {
		margin-top: var(--space-4);
		font-size: var(--text-small);
	}

	@media (min-width: 768px) {
		.panel {
			display: grid;
			grid-template-columns: 270px 1fr;
			margin-top: 40px;

			@media (min-width: 1024px) {
				grid-template-columns: clamp(270px, 17.6vw, 330px) 1fr;
				margin-top: var(--space-5);
			}
		}

		.list {
			border-right: 1px solid var(--color-line);
			border-bottom: 0;
		}

		.words {
			display: block;
			padding: 0;
		}

		button {
			display: flex;
			align-items: center;
			gap: var(--space-4);
			width: 100%;
			padding: 10px var(--space-5);
			border-radius: 0;
			text-align: left;
		}

		.japanese-word {
			min-width: 56px;
			/* This font draws a little above the middle of its line */
			padding-top: 0.1em;
			font-size: 30px;
			line-height: 1.1;
		}

		.about {
			display: grid;
			justify-items: start;
		}

		.meaning {
			display: inline;
			font-size: var(--text-lead);
			line-height: 1.2;
		}

		.none {
			padding-top: var(--space-3);
		}

		.details {
			min-height: 460px;
		}

		@media (min-width: 1024px) {
			button {
				min-height: clamp(38px, 6.2svh, 60px);
				padding-block: 2px;
			}

			.reading {
				line-height: 1.1;
			}

			.japanese-word {
				font-size: clamp(26px, 4.4svh, 34px);
			}

			.meaning {
				font-size: clamp(18px, 2.7svh, 22px);
				line-height: 1.1;
			}

			/* Keeps the panel the same height while searching */
			.words {
				min-height: calc(6 * clamp(38px, 6.2svh, 60px));
			}

			.details {
				--tall: 100cqh;

				container-type: size;
				min-height: 0;
			}
		}
	}
</style>
