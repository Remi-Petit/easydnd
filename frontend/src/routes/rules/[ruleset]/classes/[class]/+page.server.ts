import { error } from '@sveltejs/kit';
import { loadRules, translate, viewClass } from '#lib/server/rules-view.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, parent }) => {
	const { locale, strings } = await parent();
	const { rulesets, classes, defaultLocale } = loadRules();

	const ruleset = rulesets.find((item) => item.id === params.ruleset);
	if (!ruleset) {
		error(404, `Version de règles « ${params.ruleset} » introuvable`);
	}

	const characterClass = classes.find(
		(item) => item.ruleset === ruleset.id && item.id === params.class
	);
	if (!characterClass) {
		error(404, `Classe « ${params.class} » introuvable en version ${ruleset.id}`);
	}

	return {
		locale,
		strings,
		ruleset: {
			id: ruleset.id,
			year: ruleset.year,
			label: translate(ruleset.label, locale, defaultLocale)
		},
		characterClass: viewClass(characterClass, locale, defaultLocale)
	};
};
