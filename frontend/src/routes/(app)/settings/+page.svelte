<!-- A simple version from approved parts. Its own mockup comes in Phase 5, Step 2. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import Choices from '#lib/components/ui/Choices.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import {
		questionsOnHome,
		weeklyGoals,
		wordsOfTheDay,
		wordsOnHome,
		wordsPerPractice,
		type Amount
	} from '#lib/features/home/amounts.ts';
	import { savePreferences } from '#lib/features/settings/savePreferences.ts';
	import type { PreferenceChanges } from '#lib/types/backend.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const preferences = $derived(data.preferences);

	const amounts = [
		{ name: 'words_on_home', legend: 'Words shown on Home', counts: wordsOnHome },
		{ name: 'words_of_the_day', legend: 'Words of the day', counts: wordsOfTheDay },
		{
			name: 'questions_on_home',
			legend: 'Practice questions on Home each day',
			counts: questionsOnHome
		},
		{ name: 'words_per_practice', legend: 'Words per practice round', counts: wordsPerPractice }
	] as const;

	const choicesFor = (counts: Record<Amount, number>) => [
		{ value: 'calm', text: `Calm, ${counts.calm}` },
		{ value: 'steady', text: `Steady, ${counts.steady}` },
		{ value: 'intense', text: `Intense, ${counts.intense}` }
	];

	async function save(changes: PreferenceChanges) {
		if (await savePreferences(changes)) toast.show('Saved', 'normal');
		else toast.show('It was not saved. Please try again.', 'problem');
	}
</script>

<svelte:head><title>Settings | Omiyo</title></svelte:head>

<main class="page-width">
	<h1>Settings</h1>
	{#each amounts as { name, legend, counts } (name)}
		<Choices
			{legend}
			choices={choicesFor(counts)}
			bind:value={() => preferences[name], (amount) => save({ [name]: amount })}
		/>
	{/each}
	<div class="goal">
		<Dropdown
			label="Weekly goal"
			choices={weeklyGoals.map((goal) => ({ value: String(goal), text: `${goal} new words` }))}
			bind:value={
				() => String(preferences.weekly_goal), (goal) => save({ weekly_goal: Number(goal) })
			}
		/>
	</div>
	<div>
		<Button kind="secondary" href="{resolve('/(app)/home')}?tutorial">
			Show the tutorial again
		</Button>
	</div>
</main>

<style>
	main {
		display: grid;
		gap: var(--space-6);
		padding-block: var(--space-7) var(--space-9);
	}

	h1 {
		font-size: var(--text-heading);
	}

	.goal {
		max-width: 280px;
	}
</style>
