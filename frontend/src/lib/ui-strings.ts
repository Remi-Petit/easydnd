export type UiLocale = 'fr' | 'en';

export type UiStrings = {
	tagline: string;
	navigation: string;
	language: string;
	openMenu: string;
	closeMenu: string;
	homeLead: string;
	homeNote: string;
	rulesTitle: string;
	rulesIntro: string;
	ruleset: string;
	classes: string;
	view: string;
	progression: string;
	features: string;
	subclasses: string;
	level: string;
	column: string;
	source: string;
	incomplete: string;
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
			'Squelette frontend SvelteKit + Bun. Les pages ci-dessous servent de tests de routing, de mise en page et de composants.',
		homeNote:
			'Le layout commun fournit la sidebar, la navigation active et un tiroir sur mobile. Les données des personnages sont fictives et servent uniquement à valider les routes.',
		rulesTitle: 'Règles',
		rulesIntro:
			'Données lues directement dans data/ : versions de règles, classes, progression et capacités.',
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
			'SvelteKit + Bun frontend skeleton. The pages below test routing, layout and components.',
		homeNote:
			'The shared layout provides the sidebar, active navigation and a mobile drawer. Character data is fictional and only used to exercise the routes.',
		rulesTitle: 'Rules',
		rulesIntro:
			'Data read directly from data/: rulesets, classes, progression and features.',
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
