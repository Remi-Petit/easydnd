export type Caracteristiques = {
	for: number;
	dex: number;
	con: number;
	int: number;
	sag: number;
	cha: number;
};

export type Personnage = {
	id: string;
	nom: string;
	race: string;
	classe: string;
	niveau: number;
	pv: number;
	pvMax: number;
	description: string;
	caracteristiques: Caracteristiques;
};

export const personnages: Personnage[] = [
	{
		id: 'lyra',
		nom: 'Lyra Vent-d’Argent',
		race: 'Elfe',
		classe: 'Rôdeuse',
		niveau: 5,
		pv: 38,
		pvMax: 44,
		description:
			'Éclaireuse des marches du nord, elle préfère une flèche bien placée à un long discours.',
		caracteristiques: { for: 11, dex: 18, con: 13, int: 12, sag: 15, cha: 10 }
	},
	{
		id: 'borin',
		nom: 'Borin Marteau-de-Fer',
		race: 'Nain',
		classe: 'Guerrier',
		niveau: 7,
		pv: 71,
		pvMax: 71,
		description:
			'Vétéran de trois sièges, il tient la ligne quand tout le reste cède. Surtout quand la bière est bonne.',
		caracteristiques: { for: 18, dex: 10, con: 17, int: 9, sag: 12, cha: 11 }
	},
	{
		id: 'mira',
		nom: 'Mira Ombrelune',
		race: 'Halfeline',
		classe: 'Magicienne',
		niveau: 4,
		pv: 21,
		pvMax: 26,
		description:
			'Archiviste de la tour d’Ivoire, elle range ses sorts par ordre alphabétique et ses ennemis par ordre de nuisance.',
		caracteristiques: { for: 8, dex: 15, con: 12, int: 18, sag: 13, cha: 14 }
	},
	{
		id: 'kael',
		nom: 'Kael Sans-Nom',
		race: 'Demi-orc',
		classe: 'Paladin',
		niveau: 6,
		pv: 58,
		pvMax: 62,
		description:
			'Serment brisé, armure rapiécée. Il cherche la rédemption un monstre à la fois.',
		caracteristiques: { for: 17, dex: 12, con: 15, int: 10, sag: 14, cha: 16 }
	}
];

export function getPersonnage(id: string): Personnage | undefined {
	return personnages.find((personnage) => personnage.id === id);
}
