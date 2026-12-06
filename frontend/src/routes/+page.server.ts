import { damageCurve, hasDamageEffects } from '#lib/damage.ts';
import { loadRules, translate } from '#lib/server/rules-view.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => {
	const { locale, strings, ruleset } = await parent();
	const { rulesets, classes, defaultLocale } = loadRules();

	const ordered = [...rulesets].sort((a, b) => b.year - a.year);
	const active = ordered.find((item) => item.id === ruleset) ?? ordered[0];
	const own = classes.filter((characterClass) => characterClass.ruleset === active?.id);

	const label = (value: Record<string, string>) => translate(value, locale, defaultLocale);

	return {
		locale,
		strings,
		labels: Array.from({ length: 20 }, (_, index) => String(index + 1)),
		classes: own.map((characterClass) => ({
			label: label(characterClass.name),
			data: damageCurve(characterClass)
		})),
		subclasses: own.flatMap((characterClass) =>
			characterClass.subclasses
				.filter((subclass) => hasDamageEffects(subclass))
				.map((subclass) => ({
					label: `${label(characterClass.name)} · ${label(subclass.name)}`,
					data: damageCurve(characterClass, subclass)
				}))
		)
	};
};
