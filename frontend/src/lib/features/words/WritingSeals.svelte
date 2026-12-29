<!-- "Write it in": Hiragana, Katakana or Kanji. Three name seals, and the chosen one is stamped in red. -->
<script lang="ts">
	import { writings, type Writing } from './writing.ts';

	let { value = $bindable() }: { value: Writing } = $props();

	const id = $props.id();
</script>

<fieldset>
	<legend>Write it in</legend>
	{#each writings as writing (writing.value)}
		<label>
			<input type="radio" name="{id}-writing" value={writing.value} bind:group={value} />
			<span class="seal" lang="ja" aria-hidden="true">{writing.sign}</span>
			{writing.text}
		</label>
	{/each}
</fieldset>

<style>
	fieldset {
		display: flex;
		gap: clamp(10px, 1.2vw, 20px);
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	/* The seals say enough by themselves. Screen readers still get the question. */
	legend {
		position: absolute;
		clip-path: inset(50%);
	}

	label {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 3px;
		min-width: 72px;
		color: var(--color-soft-ink);
		font-size: var(--text-small);
		line-height: 1.3;
		cursor: pointer;
	}

	@media (max-width: 359px) {
		fieldset {
			gap: 4px;
		}

		label {
			min-width: 66px;
		}
	}

	/* A low window: the name beside its seal */
	@media (min-width: 1400px) and (max-height: 740px) {
		label {
			grid-auto-flow: column;
			align-items: center;
			gap: 8px;
		}
	}

	/* Still there for the keyboard and screen readers, only not visible */
	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	.seal {
		--size: calc(54 * var(--u, 1px));

		display: grid;
		place-items: center;
		width: var(--size);
		height: var(--size);
		border: 1.5px solid var(--color-field-line);
		border-radius: 11px;
		font-size: calc(var(--size) * 0.6);
		line-height: 1;
		transition:
			transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
			background-color 120ms ease;
	}

	label:hover .seal {
		border-color: var(--color-sun-red);
		color: var(--color-sun-red-dark);
	}

	/* Pressed on the paper a little crooked, with a white line inside */
	label:has(input:checked) {
		color: var(--color-ink);
		font-weight: 600;

		.seal {
			border-color: var(--color-sun-red);
			background-color: var(--color-sun-red);
			box-shadow:
				inset 0 0 0 2px var(--color-sun-red),
				inset 0 0 0 3.5px rgb(255 255 255 / 85%);
			color: var(--color-on-sun-red);
			transform: rotate(-4deg);
		}
	}

	label:has(input:focus-visible) .seal {
		outline: 2px solid var(--color-sun-red);
		outline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.seal {
			transition: none;
		}
	}
</style>
