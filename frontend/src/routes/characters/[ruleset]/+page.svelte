<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.strings.charactersTitle} · EasyDnD</title>
</svelte:head>

<h1>{data.strings.charactersTitle}</h1>
<p class="lead">{data.strings.charactersIntro}</p>

{#if data.errors.length > 0}
	<div class="panel error">
		<h2>{data.strings.loadErrors}</h2>
		<ul>
			{#each data.errors as error (error)}
				<li>{error}</li>
			{/each}
		</ul>
	</div>
{/if}

<h2 class="section-title">
	{data.strings.classes}
	<span class="version">{data.ruleset.label} · v{data.ruleset.id}</span>
</h2>

{#if data.classes.length === 0}
	<p class="empty">{data.strings.noClasses}</p>
{:else}
	<div class="grid">
		{#each data.classes as characterClass (characterClass.key)}
			<a class="card" href={`/characters/${data.ruleset.id}/classes/${characterClass.id}`}>
				<div class="card-head">
					<h3>{characterClass.name}</h3>
					<div class="badges">
						{#if characterClass.incomplete}
							<span class="badge warn" title={data.strings.incompleteHint}>
								{data.strings.incomplete}
							</span>
						{/if}
						<span class="badge">d{characterClass.hitDie}</span>
					</div>
				</div>
				<p class="subclasses">
					{characterClass.subclasses.join(' · ') || data.strings.empty}
				</p>
				<span class="more">{data.strings.view} →</span>
			</a>
		{/each}
	</div>
{/if}

<style>
	.lead {
		max-width: 62ch;
		margin: 0 0 22px;
		color: var(--muted);
	}

	.panel {
		padding: 14px 18px;
		border-radius: var(--radius);
		border: 1px solid var(--border);
		background: var(--surface);
		margin-bottom: 18px;
	}

	.panel h2 {
		font-size: 15px;
		margin-bottom: 8px;
	}

	.panel ul {
		margin: 0;
		padding-left: 18px;
		font-size: 13.5px;
	}

	.panel.error {
		border-color: #e7b4ae;
		background: #fdf3f2;
	}

	.badges {
		display: flex;
		flex: none;
		align-items: center;
		gap: 6px;
	}

	.section-title {
		display: flex;
		align-items: baseline;
		gap: 10px;
		font-size: 18px;
		margin: 0 0 14px;
	}

	.version {
		color: var(--muted);
		font-size: 13px;
		font-weight: 500;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 14px;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		color: var(--text);
		text-decoration: none;
		transition:
			border-color 0.15s ease,
			box-shadow 0.15s ease;
	}

	.card:hover {
		border-color: var(--accent);
		box-shadow: 0 4px 14px rgb(79 70 229 / 0.1);
		text-decoration: none;
	}

	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.card h3 {
		margin: 0;
		font-size: 17px;
	}

	.badge {
		flex: none;
		padding: 1px 9px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent);
		font-size: 12px;
		font-weight: 600;
	}

	.badge.warn {
		background: #fdf0d5;
		color: #9a6700;
	}

	.subclasses {
		margin: 0;
		color: var(--muted);
		font-size: 13px;
	}

	.more {
		margin-top: auto;
		color: var(--accent);
		font-size: 13px;
		font-weight: 600;
	}

	.empty {
		color: var(--muted);
		font-size: 13.5px;
	}
</style>
