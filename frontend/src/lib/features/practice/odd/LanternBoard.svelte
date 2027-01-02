<!-- The game itself: four lanterns on a beam. After an answer, the line above them says why. -->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import valley from '#lib/features/landing/artwork/valley.webp';
	import GameTop from '../play/GameTop.svelte';
	import Said from '../play/Said.svelte';
	import Lantern from './Lantern.svelte';
	import type { OddGame } from './oddGame.svelte.ts';

	let { game, name, onstop }: { game: OddGame; name: string; onstop: () => void } = $props();

	/** The last turn, while its cue plays */
	const answered = $derived(game.busy ? game.played.at(-1) : undefined);
	const why = $derived(
		answered && {
			written: answered.word.written,
			meaning: answered.word.meaning,
			category: game.lanterns.category
		}
	);
	const said = $derived(
		answered && why
			? `${answered.right ? 'Right' : 'Not this one'}. ${why.written} means ${why.meaning}. The others belong to ${why.category}.`
			: ''
	);
</script>

<div class="game">
	<img src={valley} alt="" />
	<GameTop {game} {name} {onstop} />

	<div class="line">
		{#if why}
			<p in:fade={{ duration: 600, delay: 250 }} out:fade={{ duration: 250 }}>
				<span lang="ja">{why.written}</span> means <b>{why.meaning}</b>. The others belong to
				<b>{why.category}</b>.
			</p>
		{:else}
			<p in:fade={{ duration: 600, delay: 250 }} out:fade={{ duration: 250 }}>
				Which one does not belong?
			</p>
		{/if}
	</div>

	<div class="beams">
		<i></i>
		<i></i>
		<!-- An each of one, so the four that leave keep their own words while they fade -->
		{#each [game.lanterns] as lanterns (lanterns)}
			<div class="row" role="group" aria-label="Lanterns" out:fade={{ duration: 450 }}>
				{#each lanterns.words as word, place (word)}
					<div class="place">
						<Lantern
							{word}
							{place}
							cue={game.cues.get(word)}
							still={game.busy}
							onclick={() => void game.tap(word)}
						/>
					</div>
				{/each}
			</div>
		{/each}
	</div>
	<Said text={said} />
</div>

<style>
	.game {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-rows: calc(74 * var(--u)) calc(46 * var(--u)) minmax(0, 1fr);
		height: 100%;
		padding: 0 calc(48 * var(--u));
	}

	img {
		position: absolute;
		z-index: -1;
		inset: auto 0 0;
		width: 100%;
		height: calc(230 * var(--u));
		object-fit: fill;
		opacity: 0.27;
		mask-image: linear-gradient(transparent, #000 45%);
	}

	.line {
		display: grid;
		place-items: center;
		text-align: center;
	}

	p {
		grid-area: 1 / 1;
		font-size: calc(23 * var(--u));
		line-height: 1.25;
	}

	b {
		font-weight: 600;
	}

	.beams {
		position: relative;
		display: grid;
		min-height: 0;
	}

	/* The beam of dark wood that the lanterns hang from. Phones have two. */
	i {
		position: absolute;
		inset: 0 0 auto;
		height: calc(11 * var(--u));
		border-radius: 6px;
		background: linear-gradient(
			#5a544b,
			#8d8475 14%,
			#3a3631 26%,
			#1b1a18 55%,
			#0f0e0d 86%,
			#3b3731
		);
	}

	i + i {
		display: none;
	}

	.row {
		--string: calc(50 * var(--u));

		grid-area: 1 / 1;
		display: grid;
		grid-template-columns: repeat(4, calc(224 * var(--u)));
		grid-auto-rows: calc(350 * var(--u));
		justify-content: space-between;
		padding: calc(46 * var(--u)) calc(30 * var(--u)) 0;
	}

	/* Every second one hangs a little lower */
	.place:nth-child(even) {
		--string: calc(66 * var(--u));

		translate: 0 calc(16 * var(--u));
	}

	/* Two beams with two lanterns each, so they stay large */
	@media (max-width: 1023px) {
		.game {
			display: flex;
			flex-direction: column;
			gap: 6px;
			padding: 8px 0 0;
		}

		.line {
			min-height: 44px;
			padding: 0 16px;
		}

		p {
			font-size: 17px;
		}

		.beams {
			--beam: 8px;

			flex: 1;
			margin: 0 16px;
		}

		i {
			height: var(--beam);
		}

		i + i {
			display: block;
			top: calc(50% - 4px);
		}

		.row {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-rows: minmax(0, 1fr);
			padding: 0;
		}

		.place,
		.place:nth-child(even) {
			--hang: clamp(24px, 4.6svh, 34px);
			--string: calc(var(--hang) + 3px);

			container-type: size;
			display: grid;
			justify-items: center;
			padding: var(--hang) 0 clamp(8px, 2.2svh, 18px);
			translate: none;
		}

		.place > :global(button) {
			width: clamp(132px, 64cqh, 250px);
		}

		img {
			height: 150px;
		}
	}
</style>
