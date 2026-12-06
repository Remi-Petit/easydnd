export type NavItem = {
	href: string;
	icon: string;
	label: { fr: string; en: string };
	description?: { fr: string; en: string };
};

export const navItems: NavItem[] = [
	{
		href: '/',
		icon: '🏠',
		label: { fr: 'Accueil', en: 'Home' },
		description: { fr: 'Vue d’ensemble du squelette', en: 'Overview of the skeleton' }
	},
	{
		href: '/characters',
		icon: '🧙',
		label: { fr: 'Personnages', en: 'Characters' },
		description: {
			fr: 'Liste et fiche détail via une route dynamique',
			en: 'List and detail sheet through a dynamic route'
		}
	},
	{
		href: '/dice',
		icon: '🎲',
		label: { fr: 'Lanceur de dés', en: 'Dice roller' },
		description: {
			fr: 'Test d’état réactif et d’historique',
			en: 'Reactive state and history test'
		}
	},
	{
		href: '/components',
		icon: '🧩',
		label: { fr: 'Composants', en: 'Components' },
		description: { fr: 'Vitrine des éléments d’interface', en: 'UI elements showcase' }
	},
	{
		href: '/rules',
		icon: '📖',
		label: { fr: 'Règles', en: 'Rules' },
		description: {
			fr: 'Classes et progression lues dans data/',
			en: 'Classes and progression read from data/'
		}
	}
];

