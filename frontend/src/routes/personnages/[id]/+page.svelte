<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let { personnage } = $derived(data);

	const stats = $derived([
		{ label: 'Force', valeur: personnage.caracteristiques.for },
		{ label: 'Dextérité', valeur: personnage.caracteristiques.dex },
		{ label: 'Constitution', valeur: personnage.caracteristiques.con },
		{ label: 'Intelligence', valeur: personnage.caracteristiques.int },
		{ label: 'Sagesse', valeur: personnage.caracteristiques.sag },
		{ label: 'Charisme', valeur: personnage.caracteristiques.cha }
	]);
</script>

<svelte:head>
	<title>{personnage.nom} · EasyDnD</title>
</svelte:head>

<p class="back"><a href="/personnages">← Personnages</a></p>

<h1>{personnage.nom}</h1>
<p class="meta">
	{personnage.race} · {personnage.classe} · niveau {personnage.niveau}
</p>
<p class="description">{personnage.description}</p>

<div class="cards">
	<div class="stat">
		<span class="stat-label">Points de vie</span>
		<span class="stat-value">{personnage.pv} / {personnage.pvMax}</span>
	</div>
	<div class="stat">
		<span class="stat-label">Niveau</span>
		<span class="stat-value">{personnage.niveau}</span>
	</div>
</div>

<h2>Caractéristiques</h2>
<ul class="stats">
	{#each stats as stat (stat.label)}
		<li>
			<span>{stat.label}</span>
			<strong>{stat.valeur}</strong>
			<span class="mod">{stat.valeur >= 10 ? '+' : ''}{Math.floor((stat.valeur - 10) / 2)}</span>
		</li>
	{/each}
</ul>

<style>
	.back {
		margin: 0 0 12px;
		font-size: 13.5px;
	}

	.meta {
		margin: 0 0 12px;
		color: var(--muted);
	}

	.description {
		max-width: 62ch;
	}

	.cards {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 20px 0 28px;
	}

	.stat {
		min-width: 160px;
		padding: 12px 16px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}

	.stat-label {
		display: block;
		color: var(--muted);
		font-size: 12.5px;
	}

	.stat-value {
		font-size: 19px;
		font-weight: 700;
	}

	.stats {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
		gap: 8px;
		max-width: 720px;
	}

	.stats li {
		display: grid;
		grid-template-columns: 1fr auto auto;
		align-items: center;
		gap: 10px;
		padding: 9px 12px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 8px;
		font-size: 14px;
	}

	.mod {
		min-width: 34px;
		padding: 0 6px;
		border-radius: 6px;
		background: var(--surface-muted);
		color: var(--muted);
		font-size: 12.5px;
		text-align: center;
	}

	h2 {
		margin-top: 28px;
	}
</style>
