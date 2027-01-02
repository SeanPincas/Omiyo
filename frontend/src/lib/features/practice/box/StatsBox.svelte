<!-- A black lacquer lunch box, and every stat is one of its compartments. The kana charts and the games take
	turns in the large one above. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import type { PracticeStats } from '#lib/types/backend.ts';
	import BestRanks from './BestRanks.svelte';
	import Games from './Games.svelte';
	import Mastery from './Mastery.svelte';
	import Numbers from './Numbers.svelte';
	import TurningCard from './TurningCard.svelte';
	import YourWords from './YourWords.svelte';

	let { stats }: { stats: PracticeStats } = $props();

	/** Without the room for two charts, each chart is a face of its own */
	const narrow = new MediaQuery('max-width: 767px', false);
	const wideFaces = [
		{ name: 'Mastery', show: 'both' },
		{ name: 'Your games', show: 'games' }
	] as const;
	const narrowFaces = [
		{ name: 'Hiragana', show: 'hiragana' },
		{ name: 'Katakana', show: 'katakana' },
		{ name: 'Games', show: 'games' }
	] as const;
	const faces = $derived<{ name: string; show: 'both' | 'hiragana' | 'katakana' | 'games' }[]>([
		...(narrow.current ? narrowFaces : wideFaces)
	]);
</script>

{#snippet compartment(title: string, look: string, content: Snippet, aside = '')}
	<section class={look}>
		<div class="title">
			<h2>{title}</h2>
			{#if aside}<p>{aside}</p>{/if}
		</div>
		{@render content()}
	</section>
{/snippet}

<div class="box">
	<div class="inside">
		<section class="turning">
			<TurningCard label="Mastery and games" {faces}>
				{#snippet face({ show })}
					{#if show === 'games'}<Games {stats} />{:else}<Mastery {stats} {show} />{/if}
				{/snippet}
			</TurningCard>
		</section>
		{@render compartment(
			'Your words',
			'red words',
			words,
			stats.not_practiced ? `${stats.not_practiced} not practiced yet` : ''
		)}
		{@render compartment('Your best', '', best)}
		{@render compartment('Quiet practice', '', quiet)}
	</div>
</div>

{#snippet words()}<YourWords seeAgain={stats.see_again} knowWell={stats.know_well} />{/snippet}
{#snippet best()}<BestRanks best={stats.best} />{/snippet}
{#snippet quiet()}
	<Numbers
		numbers={[
			{ value: stats.kanji_drawn, name: 'kanji drawn' },
			{ value: stats.words_in_order, name: 'words in order' },
			{ value: stats.last_omikuji ?? '–', name: 'last omikuji', japanese: !!stats.last_omikuji }
		]}
	/>
{/snippet}

<style>
	.box {
		--edge: rgb(from var(--color-gold) r g b / 32%);
		--text-less: max(15px, calc(15 * var(--u)));

		container-type: inline-size;
		padding: calc(15 * var(--u));
		border-radius: calc(20 * var(--u));
		background-color: var(
			--color-lacquer-deep
		); /* Flat: no shine, and no pressed or raised edges */
		color: var(--color-on-lacquer);
	}

	.inside {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: calc(12 * var(--u));
		height: 100%;
	}

	.title {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		column-gap: 12px;

		p {
			color: var(--color-on-lacquer-faded);
			font-size: var(--text-less);
		}
	}

	section {
		display: flex;
		flex-direction: column;
		gap: calc(8 * var(--u));
		min-width: 0;
		padding: calc(12 * var(--u)) min(calc(24 * var(--u)), 2.4cqi + 4px) calc(15 * var(--u));
		border-radius: 9px;
		background-color: var(--color-lacquer-light);
	}

	.red {
		background-color: var(--color-lacquer-red);
	}

	.turning {
		padding-top: calc(8 * var(--u));
	}

	h2 {
		color: var(--color-gold);
		font-size: max(18px, calc(22 * var(--u)));
		font-weight: 500;
		line-height: 1.25;
	}

	@media (min-width: 768px) {
		.inside {
			grid-template: auto minmax(0, 1fr) auto / minmax(0, 54fr) minmax(0, 46fr);
		}

		.turning {
			grid-column: 1 / -1;
		}

		.words {
			grid-row: 2 / 4;
		}
	}

	/* A low window: the letters cannot get smaller, so everything else gives way */
	@media (min-width: 1200px) and (max-height: 730px) {
		.box {
			--branch-height: 112px;

			padding: 8px;
		}

		.inside {
			gap: 6px;
		}

		section {
			gap: 3px;
			padding: 6px 14px 7px;
		}

		.turning {
			padding-top: 0;
		}
	}
</style>
