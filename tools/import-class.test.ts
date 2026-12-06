import { describe, expect, it } from 'bun:test';
import { reconcileClassFeatures } from './import-class.ts';
import type { Cell } from './source-html.ts';

type Feature = { id: string; level: number; name: { fr: string } };

const cell = (text: string): Cell => ({ text, colspan: 1, rowspan: 1 });

/** Tableau factice : colonne 2 = « Capacités de classe ». */
const body = (byLevel: Record<number, string>): Cell[][] =>
	Array.from({ length: 20 }, (_, index) => [
		cell(String(index + 1)),
		cell('+2'),
		cell(byLevel[index + 1] ?? '-')
	]);

const at = (features: Feature[], level: number) =>
	features.filter((feature) => feature.level === level).map((feature) => feature.name.fr);

describe('reconcileClassFeatures', () => {
	it('ajoute les capacités listées dans le tableau mais titrées une seule fois', () => {
		const features: Feature[] = [
			{ id: 'amelioration_de_caracteristique', level: 4, name: { fr: 'Amélioration de caractéristique' } },
			{ id: 'fougue', level: 2, name: { fr: 'Fougue' } }
		];

		reconcileClassFeatures(
			features,
			body({ 2: 'Fougue, Second souffle', 8: 'Amélioration de caractéristique', 17: 'Fougue (2)' }),
			2
		);

		expect(at(features, 8)).toEqual(['Amélioration de caractéristique']);
		expect(at(features, 17)).toEqual(['Fougue']);
		expect(at(features, 2)).toEqual(['Fougue', 'Second souffle']);
		expect(features.find((feature) => feature.level === 8)?.id).toBe(
			'amelioration_de_caracteristique_8'
		);
	});

	it('ignore les cellules génériques et les tirets', () => {
		const features: Feature[] = [];
		reconcileClassFeatures(
			features,
			body({ 3: 'Sous-classe de mini', 5: '–', 6: 'Capacité de sous-classe' }),
			2
		);

		expect(features).toEqual([]);
	});

	it('ne duplique pas une capacité déjà présente au même niveau', () => {
		const features: Feature[] = [
			{ id: 'amelioration_de_caracteristique', level: 4, name: { fr: 'Amélioration de caractéristique' } }
		];

		reconcileClassFeatures(features, body({ 4: 'Amélioration de caractéristique' }), 2);

		expect(at(features, 4)).toHaveLength(1);
	});

	it('ne fait rien sans colonne de capacités', () => {
		const features: Feature[] = [];
		reconcileClassFeatures(features, body({ 8: 'Amélioration de caractéristique' }), -1);

		expect(features).toEqual([]);
	});
});
