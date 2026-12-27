<script lang="ts">
	import Reading from '#lib/components/ui/Reading.svelte';
	import { categories } from './sampleEntries.ts';
</script>

<section class="background-stain-soft" aria-labelledby="categories-title">
	<div class="page-width content">
		<div>
			<h2 id="categories-title" class="text-section">Find words by the way you remember them.</h2>
			<p class="text-lead">
				Start with ten categories and add your own. General always shows everything together.
			</p>
		</div>
		<div>
			<p class="general"><span>General</span> all your words</p>
			<ul>
				{#each categories as category (category.name)}
					<li>
						{category.name}
						<span class="word">
							<span class="japanese-word" lang="ja">{category.word}</span>
							<Reading of={category.reading} />
						</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	section {
		padding: var(--section-space) 0;
	}

	.content {
		display: grid;
		gap: var(--space-6);
	}

	.text-lead {
		max-width: 400px;
		margin-top: var(--space-5);
	}

	.general,
	li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-4);
	}

	.general {
		max-width: none;
		padding-bottom: var(--space-4);
		border-bottom: 2px solid var(--color-ink);

		span {
			font-size: var(--text-heading);
			font-weight: 500;
			line-height: 1.2;
		}
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
		column-gap: var(--space-6);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		padding: 13px 0;
		border-bottom: 1px solid var(--color-field-line);
		font-weight: 500;
	}

	.word {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: flex-end;
		column-gap: var(--space-2);
		font-weight: 400;
	}

	@media (min-width: 768px) {
		.content {
			grid-template-columns: 5fr 7fr;
			gap: clamp(48px, 6.6vw, 96px);
		}

		li {
			align-items: center;
			padding-block: clamp(6px, 1.4svh, 20px);
		}

		/* The reading under the word, so every row is equally high */
		.word {
			flex: none;
			flex-direction: column;
			align-items: flex-end;
			line-height: 1.3;
		}
	}
</style>
