<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.strings.rulesTitle} · EasyDnD</title>
</svelte:head>

<h1>{data.strings.rulesTitle}</h1>
<p class="lead">{data.strings.rulesIntro}</p>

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

{#each data.rulesets as ruleset (ruleset.id)}
	<section class="ruleset">
		<h2>
			{ruleset.label}
			<span class="version">v{ruleset.id} · {ruleset.year}</span>
		</h2>

		{#if ruleset.classes.length === 0}
			<p class="empty">{data.strings.noClasses}</p>
		{/if}

		{#each ruleset.classes as characterClass (characterClass.key)}
			<article class="class">
				<header class="class-head">
					<h3>{characterClass.name}</h3>
					<code>{characterClass.key}</code>
					<span class="badge">{data.strings.hitDie} d{characterClass.hitDie}</span>
					{#if characterClass.source}
						<a class="source" href={characterClass.source} target="_blank" rel="noreferrer">
							{data.strings.source} ↗
						</a>
					{/if}
				</header>

				{#if characterClass.startingEquipment}
					<p class="equipment">
						<strong>{data.strings.startingEquipment} :</strong>
						{characterClass.startingEquipment}
					</p>
				{/if}

				<h4>{data.strings.progression}</h4>
				<div class="table-wrap">
					<table>
						<thead>
							<tr>
								<th scope="col">{data.strings.level}</th>
								{#each characterClass.columns as column (column.key)}
									<th scope="col">{column.label}</th>
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each characterClass.levels as row (row.level)}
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

				<h4>{data.strings.features}</h4>
				<ul class="features">
					{#each characterClass.features as feature (feature.id)}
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

				<h4>{data.strings.subclasses}</h4>
				<div class="subclasses">
					{#each characterClass.subclasses as subclass (subclass.id)}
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
			</article>
		{/each}
	</section>
{/each}

<style>
	.lead {
		max-width: 70ch;
		margin: 0 0 24px;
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

	.ruleset {
		margin-bottom: 36px;
	}

	.ruleset h2 {
		display: flex;
		align-items: baseline;
		gap: 10px;
		font-size: 20px;
		margin: 0 0 14px;
	}

	.version {
		color: var(--muted);
		font-size: 13px;
		font-weight: 500;
	}

	.class {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 18px 20px 22px;
		margin-bottom: 18px;
	}

	.class-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-bottom: 10px;
	}

	.class-head h3 {
		margin: 0;
		font-size: 18px;
	}

	.badge {
		padding: 1px 9px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent);
		font-size: 12px;
		font-weight: 600;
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

	h4 {
		margin: 22px 0 10px;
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
		border-bottom-color: var(--border);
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
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 14px;
	}

	.subclass {
		border: 1px solid var(--border);
		border-radius: 8px;
		padding: 12px 14px;
		background: var(--bg);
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
		.class {
			padding: 14px;
		}

		.source {
			margin-left: 0;
		}
	}
</style>
