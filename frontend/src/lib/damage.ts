// Modèle de dégâts v0 : « potentiel par tour » calculé à partir des effets structurés.
// Hypothèses explicites (affichées dans le tableau de bord) :
//   - arme de base 1d8 + 3 (moyenne 7,5), identique pour toutes les classes ;
//   - cible toujours touchée (aucun jet d'attaque, aucune CA) ;
//   - aucune ressource consommée : Rage supposée active, pas de sort, pas de don ;
//   - les dés supplémentaires « une fois par tour » se cumulent par `trigger` (le plus élevé gagne).

import type { CharacterClass, Feature, LevelRow, Subclass } from '../../../tools/load.ts';

export const WEAPON_AVERAGE = 7.5;

type Effects = Record<string, unknown>;

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

/** « 3d6 » → 10.5, « 2 » → 2, « – » → 0. */
export function trackAverage(value: number | string | undefined): number {
	if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
	if (typeof value === 'string') {
		const dice = /^(\d+)d(\d+)$/i.exec(value.trim());
		if (dice) return (Number(dice[1]) * (Number(dice[2]) + 1)) / 2;
		const number = Number(value.replace('+', ''));
		if (Number.isFinite(number)) return number;
	}
	return 0;
}

function trackValue(value: unknown, row: LevelRow): number | string | undefined {
	if (isObject(value) && typeof value.track === 'string') return row[value.track];
	if (typeof value === 'number' || typeof value === 'string') return value;
	return undefined;
}

/** Moyenne d'une spécification de dés : `{ count, faces }`, `{ track }` ou `{ count: { track }, faces }`. */
function diceAverage(dice: unknown, row: LevelRow): number {
	if (!isObject(dice)) return 0;

	if (typeof dice.track === 'string') return trackAverage(row[dice.track]);

	const countRef = dice.count;
	const count =
		isObject(countRef) && typeof countRef.track === 'string'
			? trackAverage(row[countRef.track])
			: Number(countRef ?? 0);
	const faces = Number(dice.faces ?? 0);

	return count > 0 && faces > 0 ? (count * (faces + 1)) / 2 : 0;
}

/** Une sous-classe modifie-t-elle les dégâts ? (sert à filtrer les séries du tableau de bord) */
export function hasDamageEffects(subclass: Subclass): boolean {
	return subclass.features.some((feature) => {
		const effects = feature.effects as Effects | undefined;
		if (!effects || typeof effects.kind !== 'string') return false;
		return (
			effects.kind === 'attacks_per_action' ||
			effects.kind === 'extra_damage' ||
			(effects.kind === 'stance' && effects.damage_bonus !== undefined)
		);
	});
}

/** Dégâts potentiels par tour au niveau `level` (1-20). */
export function potentialDamage(
	characterClass: CharacterClass,
	level: number,
	subclass?: Subclass
): number {
	const row = characterClass.levels[level - 1];
	if (!row) return 0;

	const features: Feature[] = [...characterClass.features, ...(subclass?.features ?? [])].filter(
		(feature) => feature.level <= level
	);

	let attacks = 1;
	let perHit = WEAPON_AVERAGE;
	const oncePerTurn = new Map<string, number>();

	for (const feature of features) {
		const effects = feature.effects as Effects | undefined;
		if (!effects || typeof effects.kind !== 'string') continue;

		if (effects.kind === 'attacks_per_action') {
			attacks = Math.max(attacks, Number(effects.count ?? 1));
		} else if (effects.kind === 'stance' && effects.damage_bonus !== undefined) {
			const bonus = trackValue(effects.damage_bonus, row);
			perHit += typeof bonus === 'string' ? trackAverage(bonus) : (bonus ?? 0);
		} else if (effects.kind === 'extra_damage') {
			// Une amélioration du même effet remplace l'ancienne : on garde le maximum par « trigger ».
			const key = typeof effects.trigger === 'string' ? effects.trigger : feature.id;
			oncePerTurn.set(key, Math.max(oncePerTurn.get(key) ?? 0, diceAverage(effects.dice, row)));
		}
	}

	const once = [...oncePerTurn.values()].reduce((sum, value) => sum + value, 0);
	return Math.round((attacks * perHit + once) * 10) / 10;
}

/** Courbe complète sur 20 niveaux. */
export function damageCurve(characterClass: CharacterClass, subclass?: Subclass): number[] {
	return Array.from({ length: 20 }, (_, index) => potentialDamage(characterClass, index + 1, subclass));
}
