<!-- The one ink black section -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';

	/** A kanji also needs its kana */
	const scripts: { name: string; sample: { text: string; kana?: string }[] }[] = [
		{ name: 'Hiragana', sample: [{ text: 'あ' }, { text: 'い' }, { text: 'う' }] },
		{ name: 'Katakana', sample: [{ text: 'ア' }, { text: 'イ' }, { text: 'ウ' }] },
		{
			name: 'Kanji',
			sample: [
				{ text: '犬', kana: 'いぬ' },
				{ text: '猫', kana: 'ねこ' },
				{ text: '山', kana: 'やま' }
			]
		}
	];
</script>

<section class="background-ink" aria-labelledby="scripts-title">
	<div class="page-width">
		<ul>
			{#each scripts as script (script.name)}
				<li>
					<span class="sample">
						{#each script.sample as { text, kana } (text)}
							<span class="character">
								<Japanese {text} />
								<span class={['reading', !kana && 'own']}>
									<Reading of={kana ?? text} soundOnly={!kana} />
								</span>
							</span>
						{/each}
					</span>
					<span class="name">{script.name}</span>
				</li>
			{/each}
		</ul>
		<h2 id="scripts-title">
			From kana to kanji, record the scripts you are learning and see their readings in one place.
		</h2>
	</div>
</section>

<style>
	section {
		--section-height: auto;

		padding: var(--space-8) 0;
	}

	ul {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-lead);
		font-weight: 600;
	}

	li {
		display: grid;
		justify-items: center;
		gap: var(--space-2);
		padding: 14px 0 18px;
		border-bottom: 1px solid var(--color-soft-ink);
	}

	/* Tall screens have room for larger characters */
	.sample {
		display: flex;
		font-size: clamp(52px, min(11svh, 19vw), 128px);
		font-weight: 300;
		line-height: 1.2;
		white-space: nowrap;
	}

	.character {
		display: grid;
		justify-items: center;
		align-content: start;
		width: 1em;
	}

	.reading {
		font-size: clamp(15px, 0.2em, 22px);
		font-weight: 400;
		text-align: center;

		/* The kana above its sound */
		:global(.reading) {
			flex-direction: column;
			align-items: center;
		}
	}

	/* Under kana the sound has the color that kana has beside kanji */
	.own :global(.sound) {
		color: var(--color-kana);
	}

	.name {
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	h2 {
		max-width: 760px;
		margin-top: var(--space-7);
		color: var(--color-on-ink-faded);
		line-height: 1.3;
	}

	@media (min-width: 768px) {
		section {
			padding: clamp(48px, 8svh, 88px) 0;
		}
	}

	@media (min-width: 1024px) {
		ul {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--space-7);
		}

		li {
			justify-content: start; /* As wide as the characters, so the name is centered under them */
			align-content: space-between;
			padding: 0;
			border: 0;
		}

		/* Three characters fill a column without breaking */
		.sample {
			font-size: clamp(60px, min(5.2vw, 12svh), 112px);
		}

		h2 {
			max-width: 24em;
			margin-top: clamp(24px, 4.5svh, 48px);
		}
	}
</style>
