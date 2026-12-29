<!-- The usual letters. In a Japanese field they still turn into kana. -->
<script lang="ts">
	import { EraseIcon, ShiftIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Key from './Key.svelte';
	import { letterRows, letterSigns } from './keys.ts';
	import LastRow from './LastRow.svelte';
	import type { ScreenKeyboard } from './screenKeyboard.svelte.ts';

	let { keyboard }: { keyboard: ScreenKeyboard } = $props();
</script>

{#each letterRows as row, place (place)}
	<div class="row" style:--keys={row.length}>
		{#if place === letterRows.length - 1}
			<div class="wide">
				<Key
					look="side"
					label="Capital letter"
					pressed={keyboard.shift}
					onpress={() => (keyboard.shift = !keyboard.shift)}
				>
					<Icon icon={ShiftIcon} size={22} />
				</Key>
			</div>
		{/if}
		{#each row as letter (letter)}
			<div>
				<Key onpress={() => keyboard.type(letter)}>
					{keyboard.shift ? letter.toUpperCase() : letter}
				</Key>
			</div>
		{/each}
		{#if place === letterRows.length - 1}
			<div class="wide">
				<Key look="side" label="Backspace" repeats onpress={keyboard.erase}>
					<Icon icon={EraseIcon} size={22} />
				</Key>
			</div>
		{/if}
	</div>
{/each}
<LastRow {keyboard}>
	{#each letterSigns as sign (sign)}
		<Key look="side" onpress={() => keyboard.type(sign)}>{sign}</Key>
	{/each}
</LastRow>

<style>
	.row {
		display: flex;
		justify-content: center;
		gap: 3px;
		margin-bottom: 3px;

		> div {
			display: grid;
			width: calc((100% - 27px) / 10);
		}

		> .wide {
			width: calc((100% - 27px) / 10 * 1.4);
		}
	}
</style>
