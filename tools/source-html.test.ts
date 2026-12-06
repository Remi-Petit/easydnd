import { describe, expect, it } from 'bun:test';
import {
	cellValue,
	cleanFeatureName,
	isFeaturePlaceholder,
	mergedHeader,
	parseTables,
	plain,
	sameCellValue,
	slugify,
	strip
} from './source-html.ts';

describe('strip', () => {
	it('retire les balises et décode les entités usuelles', () => {
		expect(strip('<b>Niveau</b>&nbsp;3&nbsp;: Rage &#039;n&#039; fureur &amp; co')).toBe(
			"Niveau 3 : Rage 'n' fureur & co"
		);
	});

	it('compacte les espaces', () => {
		expect(strip('  a \n\t b  ')).toBe('a b');
	});
});

describe('plain / slugify', () => {
	it('normalise apostrophes typographiques et casse', () => {
		expect(plain('Voie de l’Ombre')).toBe("voie de l'ombre");
	});

	it('produit des identifiants ASCII', () => {
		expect(slugify('Dégâts de Rage')).toBe('degats_de_rage');
		expect(slugify('Évocateur')).toBe('evocateur');
		expect(slugify("Sorcellerie d'ombre")).toBe('sorcellerie_d_ombre');
		expect(slugify(' — ')).toBe('');
	});
});

describe('cellValue', () => {
	it('convertit les entiers signés et garde le reste en texte', () => {
		expect(cellValue('+2')).toBe(2);
		expect(cellValue('3')).toBe(3);
		expect(cellValue('1d6')).toBe('1d6');
		expect(cellValue('+3 m')).toBe('+3 m');
		expect(cellValue('–')).toBe('–');
	});
});

describe('cleanFeatureName / isFeaturePlaceholder', () => {
	it('retire les compteurs entre parenthèses', () => {
		expect(cleanFeatureName('Fougue (2)')).toBe('fougue');
		expect(cleanFeatureName('Arcanum mystique (sort de niveau 6)')).toBe('arcanum mystique');
	});

	it('reconnaît les cellules vides ou génériques', () => {
		expect(cleanFeatureName('–')).toBe('');
		expect(isFeaturePlaceholder('-')).toBe(true);
		expect(isFeaturePlaceholder('–')).toBe(true);
		expect(isFeaturePlaceholder('Sous-classe de barbare')).toBe(true);
		expect(isFeaturePlaceholder("Sous-classe d'ensorceleur")).toBe(true);
		expect(isFeaturePlaceholder('Capacité de sous-classe')).toBe(true);
		expect(isFeaturePlaceholder('Fougue (2)')).toBe(false);
		expect(isFeaturePlaceholder('Rage')).toBe(false);
	});
});

describe('sameCellValue', () => {
	it('tolère le signe + et les espaces', () => {
		expect(sameCellValue('+2', 2)).toBe(true);
		expect(sameCellValue('+3 m', '+3m')).toBe(true);
	});

	it('compare les dés et le tiret de remplissage', () => {
		expect(sameCellValue('1d6', '1d6')).toBe(true);
		expect(sameCellValue('–', '-')).toBe(false);
	});
});

describe('parseTables / mergedHeader', () => {
	const html = `
		<table>
			<tr><td colspan="8"></td></tr>
			<tr>
				<td rowspan="2">Niveau</td><td>Bonus de</td><td rowspan="2">Capacités de classe</td>
				<td>Dé</td><td>Sorts</td><td>Sorts</td>
				<td colspan="2">- Emplacements par niveau de sorts -</td>
			</tr>
			<tr>
				<td>maîtrise</td><td>bardique</td><td>mineurs</td><td>préparés</td><td>1</td><td>2</td>
			</tr>
		</table>`;

	it('fusionne les en-têtes sur plusieurs lignes', () => {
		expect(mergedHeader(parseTables(html)[0])).toEqual([
			'Niveau',
			'Bonus de maîtrise',
			'Capacités de classe',
			'Dé bardique',
			'Sorts mineurs',
			'Sorts préparés',
			'Emplacements par niveau de sorts 1',
			'Emplacements par niveau de sorts 2'
		]);
	});

	it('lit les attributs colspan/rowspan', () => {
		const table = parseTables(html)[0];
		expect(table[1][0]).toEqual({ text: 'Niveau', colspan: 1, rowspan: 2 });
		expect(table[1][6]).toEqual({
			text: '- Emplacements par niveau de sorts -',
			colspan: 2,
			rowspan: 1
		});
	});
});
