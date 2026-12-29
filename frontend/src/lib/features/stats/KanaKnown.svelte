<!-- The table of one kana alphabet. Letters that are in none of the user's words are faint. -->
<script lang="ts">
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import { LETTERS } from './kanaTable.ts';

	interface Props {
		name: string;
		/** 11 columns of 5. An empty text is an empty place. */
		table: string[];
		known: string[];
	}

	let { name, table, known }: Props = $props();
</script>

<section>
	<div class="line">
		<h3>{name}</h3>
		<p><strong>{known.length}</strong> of {LETTERS}</p>
	</div>
	<div class="table">
		{#each table as letter, place (place)}
			<span class={{ unknown: !known.includes(letter) }}>
				{#if letter}<span class="kana" lang="ja">{letter}</span><small>
						{kanaToRomaji(letter)}
					</small>{/if}
			</span>
		{/each}
	</div>
</section>

<style>
	.line {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	p {
		color: var(--color-faded-ink);
	}

	strong {
		color: var(--color-ink);
		font-size: calc(22 * var(--u));
		font-weight: 500;
	}

	.table {
		display: grid;
		grid-template-rows: repeat(5, calc(37 * var(--u)));
		grid-auto-flow: column;
		justify-content: space-between;

		> span {
			display: grid;
			align-content: start;
			justify-items: center;
			font-size: calc(19 * var(--u));
			line-height: 1.05;
		}
	}

	small {
		font-size: max(12px, calc(13 * var(--u)));
		line-height: 1;
	}

	.unknown {
		opacity: 0.26;
	}
</style>
