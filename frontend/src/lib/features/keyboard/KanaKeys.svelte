<!-- All kana at once, on every screen. On phones the keys are narrower and a bit higher. -->
<script lang="ts">
	import { EraseIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Key from './Key.svelte';
	import { kanaColumns, kanaSigns } from './keys.ts';
	import LastRow from './LastRow.svelte';
	import type { ScreenKeyboard } from './screenKeyboard.svelte.ts';

	let { keyboard }: { keyboard: ScreenKeyboard } = $props();

	const columns = $derived(kanaColumns(keyboard.layout));
</script>

<div class="table">
	{#each columns as column, place (place)}
		<div class="column">
			{#each column as kana, row (row)}
				{#if kana === ' '}<span></span>
				{:else}<Key {kana} onpress={() => keyboard.type(kana)} />{/if}
			{/each}
		</div>
	{/each}
	<div class="column">
		<Key look="side" label="Backspace" repeats onpress={keyboard.erase}>
			<Icon icon={EraseIcon} size={22} />
		</Key>
		<Key look="side" label="Two dots, か to が" onpress={() => keyboard.mark('voiced')}>゛</Key>
		<Key look="side" label="Circle, は to ぱ" onpress={() => keyboard.mark('half voiced')}>゜</Key>
		<Key look="side" label="Small, つ to っ" onpress={() => keyboard.mark('small')}>小</Key>
		<Key look="side" label="Long sound" onpress={() => keyboard.type('ー')}>ー</Key>
	</div>
</div>
<LastRow {keyboard}>
	{#each kanaSigns as sign (sign)}
		<Key look="side" onpress={() => keyboard.type(sign)}>{sign}</Key>
	{/each}
</LastRow>

<style>
	.table {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr)) 52px;
		gap: 3px;
	}

	.column {
		display: grid;
		grid-template-rows: repeat(5, 41px);
		gap: 3px;
	}

	@media (max-width: 767px) {
		.table {
			grid-template-columns: repeat(11, minmax(0, 1fr));
			gap: 2px;
		}

		.column {
			grid-template-rows: repeat(5, 46px);
		}
	}
</style>
