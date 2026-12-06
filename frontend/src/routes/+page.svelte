<script lang="ts">
	import LineChart from '#lib/components/LineChart.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let mode = $state<'classes' | 'subclasses'>('classes');
	let series = $derived(mode === 'classes' ? data.classes : data.subclasses);
</script>

<svelte:head>
	<title>{data.strings.dashboardTitle} · EasyDnD</title>
</svelte:head>

<h1>{data.strings.dashboardTitle}</h1>
<p class="lead">{data.strings.dashboardIntro}</p>

<div class="controls">
	<label>
		<span>{data.strings.series}</span>
		<select bind:value={mode}>
			<option value="classes">{data.strings.seriesClasses}</option>
			<option value="subclasses">{data.strings.seriesSubclasses}</option>
		</select>
	</label>
</div>

{#if series.length === 0}
	<p class="empty">{data.strings.noSubclasses}</p>
{:else}
	{#key mode}
		<LineChart
			labels={data.labels}
			{series}
			yTitle={data.strings.damageAxis}
			xTitle={data.strings.levelAxis}
		/>
	{/key}
{/if}

<p class="note">{data.strings.dashboardNote}</p>

<style>
	.lead {
		max-width: 64ch;
		margin: 0 0 18px;
		color: var(--muted);
	}

	.controls {
		display: flex;
		justify-content: flex-end;
		margin-bottom: 12px;
	}

	.controls label {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 12px;
		color: var(--muted);
	}

	.controls select {
		padding: 6px 10px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 13px;
	}

	.note {
		border-top: 1px solid var(--border);
		margin-top: 22px;
		padding-top: 14px;
		color: var(--muted);
		font-size: 13px;
		max-width: 90ch;
	}

	.empty {
		color: var(--muted);
		font-size: 13.5px;
	}
</style>
