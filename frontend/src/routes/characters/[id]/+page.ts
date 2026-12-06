import { error } from '@sveltejs/kit';
import { getPersonnage } from '#lib/data/personnages.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const personnage = getPersonnage(params.id);

	if (!personnage) {
		error(404, `Personnage « ${params.id} » introuvable`);
	}

	return { personnage };
};
