<!-- Picks one of the icons in categoryIcons.ts. Sends its name with the form. -->
<script lang="ts">
	import { categoryIcon, categoryIconNames } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	let { name, chosen }: { name: string; chosen: string } = $props();
</script>

<fieldset>
	<legend>Icon</legend>
	<div>
		{#each categoryIconNames as icon (icon)}
			<label>
				<input
					type="radio"
					{name}
					value={icon}
					checked={icon === chosen}
					aria-label={icon.replaceAll('-', ' ')}
				/>
				<Icon icon={categoryIcon(icon)} size={26} />
			</label>
		{/each}
	</div>
</fieldset>

<style>
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: var(--space-2);
		padding: 0;
		font-size: var(--text-small);
		font-weight: 600;
	}

	div {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(48px, 1fr));
		gap: 6px;
	}

	label {
		position: relative;
		display: grid;
		place-items: center;
		height: 48px;
		border: 1px solid var(--color-tile-line);
		border-radius: 12px;
		cursor: pointer;

		&:hover {
			background-color: var(--color-selected);
		}

		&:has(:checked) {
			border-color: var(--color-ink);
			background-color: var(--color-ink);
			color: var(--color-on-ink);
		}

		&:has(:focus-visible) {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	input {
		position: absolute;
		opacity: 0;
	}
</style>
