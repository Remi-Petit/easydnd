export type NavItem = {
	href: string;
	label: string;
	icon: string;
	description?: string;
};

export const navItems: NavItem[] = [
	{ href: '/', label: 'Accueil', icon: '🏠', description: 'Vue d’ensemble du squelette' },
	{
		href: '/characters',
		label: 'Personnages',
		icon: '🧙',
		description: 'Liste et fiche détail via une route dynamique'
	},
	{ href: '/dice', label: 'Lanceur de dés', icon: '🎲', description: 'Test d’état réactif et d’historique' },
	{ href: '/components', label: 'Composants', icon: '🧩', description: 'Vitrine des éléments d’interface' }
];
