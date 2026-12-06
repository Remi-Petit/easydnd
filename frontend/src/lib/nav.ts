export type NavItem = {
	href: string;
	icon: string;
	label: { fr: string; en: string };
	description?: { fr: string; en: string };
};

export const navItems: NavItem[] = [
	{
		href: '/',
		icon: '📊',
		label: { fr: 'Tableau de bord', en: 'Dashboard' }
	},
	{
		href: '/characters',
		icon: '🧙',
		label: { fr: 'Personnages', en: 'Characters' },
		description: {
			fr: 'Classes et progression lues dans data/',
			en: 'Classes and progression read from data/'
		}
	}
];

