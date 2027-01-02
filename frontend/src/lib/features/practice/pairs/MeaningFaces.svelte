<!-- The two sides of a meaning: black with a red sun while it is closed, and paper with the meaning -->
<script lang="ts">
	import waves from '#lib/assets/buttons/waves-light.webp';

	let { meaning, open }: { meaning: string; open: boolean } = $props();

	/** The longest part that cannot be broken decides how large the letters can be */
	const longest = $derived(Math.max(...meaning.split(/[\s-]/).map((part) => part.length), 4));
</script>

<span class={['faces', { open }]} style:--waves="url({waves})">
	<span class="back"><i></i></span>
	<span class="front" style:--longest={longest}>{meaning}</span>
</span>

<style>
	.faces {
		position: absolute;
		inset: 0;
		transform-style: preserve-3d;
		transition: transform 650ms cubic-bezier(0.3, 0.1, 0.25, 1);

		&.open {
			transform: rotateY(180deg);
		}
	}

	.back,
	.front {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: var(--corner);
		backface-visibility: hidden;
	}

	.back {
		--frame: max(3px, calc(6 * var(--u)));

		background:
			radial-gradient(circle, rgb(41 39 36) 24%, rgb(41 39 36 / 72%)),
			var(--waves) 0 0 / 64px 32px,
			var(--color-ink);
		box-shadow:
			inset 0 0 0 var(--frame) var(--color-ink),
			inset 0 0 0 calc(var(--frame) + 1.5px) rgb(243 240 232 / 45%);
	}

	i {
		width: min(calc(46 * var(--u)), 50cqw, 50cqh);
		aspect-ratio: 1;
		border-radius: 50%;
		background-color: var(--color-sun-red);
	}

	.front {
		overflow: hidden;
		align-content: safe center;
		padding: 4px;
		background: var(--paper) 0 0 / 360px;
		transform: rotateY(180deg);
		font-size: clamp(15px, calc(165cqw / var(--longest)), var(--largest-meaning));
		font-weight: 500;
		line-height: 1.2;
		overflow-wrap: anywhere;
		text-align: center;
	}

	@media (prefers-reduced-motion: reduce) {
		.faces {
			transition: none;
		}
	}
</style>
