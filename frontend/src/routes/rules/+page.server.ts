import { classKey, loadRules, translate } from '../../../../tools/load.ts';
import type { Feature } from '../../../../tools/load.ts';
import type { PageServerLoad } from './$types';

function viewFeature(feature: Feature, locale: string, defaultLocale: string) {
	return {
		id: feature.id,
		level: feature.level,
		name: translate(feature.name, locale, defaultLocale),
		text: feature.text ? translate(feature.text, locale, defaultLocale) : '',
		kind: feature.effects?.kind ?? '',
		complete: feature.complete !== false
	};
}

function prettyColumn(column: string): string {
	const text = column.replace(/_/g, ' ');
	return text.charAt(0).toUpperCase() + text.slice(1);
}

export const load: PageServerLoad = async ({ parent }) => {
	const { locale, strings } = await parent();
	const { rulesets, classes, defaultLocale, errors, warnings, coverage } = loadRules();

	return {
		locale,
		strings,
		errors,
		warnings,
		coverage,
		rulesets: rulesets.map((ruleset) => ({
			id: ruleset.id,
			year: ruleset.year,
			label: translate(ruleset.label, locale, defaultLocale),
			classes: classes
				.filter((characterClass) => characterClass.ruleset === ruleset.id)
				.map((characterClass) => {
					const columns = Object.keys(characterClass.levels[0]).filter(
						(column) => column !== 'level' && column !== 'proficiency_bonus'
					);

					return {
						key: classKey(characterClass),
						name: translate(characterClass.name, locale, defaultLocale),
						hitDie: characterClass.hit_die,
						startingEquipment: characterClass.starting_equipment
							? translate(characterClass.starting_equipment, locale, defaultLocale)
							: '',
						source: characterClass.source ?? '',
						columns: columns.map((column) => ({ key: column, label: prettyColumn(column) })),
						levels: characterClass.levels.map((row) => ({
							level: row.level,
							values: columns.map((column) => row[column])
						})),
						features: characterClass.features.map((feature) =>
							viewFeature(feature, locale, defaultLocale)
						),
						subclasses: characterClass.subclasses.map((subclass) => ({
							id: subclass.id,
							name: translate(subclass.name, locale, defaultLocale),
							summary: subclass.summary
								? translate(subclass.summary, locale, defaultLocale)
								: '',
							complete: subclass.complete !== false,
							features: subclass.features.map((feature) =>
								viewFeature(feature, locale, defaultLocale)
							)
						}))
					};
				})
		}))
	};
};
