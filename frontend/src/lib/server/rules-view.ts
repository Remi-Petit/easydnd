// Vues serveur pour les pages de règles (données sérialisables, textes déjà traduits).
// Ré-exporte l'API du loader : les routes n'importent que ce module.
export { classKey, loadRules, translate } from '../../../../tools/load.ts';
export type { CharacterClass, Feature } from '../../../../tools/load.ts';

import { classKey, translate } from '../../../../tools/load.ts';
import type { CharacterClass, Feature } from '../../../../tools/load.ts';

export function viewFeature(feature: Feature, locale: string, defaultLocale: string) {
	return {
		id: feature.id,
		level: feature.level,
		name: translate(feature.name, locale, defaultLocale),
		text: feature.text ? translate(feature.text, locale, defaultLocale) : '',
		kind: feature.effects?.kind ?? '',
		complete: feature.complete !== false
	};
}

export function prettyColumn(column: string): string {
	const text = column.replace(/_/g, ' ');
	return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Vrai si la classe, une sous-classe ou une capacité est marquée incomplète. */
function hasIncompleteData(characterClass: CharacterClass): boolean {
	return (
		characterClass.features.some((feature) => feature.complete === false) ||
		characterClass.subclasses.some(
			(subclass) =>
				subclass.complete === false ||
				subclass.features.some((feature) => feature.complete === false)
		)
	);
}

/** Résumé destiné aux cartes de la liste des classes. */
export function viewSummary(characterClass: CharacterClass, locale: string, defaultLocale: string) {
	return {
		id: characterClass.id,
		key: classKey(characterClass),
		name: translate(characterClass.name, locale, defaultLocale),
		hitDie: characterClass.hit_die,
		incomplete: hasIncompleteData(characterClass),
		subclasses: characterClass.subclasses.map((subclass) =>
			translate(subclass.name, locale, defaultLocale)
		)
	};
}

/** Fiche complète d'une classe : progression, capacités, sous-classes. */
export function viewClass(characterClass: CharacterClass, locale: string, defaultLocale: string) {
	const columns = Object.keys(characterClass.levels[0]).filter(
		(column) => column !== 'level' && column !== 'proficiency_bonus'
	);

	return {
		id: characterClass.id,
		key: classKey(characterClass),
		name: translate(characterClass.name, locale, defaultLocale),
		hitDie: characterClass.hit_die,
		incomplete: hasIncompleteData(characterClass),
		startingEquipment: characterClass.starting_equipment
			? translate(characterClass.starting_equipment, locale, defaultLocale)
			: '',
		source: characterClass.source ?? '',
		columns: columns.map((column) => ({
			key: column,
			label: characterClass.tracks?.[column]
				? translate(characterClass.tracks[column], locale, defaultLocale)
				: prettyColumn(column)
		})),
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
			summary: subclass.summary ? translate(subclass.summary, locale, defaultLocale) : '',
			complete: subclass.complete !== false,
			features: subclass.features.map((feature) => viewFeature(feature, locale, defaultLocale))
		}))
	};
}
