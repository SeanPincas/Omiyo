<!-- A few numbers beside each other, each with its name -->
<script lang="ts">
	interface Props {
		numbers: { value: string | number; name: string; japanese?: boolean }[];
	}

	let { numbers }: Props = $props();
</script>

<dl>
	{#each numbers as { value, name, japanese } (name)}
		<div>
			<dt>{name}</dt>
			<dd lang={japanese ? 'ja' : undefined}>{value}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: flex;
		justify-content: space-between;
		gap: calc(8 * var(--u)) calc(14 * var(--u));
		margin: 0;
	}

	div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		gap: calc(4 * var(--u));
		line-height: 1.1;
	}

	dt {
		color: var(--color-on-lacquer-faded);
		max-width: 6.6em;
		font-size: var(--text-less);
		line-height: 1.2;
	}

	dd {
		margin: 0;
		font-size: calc(33 * var(--u));
		font-weight: 500;

		&[lang] {
			font-family: var(--font-japanese);
			color: var(--color-lacquer-kana);
			font-weight: 300;
		}
	}
</style>
