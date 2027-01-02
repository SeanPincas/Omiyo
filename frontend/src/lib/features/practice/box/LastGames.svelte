<!-- The last ten games on a branch, the newest at its end. A place without a game is still a bud. -->
<script lang="ts">
	import type { PracticeStats } from '#lib/types/backend.ts';
	import Blossom from '../Blossom.svelte';
	import { gameName } from '../games.ts';

	let { games }: { games: PracticeStats['last_games'] } = $props();

	/** Where each flower is, and where its stem leaves the branch */
	const places = [
		[34, 104, 134],
		[88, 62, 121],
		[146, 96, 122],
		[200, 44, 112],
		[258, 86, 96],
		[316, 38, 88],
		[374, 78, 86],
		[432, 36, 80],
		[488, 72, 68],
		[536, 34, 54]
	];

	const description = $derived(
		games.length
			? `Oldest first: ${games.map(({ game, rank }) => `${gameName(game)} ${rank}`).join(', ')}`
			: 'No game yet'
	);
</script>

<div>
	<svg viewBox="0 0 570 172" preserveAspectRatio="xMaxYMid" role="img" aria-label={description}>
		<path
			class="branch"
			d="M-4 150C70 112 130 128 210 104C300 78 380 96 470 66C510 54 540 52 572 38C544 60 512 66 476 78C388 106 306 92 218 118C140 142 74 128-4 162Z"
		/>
		{#each places as [x, y, stem], place (place)}
			{@const game = games[place]}
			{@const newest = place === games.length - 1}
			<path class="stem" d="M{x - 6} {stem}Q{x - 6} {y + 16} {x} {y}" />
			<g transform="translate({x} {y}) scale({newest ? 1.5 : 1.22})">
				{#if game}
					<title>{gameName(game.game)}: {game.rank}</title>
					<Blossom rank={game.rank} />
				{:else}
					<circle class="bud" r="5" />
				{/if}
			</g>
			{#if game}<text {x} y="168" class={{ newest }}>{game.rank}</text>{/if}
		{/each}
	</svg>
	{#if !games.length}<p>Every game opens a blossom here.</p>{/if}
</div>

<style>
	div {
		position: relative;
	}

	svg {
		display: block;
		overflow: visible;
		width: 100%;
		height: var(--branch-height, calc(182 * var(--u)));
	}

	.branch {
		fill: var(--color-gold);
	}

	.stem {
		fill: none;
		stroke: var(--color-gold);
		stroke-width: 3.5;
	}

	.bud {
		fill: var(--color-petal-edge);
	}

	text {
		fill: var(--color-on-lacquer);
		font-size: var(--branch-text, 17px);
		text-anchor: middle;
	}

	.newest {
		fill: var(--color-gold);
		font-weight: 600;
	}

	p {
		position: absolute;
		right: 0;
		bottom: 0;
		color: var(--color-on-lacquer-faded);
	}
</style>
