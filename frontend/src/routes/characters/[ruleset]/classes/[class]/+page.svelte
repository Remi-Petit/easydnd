<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.characterClass.name} · EasyDnD</title>
</svelte:head>

<nav class="breadcrumb">
	<a href="/characters">{data.strings.charactersTitle}</a>
	<span>/</span>
	<a href={`/characters/${data.ruleset.id}`}>{data.ruleset.label}</a>
	<span>/</span>
	<span class="current">{data.characterClass.name}</span>
</nav>

<p class="back"><a href={`/characters/${data.ruleset.id}`}>← {data.strings.classes}</a></p>

<header class="class-head">
	<h1>{data.characterClass.name}</h1>
	<span class="badge">{data.strings.hitDie} d{data.characterClass.hitDie}</span>
	{#if data.characterClass.incomplete}
		<span class="badge warn" title={data.strings.incompleteHint}>
			{data.strings.incomplete}
		</span>
	{/if}
	{#if data.characterClass.source}
		<a class="source" href={data.characterClass.source} target="_blank" rel="noreferrer">
			{data.strings.source} ↗
		</a>
	{/if}
</header>

{#if data.characterClass.startingEquipment}
	<p class="equipment">
		<strong>{data.strings.startingEquipment} :</strong>
		{data.characterClass.startingEquipment}
	</p>
{/if}

<h2>{data.strings.progression}</h2>
<div class="table-wrap">
	<table>
		<thead>
			<tr>
				<th scope="col">{data.strings.level}</th>
				{#each data.characterClass.columns as column (column.key)}
					<th scope="col">{column.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each data.characterClass.levels as row (row.level)}
				<tr>
					<th scope="row">{row.level}</th>
					{#each row.values as value, index (index)}
						<td>{value}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<h2>{data.strings.features}</h2>
<ul class="features">
	{#each data.characterClass.features as feature (feature.id)}
		<li>
			<span class="level-badge">{feature.level}</span>
			<div class="feature-body">
				<div class="feature-title">
					<strong>{feature.name}</strong>
					{#if feature.kind}
						<code class="kind" title={data.strings.effects}>{feature.kind}</code>
					{/if}
					{#if !feature.complete}
						<em class="incomplete">{data.strings.incomplete}</em>
					{/if}
				</div>
				{#if feature.text}
					<p>{feature.text}</p>
				{/if}
			</div>
		</li>
	{/each}
</ul>

<h2>{data.strings.subclasses}</h2>
<div class="subclasses">
	{#each data.characterClass.subclasses as subclass (subclass.id)}
		<div class="subclass" class:incomplete-block={!subclass.complete}>
			<header>
				<strong>{subclass.name}</strong>
				{#if !subclass.complete}
					<em class="incomplete">{data.strings.incomplete}</em>
				{/if}
			</header>

			{#if subclass.summary}
				<p class="summary">{subclass.summary}</p>
			{/if}

			{#if subclass.features.length === 0}
				<p class="empty">{data.strings.empty}</p>
			{:else}
				<ul class="features compact">
					{#each subclass.features as feature (feature.id)}
						<li>
							<span class="level-badge">{feature.level}</span>
							<div class="feature-body">
								<div class="feature-title">
									<strong>{feature.name}</strong>
									{#if feature.kind}
										<code class="kind" title={data.strings.effects}>{feature.kind}</code>
									{/if}
									{#if !feature.complete}
										<em class="incomplete">{data.strings.incomplete}</em>
									{/if}
								</div>
								{#if feature.text}
									<p>{feature.text}</p>
								{/if}
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/each}
</div>

<style>
	.breadcrumb {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		font-size: 12.5px;
		color: var(--muted);
		margin-bottom: 10px;
	}

	.breadcrumb a {
		color: var(--muted);
	}

	.current {
		color: var(--text);
	}

	.back {
		margin: 0 0 10px;
		font-size: 13.5px;
	}

	.class-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-bottom: 6px;
	}

	.class-head h1 {
		margin: 0;
	}

	.badge {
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

	.source {
		margin-left: auto;
		font-size: 12.5px;
	}

	.equipment {
		margin: 0 0 8px;
		font-size: 13.5px;
		color: var(--muted);
	}

	h2 {
		margin: 24px 0 10px;
		font-size: 14px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--muted);
	}

	.table-wrap {
		overflow-x: auto;
	}

	table {
		border-collapse: collapse;
		font-size: 13px;
		min-width: 320px;
	}

	th,
	td {
		border-bottom: 1px solid var(--border);
		padding: 4px 10px;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	thead th {
		color: var(--muted);
		font-weight: 600;
		font-size: 12px;
		white-space: nowrap;
	}

	tbody th {
		text-align: left;
		font-weight: 600;
	}

	.features {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.features li {
		display: flex;
		gap: 10px;
	}

	.level-badge {
		flex: none;
		width: 24px;
		height: 24px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--surface-muted);
		color: var(--muted);
		font-size: 11.5px;
		font-weight: 700;
	}

	.feature-body {
		min-width: 0;
	}

	.feature-title {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.feature-body p {
		margin: 3px 0 0;
		font-size: 13.5px;
		color: var(--muted);
		max-width: 80ch;
	}

	.kind {
		font-size: 11px;
	}

	.incomplete {
		font-size: 12px;
		color: #9a6700;
	}

	.compact {
		gap: 8px;
		margin-top: 10px;
	}

	.subclasses {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 14px;
	}

	.subclass {
		border: 1px solid var(--border);
		border-radius: 8px;
		padding: 12px 14px;
		background: var(--surface);
	}

	.subclass header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.subclass.incomplete-block {
		border-style: dashed;
	}

	.summary {
		margin: 6px 0 0;
		font-size: 13px;
		color: var(--muted);
	}

	.empty {
		color: var(--muted);
		font-size: 13px;
		margin: 6px 0 0;
	}

	@media (max-width: 800px) {
		.source {
			margin-left: 0;
		}
	}
</style>
