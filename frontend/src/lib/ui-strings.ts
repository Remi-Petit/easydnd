export type UiLocale = 'fr' | 'en';

export type UiStrings = {
	tagline: string;
	navigation: string;
	language: string;
	openMenu: string;
	closeMenu: string;
	homeLead: string;
	homeNote: string;
	ruleset: string;
	charactersTitle: string;
	charactersIntro: string;
	classes: string;
	view: string;
	progression: string;
	features: string;
	subclasses: string;
	level: string;
	column: string;
	source: string;
	incomplete: string;
	incompleteHint: string;
	noClasses: string;
	hitDie: string;
	startingEquipment: string;
	loadErrors: string;
	warnings: string;
	effects: string;
	empty: string;
};

export const uiStrings: Record<UiLocale, UiStrings> = {
	fr: {
		tagline: 'Frontend de test',
		navigation: 'Navigation principale',
		language: 'Langue',
		openMenu: 'Ouvrir le menu',
		closeMenu: 'Fermer le menu',
		homeLead:
			'Choisissez une version de règles dans la barre latérale, puis une classe.',
		homeNote:
			'Les classes et leur progression sont lues dans data/ (YAML). Les versions disponibles sont déclarées dans data/rulesets.yml.',
		charactersTitle: 'Personnages',
		charactersIntro:
			'Choisissez une version de règles, puis une classe pour voir sa progression et ses capacités.',
		ruleset: 'Version de règles',
		classes: 'Classes',
		view: 'Ouvrir',
		progression: 'Progression',
		features: 'Capacités',
		subclasses: 'Sous-classes',
		level: 'Niveau',
		column: 'Colonne',
		source: 'Source',
		incomplete: 'incomplet',
		incompleteHint:
			'Certaines capacités ne sont pas détaillées dans la source consultée (renvoi au Manuel des Joueurs).',
		noClasses: 'Aucune classe pour cette version.',
		hitDie: 'Dé de vie',
		startingEquipment: 'Équipement de départ',
		loadErrors: 'Erreurs de validation',
		warnings: 'Avertissements',
		effects: 'Effet',
		empty: 'Aucune donnée.'
	},
	en: {
		tagline: 'Test frontend',
		navigation: 'Main navigation',
		language: 'Language',
		openMenu: 'Open menu',
		closeMenu: 'Close menu',
		homeLead:
			'Pick a ruleset in the sidebar, then a class.',
		homeNote:
			'Classes and progression are read from data/ (YAML). Available rulesets are declared in data/rulesets.yml.',
		charactersTitle: 'Characters',
		charactersIntro:
			'Pick a ruleset, then a class to see its progression and features.',
		ruleset: 'Ruleset',
		classes: 'Classes',
		view: 'Open',
		progression: 'Progression',
		features: 'Features',
		subclasses: 'Subclasses',
		level: 'Level',
		column: 'Column',
		source: 'Source',
		incomplete: 'incomplete',
		incompleteHint:
			'Some features are not detailed in the consulted source (see the Player\'s Handbook).',
		noClasses: 'No class for this ruleset yet.',
		hitDie: 'Hit die',
		startingEquipment: 'Starting equipment',
		loadErrors: 'Validation errors',
		warnings: 'Warnings',
		effects: 'Effect',
		empty: 'No data.'
	}
};

export function isUiLocale(code: string): code is UiLocale {
	return code in uiStrings;
}

export function ui(locale: string): UiStrings {
	return isUiLocale(locale) ? uiStrings[locale] : uiStrings.fr;
}
