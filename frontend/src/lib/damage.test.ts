import { describe, expect, it } from 'bun:test';
import { loadRules } from '../../../tools/load.ts';
import { damageCurve, hasDamageEffects, potentialDamage, trackAverage } from './damage.ts';

const { classes } = loadRules();
const byId = (id: string) => {
	const found = classes.find((characterClass) => characterClass.id === id);
	if (!found) throw new Error(`classe ${id} absente`);
	return found;
};

describe('trackAverage', () => {
	it('convertit les dés et les nombres', () => {
		expect(trackAverage('3d6')).toBe(10.5);
		expect(trackAverage('1d10')).toBe(5.5);
		expect(trackAverage(4)).toBe(4);
		expect(trackAverage('+2')).toBe(2);
		expect(trackAverage('–')).toBe(0);
	});
});

describe('potentialDamage', () => {
	it('barbare : rage puis attaques supplémentaires et Coup brutal', () => {
		const barbarian = byId('barbarian');
		expect(potentialDamage(barbarian, 1)).toBe(9.5); // 7.5 + 2 (rage)
		expect(potentialDamage(barbarian, 5)).toBe(19); // ×2 attaques
		expect(potentialDamage(barbarian, 9)).toBe(26.5); // rage +3, +1d10
		expect(potentialDamage(barbarian, 17)).toBe(34); // rage +4, 2d10 (remplace 1d10)
	});

	it('barbare berserker : la Frénésie ajoute des d6', () => {
		const barbarian = byId('barbarian');
		const berserker = barbarian.subclasses.find((subclass) => subclass.id === 'berserker');
		expect(berserker).toBeDefined();
		expect(potentialDamage(barbarian, 3, berserker!)).toBe(16.5); // 9.5 + 2d6
	});

	it('roublard : attaque sournoise par niveau', () => {
		const rogue = byId('rogue');
		expect(potentialDamage(rogue, 1)).toBe(11); // 7.5 + 1d6
		expect(potentialDamage(rogue, 20)).toBe(42.5); // 7.5 + 10d6
	});

	it('guerrier : attaques à 5, 11 et 20', () => {
		const fighter = byId('fighter');
		expect(potentialDamage(fighter, 1)).toBe(7.5);
		expect(potentialDamage(fighter, 5)).toBe(15);
		expect(potentialDamage(fighter, 11)).toBe(22.5);
		expect(potentialDamage(fighter, 20)).toBe(30);
	});

	it("barde : l'attaque supplémentaire vient de la sous-classe Vaillance", () => {
		const bard = byId('bard');
		const valor = bard.subclasses.find((subclass) => subclass.id === 'college_of_valor');
		expect(valor).toBeDefined();
		expect(potentialDamage(bard, 6)).toBe(7.5);
		expect(potentialDamage(bard, 6, valor!)).toBe(15);
		expect(hasDamageEffects(valor!)).toBe(true);
	});
});

describe('damageCurve', () => {
	it('renvoie 20 points croissants ou égaux', () => {
		const fighter = byId('fighter');
		const curve = damageCurve(fighter);
		expect(curve).toHaveLength(20);
		for (let index = 1; index < curve.length; index++) {
			expect(curve[index]).toBeGreaterThanOrEqual(curve[index - 1]);
		}
	});
});
