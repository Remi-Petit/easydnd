<script lang="ts">
	let compteur = $state(0);
	let nom = $state('');
	let actif = $state(true);
	let force = $state(10);

	let longueurNom = $derived(nom.trim().length);
	let modificateur = $derived(force >= 10 ? `+${Math.floor((force - 10) / 2)}` : `${Math.floor((force - 10) / 2)}`);
</script>

<svelte:head>
	<title>Composants · EasyDnD</title>
</svelte:head>

<h1>Composants</h1>
<p class="lead">
	Vitrine des éléments d’interface de base : boutons, champs contrôlés, cases et badges. Sert à
	vérifier le thème et les styles globalement.
</p>

<section>
	<h2>Boutons</h2>
	<div class="row">
		<button class="primary" onclick={() => (compteur += 1)}>Compteur : {compteur}</button>
		<button class="secondary" onclick={() => (compteur = 0)}>Réinitialiser</button>
		<button class="ghost">Neutre</button>
		<button class="primary" disabled>Désactivé</button>
	</div>
</section>

<section>
	<h2>Champ contrôlé</h2>
	<div class="row">
		<label class="field">
			<span>Nom du personnage</span>
			<input type="text" bind:value={nom} placeholder="Ex. Lyra Vent-d’Argent" />
		</label>
		<label class="field">
			<span>Force : {force} ({modificateur})</span>
			<input type="range" min="3" max="20" bind:value={force} />
		</label>
		<label class="check">
			<input type="checkbox" bind:checked={actif} />
			<span>Personnage actif</span>
		</label>
	</div>
</section>

<section>
	<h2>Aperçu</h2>
	<div class="preview" class:inactif={!actif}>
		<div class="preview-head">
			<strong>{nom.trim() || 'Sans nom'}</strong>
			<span class="badge">{longueurNom} caractère{longueurNom > 1 ? 's' : ''}</span>
			<span class="badge" class:off={!actif}>{actif ? 'Actif' : 'Inactif'}</span>
		</div>
		<p>Force {force} → modificateur {modificateur}.</p>
	</div>
</section>

<style>
	.lead {
		max-width: 64ch;
		margin: 0 0 8px;
		color: var(--muted);
	}

	section {
		padding: 20px 0;
		border-bottom: 1px solid var(--border);
	}

	section:last-of-type {
		border-bottom: 0;
	}

	section h2 {
		margin-bottom: 12px;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 14px;
	}

	button {
		padding: 8px 14px;
		border-radius: 8px;
		border: 1px solid transparent;
		font-size: 14px;
	}

	button:disabled {
		cursor: default;
		opacity: 0.5;
	}

	.primary {
		background: var(--accent);
		color: #fff;
	}

	.primary:not(:disabled):hover {
		background: var(--accent-hover);
	}

	.secondary {
		background: var(--accent-soft);
		color: var(--accent);
		border-color: transparent;
	}

	.ghost {
		background: var(--surface);
		color: var(--text);
		border-color: var(--border);
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 13px;
		color: var(--muted);
	}

	input[type='text'] {
		min-width: 240px;
		padding: 7px 10px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 14px;
	}

	input[type='text']:focus {
		outline: 2px solid var(--accent-soft);
		border-color: var(--accent);
	}

	input[type='range'] {
		accent-color: var(--accent);
	}

	.check {
		display: flex;
		align-items: center;
		gap: 7px;
		font-size: 14px;
	}

	.check input {
		accent-color: var(--accent);
		width: 16px;
		height: 16px;
	}

	.preview {
		padding: 16px 18px;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		transition: opacity 0.15s ease;
	}

	.preview.inactif {
		opacity: 0.55;
	}

	.preview-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.preview p {
		margin: 8px 0 0;
		color: var(--muted);
		font-size: 13.5px;
	}

	.badge {
		padding: 1px 9px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent);
		font-size: 12px;
		font-weight: 600;
	}

	.badge.off {
		background: var(--surface-muted);
		color: var(--muted);
	}
</style>
