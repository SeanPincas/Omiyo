<!-- The sun for light keys, the moon for dark ones. -->
<script lang="ts">
	import { MoonIcon, SunIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	let { light = $bindable() }: { light: boolean } = $props();
</script>

<button
	type="button"
	role="switch"
	aria-checked={light}
	aria-label="Light keyboard"
	class={{ light }}
	onpointerdown={(event) => event.preventDefault()}
	onclick={() => (light = !light)}
>
	<span class="knob"></span>
	<span class="sun"><Icon icon={SunIcon} size={16} /></span>
	<span class="moon"><Icon icon={MoonIcon} size={15} /></span>
</button>

<style>
	button {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 58px;
		height: 28px;
		padding: 0 6px;
		border: 1.5px solid transparent;
		border-radius: 28px;
		background-color: var(--key-side);
		color: inherit;
		cursor: pointer;

		/* A larger place to press than what is seen */
		&::after {
			content: '';
			position: absolute;
			inset: -9px -4px;
		}

		&:hover {
			border-color: var(--color-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	.knob {
		position: absolute;
		top: 1.5px;
		left: 2px;
		width: 25px;
		height: 22px;
		border-radius: 22px;
		background-color: var(--color-on-ink);
		transform: translateX(26px);
		transition:
			transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
			background-color 260ms ease;
	}

	.sun,
	.moon {
		position: relative;
		display: grid;
	}

	.sun {
		opacity: 0.6;
	}

	.moon {
		color: var(--color-ink);
	}

	.light {
		.knob {
			background-color: var(--color-sun-red);
			transform: none;
		}

		.sun {
			color: var(--color-on-sun-red);
			opacity: 1;
		}

		.moon {
			opacity: 0.55;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.knob {
			transition: none;
		}
	}
</style>
