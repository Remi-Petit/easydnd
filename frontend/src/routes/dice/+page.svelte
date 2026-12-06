<script lang="ts">
	type Roll = { id: number; faces: number; value: number };

	const des = [4, 6, 8, 10, 12, 20, 100];

	let rolls = $state<Roll[]>([]);
	let prochainId = 1;

	let dernier = $derived(rolls[0] ?? null);
	let total = $derived(rolls.reduce((somme, roll) => somme + roll.value, 0));

	function lancer(faces: number) {
		const value = 1 + Math.floor(Math.random() * faces);
		rolls = [{ id: prochainId++, faces, value }, ...rolls].slice(0, 12);
	}

	function effacer() {
		rolls = [];
	}
</script>

<svelte:head>
	<title>Lanceur de dés · EasyDnD</title>
</svelte:head>

<h1>Lanceur de dés</h1>
<p class="lead">
	Page de test de l’état réactif : chaque lancer met à jour le dernier résultat, le total et
	l’historique.
</p>

<div class="dice">
	{#each des as faces (faces)}
		<button onclick={() => lancer(faces)}>
			<span class="die">d{faces}</span>
			<span class="hint">1 – {faces}</span>
		</button>
	{/each}
</div>

<div class="panel" class:vide={!dernier}>
	{#if dernier}
		<span class="panel-label">Dernier lancer</span>
		<span class="panel-value">{dernier.value}</span>
		<span class="panel-die">d{dernier.faces}</span>
	{:else}
		<span class="panel-label">Aucun lancer pour le moment</span>
	{/if}
</div>

<div class="historique">
	<div class="historique-head">
		<h2>Historique</h2>
		<div class="actions">
			<span class="total">Total : {total}</span>
			<button class="ghost" disabled={rolls.length === 0} onclick={effacer}>Effacer</button>
		</div>
	</div>

	{#if rolls.length === 0}
		<p class="empty">Les lancers apparaîtront ici (12 maximum).</p>
	{:else}
		<ul>
			{#each rolls as roll (roll.id)}
				<li>
					<span class="historique-die">d{roll.faces}</span>
					<strong>{roll.value}</strong>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.lead {
		max-width: 64ch;
		margin: 0 0 24px;
		color: var(--muted);
	}

	.dice {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 24px;
	}

	.dice button {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		min-width: 74px;
		padding: 10px 12px;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		transition:
			border-color 0.15s ease,
			background 0.15s ease;
	}

	.dice button:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.die {
		font-weight: 700;
		font-size: 15px;
	}

	.hint {
		color: var(--muted);
		font-size: 11.5px;
	}

	.panel {
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding: 16px 20px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		margin-bottom: 28px;
	}

	.panel.vide {
		background: var(--surface-muted);
	}

	.panel-label {
		color: var(--muted);
		font-size: 13px;
	}

	.panel-value {
		font-size: 34px;
		font-weight: 800;
		line-height: 1;
		color: var(--accent);
	}

	.panel-die {
		color: var(--muted);
		font-size: 13px;
	}

	.historique-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.total {
		color: var(--muted);
		font-size: 13.5px;
	}

	.ghost {
		padding: 6px 12px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 13px;
	}

	.ghost:disabled {
		cursor: default;
		opacity: 0.5;
	}

	.empty {
		margin: 0;
		color: var(--muted);
		font-size: 13.5px;
	}

	ul {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
	}

	li {
		display: flex;
		align-items: baseline;
		gap: 6px;
		padding: 6px 12px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 999px;
		font-size: 14px;
	}

	.historique-die {
		color: var(--muted);
		font-size: 12px;
	}
</style>
