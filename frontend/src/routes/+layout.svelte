<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	let sidebarOpen = $state(false);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	<Sidebar
		open={sidebarOpen}
		onclose={() => (sidebarOpen = false)}
		items={data.nav}
		locale={data.locale}
		locales={data.locales}
		ruleset={data.ruleset}
		rulesets={data.rulesets}
		strings={data.strings}
	/>

	{#if sidebarOpen}
		<button
			class="backdrop"
			aria-label={data.strings.closeMenu}
			onclick={() => (sidebarOpen = false)}
		></button>
	{/if}

	<div class="body">
		<header class="mobile-bar">
			<button
				class="menu"
				aria-label={data.strings.openMenu}
				onclick={() => (sidebarOpen = true)}>☰</button
			>
			<span>EasyDnD</span>
		</header>
		<main>
			{@render children()}
		</main>
	</div>
</div>

<style>
	.app {
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		min-height: 100dvh;
	}

	.body {
		min-width: 0;
	}

	main {
		max-width: 1040px;
		padding: 32px;
	}

	.mobile-bar {
		display: none;
	}

	.backdrop {
		display: none;
	}

	@media (max-width: 800px) {
		.app {
			grid-template-columns: minmax(0, 1fr);
		}

		main {
			max-width: none;
			padding: 20px 16px 40px;
		}

		.mobile-bar {
			position: sticky;
			top: 0;
			z-index: 20;
			display: flex;
			align-items: center;
			gap: 10px;
			padding: 10px 14px;
			background: var(--surface);
			border-bottom: 1px solid var(--border);
			font-weight: 600;
		}

		.menu {
			width: 34px;
			height: 34px;
			border: 1px solid var(--border);
			border-radius: 8px;
			background: var(--surface);
			font-size: 16px;
			line-height: 1;
		}

		.backdrop {
			position: fixed;
			inset: 0;
			z-index: 30;
			display: block;
			border: 0;
			background: rgb(0 0 0 / 0.35);
		}
	}
</style>
