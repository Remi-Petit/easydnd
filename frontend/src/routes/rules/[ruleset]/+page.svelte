<script lang="ts">
	import RulesetSelect from '#lib/components/RulesetSelect.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.strings.rulesTitle} · EasyDnD</title>
</svelte:head>

<header class="head">
	<div>
		<h1>{data.strings.rulesTitle}</h1>
		<p class="lead">{data.strings.rulesIntro}</p>
	</div>
	<RulesetSelect rulesets={data.rulesets} value={data.ruleset.id} label={data.strings.ruleset} />
</header>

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

{#if data.warnings.length > 0}
	<div class="panel warning">
		<h2>{data.strings.warnings}</h2>
		<ul>
			{#each data.warnings as warning (warning)}
				<li>{warning}</li>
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
			<a class="card" href={`/rules/${data.ruleset.id}/classes/${characterClass.id}`}>
				<div class="card-head">
					<h3>{characterClass.name}</h3>
					<span class="badge">d{characterClass.hitDie}</span>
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
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 22px;
	}

	.head h1 {
		margin-bottom: 4px;
	}

	.lead {
		max-width: 62ch;
		margin: 0;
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

	.panel.warning {
		border-color: #ead7a6;
		background: #fdf9ee;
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
