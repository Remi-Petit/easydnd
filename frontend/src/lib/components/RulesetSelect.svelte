<script lang="ts">
	import { goto } from '$app/navigation';

	let {
		rulesets,
		value,
		label
	}: {
		rulesets: { id: string; label: string; year: number }[];
		value: string;
		label: string;
	} = $props();

	async function change(event: Event) {
		const select = event.currentTarget as HTMLSelectElement;
		await goto(`/characters/${select.value}`);
	}
</script>

<label class="ruleset">
	<span>{label}</span>
	<select {value} onchange={change}>
		{#each rulesets as ruleset (ruleset.id)}
			<option value={ruleset.id}>{ruleset.label} ({ruleset.id})</option>
		{/each}
	</select>
</label>

<style>
	.ruleset {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 12px;
		color: var(--muted);
	}

	select {
		padding: 7px 10px;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		color: var(--text);
		font-size: 13.5px;
	}
</style>
