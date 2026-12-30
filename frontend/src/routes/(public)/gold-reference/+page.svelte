<!-- The example every page is compared with. Parts are added as Phase 3 goes on. -->
<script lang="ts">
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import { resolve } from '$app/paths';
	import {
		AddIcon,
		CloseIcon,
		DeleteIcon,
		EditIcon,
		SaveIcon
	} from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Choices from '#lib/components/ui/Choices.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import Logo from '#lib/components/ui/Logo.svelte';
	import LongTextField from '#lib/components/ui/LongTextField.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { sampleWords } from '#lib/features/words/sampleWords.ts';
	import { WordWriting } from '#lib/features/words/wordWriting.svelte.ts';
	import WordWritingFields from '#lib/features/words/WordWritingFields.svelte';
	import type { SoundChoice } from '#lib/japanese/practiceSquares.ts';

	const words = [
		{ value: 'inu', text: '犬', meaning: 'dog' },
		{ value: 'ame', text: '雨', meaning: 'rain' },
		{ value: 'eki', text: '駅', meaning: 'station' },
		{ value: 'mizu', text: '水', meaning: 'water' },
		{ value: 'hon', text: '本', meaning: 'book' },
		{ value: 'ie', text: '家', meaning: 'house, home' }
	].map((word) => ({ ...word, lang: 'ja' as const }));

	const categories = [
		{ text: 'General', icon: 'tag' },
		{ text: 'Animals', icon: 'paw-print' },
		{ text: 'Daily Life', icon: 'sun' },
		{ text: 'Food', icon: 'utensils' },
		{ text: 'Culture', icon: 'drama' }
	].map(({ text, icon }) => ({ value: text, text, icon: categoryIcon(icon) }));

	const soundChoices = [
		{ value: 'kana', text: 'Hiragana or katakana' },
		{ value: 'romaji', text: 'English letters' },
		{ value: 'both', text: 'Both' }
	];

	const newWord = new WordWriting(sampleWords);
	let sounds = $state<SoundChoice>('both');
	let notes = $state(
		'Comes from the Dutch word koffie. I heard it first at a small café near the station.'
	);
	let showRomaji = $state(true);
	let meaningFirst = $state(false);

	let word = $state('inu');
	let category = $state('Animals');
	let saving = $state(false);
	let saves = $state(0);

	function trySaving() {
		saving = true;
		saves += 1;
		setTimeout(() => (saving = false), 2000);
	}
</script>

<svelte:head>
	<title>Gold reference | Omiyo</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main>
	<section>
		<h1>Gold reference</h1>
		<p class="text-lead">Every shared part of Omiyo, in one place. For developers only.</p>
	</section>

	<section>
		<h2>Logo</h2>
		<p><Logo /></p>
		<p><Logo size={72} /></p>
	</section>

	<section class="paper">
		<h2>Buttons</h2>
		<div class="examples">
			<div>
				<h3>On a page</h3>
				<div class="row">
					<Button large href={resolve('/(public)/signin?register')}>
						Start your vocabulary journal
					</Button>
					<Button large kind="secondary">See how it works</Button>
				</div>
			</div>
			<div>
				<h3>In a form</h3>
				<div class="row">
					<Button icon={SaveIcon} {saving} onclick={trySaving}>
						{saving ? 'Saving' : 'Save word'}
					</Button>
					<Button kind="secondary">Cancel</Button>
					<Button small>Start learning</Button>
					<Button kind="quiet">Add a note</Button>
				</div>
				<p class="text-small" aria-live="polite">Saved {saves} times</p>
			</div>
			<div>
				<h3>Icons and delete</h3>
				<div class="row">
					<IconButton icon={EditIcon} label="Edit word" />
					<IconButton icon={CloseIcon} label="Close" />
					<IconButton icon={AddIcon} label="Add category" />
					<Button kind="delete" icon={DeleteIcon}>Delete word</Button>
				</div>
			</div>
			<div>
				<h3>Not ready</h3>
				<div class="row">
					<Button disabled>Save word</Button>
					<Button kind="secondary" disabled>Cancel</Button>
					<Button kind="delete" disabled>Delete word</Button>
					<IconButton icon={EditIcon} label="Edit word, not ready" disabled />
				</div>
			</div>
		</div>
	</section>

	<section>
		<h2>Choices</h2>
		<div class="examples">
			<Choices legend="Pick a word" look="tiles" choices={words} bind:value={word} />
			<Choices legend="Pick a category" choices={categories} bind:value={category} />
		</div>
	</section>

	<section class="paper">
		<h2>Adding a word</h2>
		<p class="text-small">
			Sample words: <span lang="ja">
				はし, あめ, たべる, しゃしん, がっこう, おとな, こころざし, すごい, コーヒー
			</span>
		</p>
		<div class="examples">
			<div>
				<WordWritingFields word={newWord} {sounds} />
				<TextField
					label="Meaning"
					bind:value={newWord.meaning}
					hint={newWord.meaningIsFilledIn ? 'Filled in for you. Change it if you like.' : undefined}
				/>
			</div>
			<Choices legend="Sounds under the squares" choices={soundChoices} bind:value={sounds} />
		</div>
	</section>

	<section>
		<h2>Fields</h2>
		<div class="examples">
			<div>
				<Dropdown label="Category" choices={categories} bind:value={category} />
				<LongTextField label="Notes" bind:value={notes} hint="Anything that helps you remember." />
			</div>
			<div>
				<TextField label="Search" type="search" placeholder="Search your words" />
				<div>
					<Switch label="Show the romaji" bind:on={showRomaji} />
					<Switch label="Show the meaning first" bind:on={meaningFirst} />
					<Switch label="Not ready" disabled />
				</div>
			</div>
			<div>
				<h3>Something is wrong</h3>
				<TextField label="Short meaning" error="Write a meaning before saving." />
				<Dropdown label="New category" choices={categories} error="Choose a category." />
			</div>
			<div>
				<h3>Not ready</h3>
				<TextField label="Old meaning" value="rain" disabled />
				<Dropdown label="Old category" choices={categories} value="General" disabled />
			</div>
		</div>
	</section>

	<section class="ink on-ink">
		<h2>On ink black</h2>
		<div class="row">
			<Button>Create your journal</Button>
			<Button kind="secondary">Log in</Button>
			<Button kind="quiet">Add a note</Button>
			<IconButton icon={CloseIcon} label="Close on ink" />
			<Button kind="delete" icon={DeleteIcon}>Delete word</Button>
		</div>
	</section>
</main>

<style>
	section {
		display: grid;
		gap: var(--space-5);
		padding: var(--space-7) var(--page-edge);
	}

	.paper {
		background-color: var(--color-paper);
	}

	.ink {
		background-color: var(--color-ink);
		color: var(--color-on-ink);
	}

	.examples {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
		gap: var(--space-7);
	}

	.examples > div {
		display: grid;
		align-content: start;
		gap: var(--space-4);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}
</style>
