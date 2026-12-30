<!-- One key. It never takes the text cursor away from the field. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';

	interface Props {
		/** Read aloud, when the key shows a picture or a sign */
		label?: string;
		/** A Japanese character. Its English sound stands beside it. */
		kana?: string;
		look?: 'letter' | 'side' | 'enter';
		pressed?: boolean;
		/** Goes on while the key is held */
		repeats?: boolean;
		onpress: () => void;
		children?: Snippet;
	}

	let {
		label,
		kana,
		look = 'letter',
		pressed,
		repeats = false,
		onpress,
		children
	}: Props = $props();

	let timer: ReturnType<typeof setTimeout>;

	function hold(event: PointerEvent) {
		event.preventDefault();
		if (!repeats) return;
		const again = () => {
			onpress();
			timer = setTimeout(again, 70);
		};
		timer = setTimeout(again, 450);
	}

	const release = () => clearTimeout(timer);
	$effect(() => release);
</script>

<button
	type="button"
	class={['key', look]}
	aria-label={label}
	aria-pressed={pressed}
	onpointerdown={hold}
	onpointerup={release}
	onpointerleave={release}
	onpointercancel={release}
	onmousedown={(event) => event.preventDefault()}
	onclick={onpress}
>
	{#if kana}
		<span class="character" lang="ja">{kana}</span>
		<span class="sound">{kanaToRomaji(kana)}</span>
	{:else}
		{@render children?.()}
	{/if}
</button>

<style>
	.key {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 5px;
		min-width: 0;
		height: 100%;
		min-height: 41px;
		padding: 0;
		border: 1.5px solid transparent;
		border-radius: 8px;
		background-color: var(--key);
		color: inherit;
		font: inherit;
		font-size: 19px;
		line-height: 1;
		cursor: pointer;
		touch-action: manipulation;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 1px;
		}
	}

	.side {
		background-color: var(--key-side);
		font-size: 17px;
	}

	.character {
		font-size: 22px;
		font-weight: 300;
	}

	.sound {
		font-size: 15px;
		opacity: 0.76;
	}

	/* Phones: the sound stands under the character, because eleven keys share the width */
	@media (max-width: 767px) {
		.key {
			flex-direction: column;
			gap: 3px;
			border-radius: 6px;
		}

		.character {
			font-size: clamp(20px, 6.2vw, 26px);
		}

		.sound {
			font-size: clamp(11px, 3.4vw, 14px);
			letter-spacing: -0.02em;
		}
	}

	@media (hover: hover) {
		.key:hover {
			border-color: var(--color-sun-red);
		}
	}

	/* Being pressed, or switched on */
	.key:active,
	.key[aria-pressed='true'],
	.enter {
		border-color: var(--color-sun-red);
		background-color: var(--color-sun-red);
		color: var(--color-on-sun-red);

		.sound {
			opacity: 1;
		}
	}

	.enter {
		font-size: 17px;
		font-weight: 600;

		&:active {
			background-color: var(--color-sun-red-dark);
		}
	}

	/* It is red already, so its line stands a little away from it */
	@media (hover: hover) {
		.enter:hover {
			box-shadow:
				0 0 0 2px var(--panel),
				0 0 0 3.5px var(--color-sun-red);
		}
	}
</style>
