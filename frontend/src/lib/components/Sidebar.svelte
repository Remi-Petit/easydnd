<script lang="ts">
	import { page } from '$app/state';
	import { navItems } from '#lib/nav.ts';

	let {
		open = false,
		onclose = () => {}
	}: { open?: boolean; onclose?: () => void } = $props();

	let pathname = $derived(page.url.pathname);

	function isActive(href: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname === href || pathname.startsWith(`${href}/`);
	}
</script>

<aside class="sidebar" class:open aria-label="Navigation principale">
	<a class="brand" href="/" onclick={onclose}>
		<span class="mark" aria-hidden="true">⚔</span>
		<span class="brand-text">
			<strong>EasyDnD</strong>
			<small>Frontend de test</small>
		</span>
	</a>

	<nav>
		<ul>
			{#each navItems as item (item.href)}
				<li>
					<a
						href={item.href}
						class:active={isActive(item.href)}
						aria-current={isActive(item.href) ? 'page' : undefined}
						onclick={onclose}
					>
						<span class="icon" aria-hidden="true">{item.icon}</span>
						<span>{item.label}</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<p class="foot">SvelteKit · Bun</p>
</aside>

<style>
	.sidebar {
		height: 100dvh;
		position: sticky;
		top: 0;
		display: flex;
		flex-direction: column;
		gap: 20px;
		padding: 18px 14px;
		background: var(--surface);
		border-right: 1px solid var(--border);
		overflow-y: auto;
		z-index: 40;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 4px 8px;
		color: var(--text);
		text-decoration: none;
	}

	.brand:hover {
		text-decoration: none;
	}

	.mark {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 9px;
		background: var(--accent);
		color: #fff;
		font-size: 17px;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.2;
	}

	.brand-text strong {
		font-size: 15px;
	}

	.brand-text small {
		color: var(--muted);
		font-size: 12px;
	}

	nav ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	nav a {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 9px 10px;
		border-radius: 8px;
		color: var(--text);
		text-decoration: none;
		font-size: 14px;
	}

	nav a:hover {
		background: var(--surface-muted);
		text-decoration: none;
	}

	nav a.active {
		background: var(--accent-soft);
		color: var(--accent);
		font-weight: 600;
	}

	.icon {
		width: 20px;
		text-align: center;
		font-size: 15px;
	}

	.foot {
		margin: auto 0 0;
		padding: 0 8px;
		color: var(--muted);
		font-size: 12px;
	}

	@media (max-width: 800px) {
		.sidebar {
			position: fixed;
			inset: 0 auto 0 0;
			width: var(--sidebar-width);
			transform: translateX(-100%);
			transition: transform 0.2s ease;
			box-shadow: 6px 0 24px rgb(0 0 0 / 0.12);
		}

		.sidebar.open {
			transform: translateX(0);
		}
	}
</style>
