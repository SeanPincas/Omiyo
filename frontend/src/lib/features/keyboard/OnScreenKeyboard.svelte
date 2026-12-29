<!--
	A keyboard for people without Japanese keys. The round button at the lower left of every page opens
	and closes it, and it types into the field that was used last.
-->
<script lang="ts">
	import { flushSync, onMount } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { KeyboardIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { fromButton } from './fromButton.ts';
	import { inOpenDialog } from './inOpenDialog.ts';
	import KeyboardPanel from './KeyboardPanel.svelte';
	import { inside, middle } from './place.ts';
	import { ScreenKeyboard } from './screenKeyboard.svelte.ts';

	const keyboard = new ScreenKeyboard();
	let button = $state<HTMLButtonElement>()!;
	let panel = $state<HTMLElement>();
	let place = $state({ x: 0, y: 0 });
	/** Also true while it shrinks back into the button */
	let shown = $state(false);
	let moving: Animation | undefined;

	onMount(() => keyboard.remember());

	const windowSize = () => ({ width: document.documentElement.clientWidth, height: innerHeight });
	const panelSize = () => ({ width: panel?.offsetWidth ?? 0, height: panel?.offsetHeight ?? 0 });

	function toggle() {
		keyboard.open = !keyboard.open;
		// Pressed again on the way: it turns around
		if (moving) return moving.reverse();
		if (keyboard.open) {
			// It has to be on the page to know its size
			flushSync(() => (shown = true));
			settle();
		}
		if (!panel) return;
		moving = fromButton(panel, button, keyboard.open ? 'open' : 'close');
		moving.onfinish = () => {
			moving = undefined;
			// In the same moment, so it does not flash at its full size
			flushSync(() => (shown = keyboard.open));
		};
	}

	function settle() {
		const { field } = keyboard;
		const { x, y, covers } = middle(panelSize(), windowSize(), field?.getBoundingClientRect());
		flushSync(() => (place = { x, y }));
		field?.focus({ preventScroll: true });
		// No room beside the field, so the page moves until it can be seen
		if (covers && field) {
			const scroller = field.closest('dialog') ?? window;
			scroller.scrollBy({ top: field.getBoundingClientRect().bottom + 38 - y, behavior: 'smooth' });
		}
	}

	const move = (right: number, down: number) =>
		(place = inside({ x: place.x + right, y: place.y + down }, panelSize(), windowSize()));

	/** While it is open, a phone does not show its own keyboard too. */
	$effect(() => {
		if (!keyboard.open) return;
		const quiet = new SvelteMap<HTMLElement, string>();
		const hush = (event?: FocusEvent) => {
			const field = event ? event.target : keyboard.field;
			if (!(field instanceof HTMLElement) || quiet.has(field) || !field.matches('input, textarea'))
				return;
			quiet.set(field, field.inputMode);
			field.inputMode = 'none';
		};
		hush();
		document.addEventListener('focusin', hush);
		return () => {
			document.removeEventListener('focusin', hush);
			for (const [field, mode] of quiet) {
				if (mode) field.inputMode = mode;
				else field.removeAttribute('inputmode');
			}
		};
	});
</script>

<svelte:document onfocusin={keyboard.follow} />
<svelte:window onresize={() => keyboard.open && move(0, 0)} />

<div class="keyboard" {@attach inOpenDialog}>
	<button
		bind:this={button}
		type="button"
		class={['round', { open: keyboard.open }]}
		aria-label="Keyboard"
		title="Keyboard"
		aria-expanded={keyboard.open}
		onpointerdown={(event) => event.preventDefault()}
		onclick={toggle}
	>
		<Icon icon={KeyboardIcon} size={26} />
	</button>
	{#if shown}
		<div class="place" style:left="{place.x}px" style:top="{place.y}px" bind:this={panel}>
			<KeyboardPanel {keyboard} onmove={move} onclose={toggle} />
		</div>
	{/if}
</div>

<style>
	.round {
		position: fixed;
		z-index: 60;
		bottom: 16px;
		left: 16px;
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background-color: var(--color-sun-red);
		box-shadow: 0 6px 18px rgb(36 35 33 / 28%);
		color: var(--color-on-sun-red);
		cursor: pointer;
		transition: background-color 200ms ease;

		&:hover {
			background-color: var(--color-sun-red-dark);
		}

		&:active {
			transform: scale(0.96);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	.open {
		background-color: var(--color-ink);
	}

	.place {
		position: fixed;
		z-index: 61;
		width: min(100vw - 16px, 460px);

		@media (min-width: 768px) {
			width: 720px;
		}
	}
</style>
