import { error } from '@sveltejs/kit';
import { loadRules, translate } from '#lib/server/rules-view.ts';
import { viewSummary } from '#lib/server/rules-view.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, parent }) => {
	const { locale, strings } = await parent();
	const { rulesets, classes, defaultLocale, errors, warnings } = loadRules();

	const ruleset = rulesets.find((item) => item.id === params.ruleset);
	if (!ruleset) {
		error(404, `Version de règles « ${params.ruleset} » introuvable`);
	}

	// Un message préfixé par une version ne concerne que cette version ;
	// les messages globaux (locales.yml…) restent affichés partout.
	const belongsToRuleset = (message: string) => {
		const match = /^(\d+(?:\.\d+)?)\//.exec(message);
		return !match || match[1] === ruleset.id;
	};

	return {
		locale,
		strings,
		errors: errors.filter(belongsToRuleset),
		warnings: warnings.filter(belongsToRuleset),
		rulesets: rulesets.map((item) => ({
			id: item.id,
			year: item.year,
			label: translate(item.label, locale, defaultLocale)
		})),
		ruleset: {
			id: ruleset.id,
			year: ruleset.year,
			label: translate(ruleset.label, locale, defaultLocale)
		},
		classes: classes
			.filter((characterClass) => characterClass.ruleset === ruleset.id)
			.map((characterClass) => viewSummary(characterClass, locale, defaultLocale))
	};
};
