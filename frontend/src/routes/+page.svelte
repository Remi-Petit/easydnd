<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import { navItems } from '#lib/nav.ts';

	const pages = navItems.filter((item) => item.href !== '/');
</script>

<svelte:head>
	<title>Accueil · EasyDnD</title>
</svelte:head>

<h1>EasyDnD</h1>
<p class="lead">
	Squelette frontend SvelteKit + Bun. Les pages ci-dessous servent de tests de routing, de mise en
	page et de composants.
</p>

<div class="grid">
	{#each pages as item (item.href)}
		<Card href={item.href} title={item.label} description={item.description ?? ''} />
	{/each}
</div>

<p class="note">
	Le layout commun fournit la sidebar, la navigation active et un tiroir sur mobile. Les données
	des personnages sont fictives et servent uniquement à valider les routes.
</p>

<style>
	.lead {
		max-width: 64ch;
		margin: 0 0 24px;
		color: var(--muted);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
		gap: 14px;
	}

	.note {
		border-top: 1px solid var(--border);
		margin-top: 28px;
		padding-top: 16px;
		color: var(--muted);
		font-size: 13.5px;
	}
</style>
