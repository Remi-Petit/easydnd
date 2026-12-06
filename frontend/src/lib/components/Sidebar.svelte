<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import RulesetSelect from '#lib/components/RulesetSelect.svelte';
	import type { UiStrings } from '#lib/ui-strings.ts';

	let {
		open = false,
		onclose = () => {},
		items,
		locale,
		locales,
		ruleset,
		rulesets,
		strings
	}: {
		open?: boolean;
		onclose?: () => void;
		items: { href: string; icon: string; label: string }[];
		locale: string;
		locales: { code: string; label: string }[];
		ruleset: string;
		rulesets: { id: string; label: string; year: number }[];
		strings: UiStrings;
	} = $props();

	let pathname = $derived(page.url.pathname);

	function isActive(href: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname === href || pathname.startsWith(`${href}/`);
	}

	async function changeLanguage(event: Event) {
		const select = event.currentTarget as HTMLSelectElement;
		document.cookie = `lang=${encodeURIComponent(select.value)}; Path=/; Max-Age=31536000; SameSite=Lax`;
		await invalidateAll();
	}
</script>

<aside class="sidebar" class:open aria-label={strings.navigation}>
	<a class="brand" href="/" onclick={onclose}>
		<span class="mark" aria-hidden="true">⚔</span>
		<span class="brand-text">
			<strong>EasyDnD</strong>
			<small>{strings.tagline}</small>
		</span>
	</a>

	<nav>
		<ul>
			{#each items as item (item.href)}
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

	<div class="settings">
		{#if rulesets.length > 0}
			<RulesetSelect {rulesets} value={ruleset} label={strings.ruleset} />
		{/if}

		<label class="language">
			<span>{strings.language}</span>
			<select value={locale} onchange={changeLanguage}>
				{#each locales as item (item.code)}
					<option value={item.code}>{item.label}</option>
				{/each}
			</select>
		</label>
	</div>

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

	.settings {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 0 8px;
	}

	.language {
		display: flex;
		flex-direction: column;
		gap: 5px;
		font-size: 12px;
		color: var(--muted);
	}

	.language select {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 13px;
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
