<!-- A button with only an icon. The label says what it does to people who cannot see it. -->
<script lang="ts">
	import type { AppIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';

	interface Props {
		icon: AppIcon;
		label: string;
		disabled?: boolean;
		/** For a button that opens something: whether it is open. */
		expanded?: boolean;
		onclick?: (event: MouseEvent) => void;
	}

	let { icon, label, disabled = false, expanded, onclick }: Props = $props();
</script>

<button
	class="button button-icon"
	type="button"
	aria-label={label}
	title={label}
	aria-expanded={expanded}
	{disabled}
	{onclick}
>
	<Icon {icon} />
</button>
