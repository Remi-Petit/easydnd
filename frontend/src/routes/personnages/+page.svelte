<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import { personnages } from '#lib/data/personnages.ts';
</script>

<svelte:head>
	<title>Personnages · EasyDnD</title>
</svelte:head>

<h1>Personnages</h1>
<p class="lead">
	{personnages.length} personnages fictifs. Chaque fiche passe par une route dynamique et un
	<code>load</code> qui renvoie une 404 si l’identifiant est inconnu (essayez
	<code>/personnages/inconnu</code>).
</p>

<div class="grid">
	{#each personnages as personnage (personnage.id)}
		<Card
			href={`/personnages/${personnage.id}`}
			title={personnage.nom}
			description={`${personnage.race} · ${personnage.classe} · ${personnage.pv}/${personnage.pvMax} PV`}
			badge={`Niv. ${personnage.niveau}`}
		/>
	{/each}
</div>

<style>
	.lead {
		max-width: 64ch;
		margin: 0 0 24px;
		color: var(--muted);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 14px;
	}
</style>
