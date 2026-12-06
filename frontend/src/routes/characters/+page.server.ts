import { redirect } from '@sveltejs/kit';
import { loadRules } from '#lib/server/rules-view.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const { rulesets } = loadRules();
	const latest = [...rulesets].sort((a, b) => b.year - a.year)[0];

	redirect(307, latest ? `/characters/${latest.id}` : '/');
};
