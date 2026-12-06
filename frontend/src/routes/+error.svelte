<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} · EasyDnD</title>
</svelte:head>

<section>
	<p class="code">{page.status}</p>
	<h1>{page.error?.message ?? 'Une erreur est survenue'}</h1>
	<a href="/">← Retour à l’accueil</a>
</section>

<style>
	section {
		max-width: 52ch;
	}

	.code {
		margin: 0 0 4px;
		color: var(--muted);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
	}
</style>
