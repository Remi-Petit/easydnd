<script lang="ts">
	import { onMount } from 'svelte';

	let {
		labels,
		series,
		yTitle,
		xTitle
	}: {
		labels: string[];
		series: { label: string; data: number[] }[];
		yTitle: string;
		xTitle: string;
	} = $props();

	let canvas: HTMLCanvasElement;

	function color(index: number): string {
		return `hsl(${Math.round((index * 360) / Math.max(1, series.length))} 65% 45%)`;
	}

	onMount(() => {
		let chart: { destroy: () => void } | null = null;
		let cancelled = false;

		void import('chart.js').then(({ Chart, registerables }) => {
			if (cancelled) return;
			Chart.register(...registerables);

			chart = new Chart(canvas, {
				type: 'line',
				data: {
					labels,
					datasets: series.map((item, index) => ({
						label: item.label,
						data: item.data,
						borderColor: color(index),
						backgroundColor: color(index).replace(')', ' / 0.08)'),
						borderWidth: 2,
						pointRadius: 2,
						tension: 0.25
					}))
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					interaction: { mode: 'index', intersect: false },
					plugins: {
						legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } },
						tooltip: {
							// Valeurs du plus grand au plus petit pour le niveau survolé.
							itemSort: (a, b) => Number(b.parsed?.y ?? 0) - Number(a.parsed?.y ?? 0)
						}
					},
					scales: {
						x: { title: { display: true, text: xTitle }, grid: { display: false } },
						y: { beginAtZero: true, title: { display: true, text: yTitle } }
					}
				}
			});
		});

		return () => {
			cancelled = true;
			chart?.destroy();
		};
	});
</script>

<div class="chart"><canvas bind:this={canvas}></canvas></div>

<style>
	.chart {
		position: relative;
		height: 460px;
	}
</style>
