<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>EasyDnD</title>
</svelte:head>

<h1>EasyDnD</h1>
<p class="lead">{data.strings.homeLead}</p>

<div class="grid">
	{#each data.cards as card (card.href)}
		<Card href={card.href} title={card.label} description={card.description} />
	{/each}
</div>

<p class="note">{data.strings.homeNote}</p>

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
