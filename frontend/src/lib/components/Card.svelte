<script lang="ts">
	let {
		href,
		title,
		description = '',
		badge = ''
	}: { href: string; title: string; description?: string; badge?: string } = $props();
</script>

<a class="card" {href}>
	<div class="head">
		<h2>{title}</h2>
		{#if badge}<span class="badge">{badge}</span>{/if}
	</div>
	{#if description}<p>{description}</p>{/if}
	<span class="more">Ouvrir →</span>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: 6px;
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

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	p {
		margin: 0;
		color: var(--muted);
		font-size: 13.5px;
	}

	.badge {
		flex: none;
		padding: 1px 8px;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent);
		font-size: 12px;
		font-weight: 600;
	}

	.more {
		margin-top: 4px;
		color: var(--accent);
		font-size: 13px;
		font-weight: 600;
	}
</style>
