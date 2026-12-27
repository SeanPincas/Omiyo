<!-- Turns one thing on or off right away. In a form that is saved later, use Choices. -->
<script lang="ts">
	interface Props {
		label: string;
		on?: boolean;
		disabled?: boolean;
		onchange?: (on: boolean) => void;
	}

	let { label, on = $bindable(false), disabled = false, onchange }: Props = $props();

	function flip() {
		on = !on;
		onchange?.(on);
	}
</script>

<button
	class="switch"
	type="button"
	role="switch"
	aria-checked={on}
	aria-label={label}
	{disabled}
	onclick={flip}
>
	<span class="switch-track" lang="ja" aria-hidden="true">
		<span class="switch-off">切</span><span class="switch-on">入</span>
	</span>
	<span class="switch-text">{label}</span>
	<span class="switch-state" aria-hidden="true">{on ? 'On' : 'Off'}</span>
</button>
