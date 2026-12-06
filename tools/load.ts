// Charge et valide data/classes/*.yml.
// Usage : bun tools/load.ts   (ou `bun run rules:check` depuis la racine)

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export type Localized = { fr: string; en?: string };
export type TrackRef = { track: string };
export type Effects = { kind: string } & Record<string, unknown>;

export type Feature = {
	id: string;
	level: number;
	name: Localized;
	text?: string;
	complete?: boolean;
	effects?: Effects;
};

export type Subclass = {
	id: string;
	name: Localized;
	summary?: string;
	source?: string;
	complete?: boolean;
	features: Feature[];
};

export type LevelRow = { level: number; proficiency_bonus: number } & Record<string, number>;

export type CharacterClass = {
	id: string;
	ruleset: string;
	name: Localized;
	hit_die: number;
	primary_abilities: string[];
	saving_throws: string[];
	skills?: { choose: number; from: string[] };
	weapons?: string[];
	armor?: string[];
	starting_equipment?: string;
	source?: string;
	levels: LevelRow[];
	features: Feature[];
	subclasses: Subclass[];
};

export type LoadResult = {
	classes: CharacterClass[];
	errors: string[];
	warnings: string[];
};

const DEFAULT_DIR = join(import.meta.dir, '..', 'data', 'classes');

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const expectedProficiencyBonus = (level: number) => 2 + Math.floor((level - 1) / 4);

/** Tous les `{ track: "<colonne>" }` présents dans une valeur, avec leur chemin. */
function collectTrackRefs(
	value: unknown,
	path: string,
	out: Array<{ path: string; track: string }>
): void {
	if (Array.isArray(value)) {
		value.forEach((item, index) => collectTrackRefs(item, `${path}[${index}]`, out));
		return;
	}

	if (!isObject(value)) return;

	const keys = Object.keys(value);
	if (keys.length === 1 && keys[0] === 'track' && typeof value.track === 'string') {
		out.push({ path, track: value.track });
		return;
	}

	for (const key of keys) collectTrackRefs(value[key], `${path}.${key}`, out);
}

function validateFeatures(
	features: unknown,
	context: string,
	trackNames: Set<string>,
	issues: string[],
	warnings: string[]
): Feature[] {
	if (features === undefined) return [];
	if (!Array.isArray(features)) {
		issues.push(`${context} : "features" doit être une liste`);
		return [];
	}

	const seen = new Set<string>();
	const result: Feature[] = [];

	for (const [index, raw] of features.entries()) {
		const where = `${context} › capacité #${index + 1}`;

		if (!isObject(raw)) {
			issues.push(`${where} : doit être un objet`);
			continue;
		}

		const id = raw.id;
		if (typeof id !== 'string' || id.length === 0) {
			issues.push(`${where} : "id" manquant`);
			continue;
		}
		if (seen.has(id)) {
			issues.push(`${context} › "${id}" : id de capacité en double`);
			continue;
		}
		seen.add(id);

		const level = raw.level;
		if (typeof level !== 'number' || !Number.isInteger(level) || level < 1 || level > 20) {
			issues.push(`${context} › "${id}" : "level" doit être un entier entre 1 et 20`);
		}

		const name = raw.name;
		if (!isObject(name) || typeof name.fr !== 'string' || name.fr.length === 0) {
			issues.push(`${context} › "${id}" : "name.fr" manquant`);
		}

		if (raw.text !== undefined && typeof raw.text !== 'string') {
			issues.push(`${context} › "${id}" : "text" doit être une chaîne`);
		}

		if (raw.complete === false) {
			warnings.push(`${context} › "${id}" : capacité marquée incomplète`);
		}

		if (raw.effects !== undefined) {
			if (!isObject(raw.effects)) {
				issues.push(`${context} › "${id}" : "effects" doit être un objet`);
			} else {
				if (typeof raw.effects.kind !== 'string' || raw.effects.kind.length === 0) {
					issues.push(`${context} › "${id}" : "effects.kind" manquant`);
				}

				const refs: Array<{ path: string; track: string }> = [];
				collectTrackRefs(raw.effects, 'effects', refs);
				for (const ref of refs) {
					if (!trackNames.has(ref.track)) {
						issues.push(
							`${context} › "${id}" : ${ref.path} référence la colonne inconnue "${ref.track}"` +
								` (colonnes : ${[...trackNames].join(', ')})`
						);
					}
				}
			}
		}

		result.push(raw as Feature);
	}

	return result;
}

function validateClass(raw: unknown, file: string, issues: string[], warnings: string[]): CharacterClass | null {
	if (!isObject(raw)) {
		issues.push(`${file} : le document doit être un objet`);
		return null;
	}

	const fileId = file.replace(/\.ya?ml$/i, '');
	const id = raw.id;
	if (typeof id !== 'string' || id.length === 0) {
		issues.push(`${file} : "id" manquant`);
	} else if (id !== fileId) {
		warnings.push(`${file} : l'id "${id}" ne correspond pas au nom du fichier`);
	}

	if (raw.ruleset !== '2014' && raw.ruleset !== '2024') {
		issues.push(`${file} : "ruleset" doit valoir "2014" ou "2024"`);
	}

	const name = raw.name;
	if (!isObject(name) || typeof name.fr !== 'string' || name.fr.length === 0) {
		issues.push(`${file} : "name.fr" manquant`);
	}

	const hitDie = raw.hit_die;
	if (typeof hitDie !== 'number' || ![6, 8, 10, 12].includes(hitDie)) {
		issues.push(`${file} : "hit_die" doit valoir 6, 8, 10 ou 12`);
	}

	for (const key of ['primary_abilities', 'saving_throws'] as const) {
		if (!Array.isArray(raw[key]) || raw[key].length === 0) {
			issues.push(`${file} : "${key}" doit être une liste non vide`);
		}
	}

	// Tableau de progression
	const levels = raw.levels;
	if (!Array.isArray(levels) || levels.length !== 20) {
		issues.push(`${file} : "levels" doit contenir exactement 20 lignes`);
		return null;
	}

	const trackNames = new Set<string>();
	for (const [index, row] of levels.entries()) {
		const where = `${file} : niveau ${index + 1}`;

		if (!isObject(row)) {
			issues.push(`${where} : la ligne doit être un objet`);
			continue;
		}
		if (row.level !== index + 1) {
			issues.push(`${where} : "level" attendu ${index + 1}, trouvé ${String(row.level)}`);
		}
		if (row.proficiency_bonus !== expectedProficiencyBonus(index + 1)) {
			issues.push(
				`${where} : "proficiency_bonus" attendu ${expectedProficiencyBonus(index + 1)}, trouvé ${String(row.proficiency_bonus)}`
			);
		}

		for (const [key, value] of Object.entries(row)) {
			if (key === 'level' || key === 'proficiency_bonus') continue;
			if (index === 0) trackNames.add(key);
			if (typeof value !== 'number') {
				issues.push(`${where} : la colonne "${key}" doit être numérique`);
			}
		}

		if (index > 0) {
			for (const key of trackNames) {
				if (!(key in row)) issues.push(`${where} : colonne "${key}" manquante`);
			}
		}
	}

	const features = validateFeatures(raw.features, file, trackNames, issues, warnings);

	const subclasses = raw.subclasses === undefined ? [] : raw.subclasses;
	if (!Array.isArray(subclasses)) {
		issues.push(`${file} : "subclasses" doit être une liste`);
	}

	const validatedSubclasses: Subclass[] = [];
	const seenSubclasses = new Set<string>();
	for (const [index, rawSubclass] of (Array.isArray(subclasses) ? subclasses : []).entries()) {
		const where = `${file} › sous-classe #${index + 1}`;
		if (!isObject(rawSubclass)) {
			issues.push(`${where} : doit être un objet`);
			continue;
		}
		const subclassId = rawSubclass.id;
		if (typeof subclassId !== 'string' || subclassId.length === 0) {
			issues.push(`${where} : "id" manquant`);
			continue;
		}
		if (seenSubclasses.has(subclassId)) {
			issues.push(`${file} › "${subclassId}" : id de sous-classe en double`);
			continue;
		}
		seenSubclasses.add(subclassId);

		const subclassName = rawSubclass.name;
		if (!isObject(subclassName) || typeof subclassName.fr !== 'string') {
			issues.push(`${file} › "${subclassId}" : "name.fr" manquant`);
		}
		if (rawSubclass.complete === false) {
			warnings.push(`${file} › "${subclassId}" : sous-classe marquée incomplète`);
		}

		validatedSubclasses.push({
			...(rawSubclass as Subclass),
			features: validateFeatures(
				rawSubclass.features,
				`${file} › ${subclassId}`,
				trackNames,
				issues,
				warnings
			)
		});
	}

	return { ...(raw as CharacterClass), features, subclasses: validatedSubclasses };
}

export function loadClasses(dir: string = DEFAULT_DIR): LoadResult {
	const errors: string[] = [];
	const warnings: string[] = [];
	const classes: CharacterClass[] = [];

	const files = readdirSync(dir)
		.filter((file) => /\.ya?ml$/i.test(file))
		.sort();

	for (const file of files) {
		let raw: unknown;
		try {
			raw = parse(readFileSync(join(dir, file), 'utf8'));
		} catch (error) {
			errors.push(`${file} : YAML invalide (${(error as Error).message})`);
			continue;
		}

		const parsed = validateClass(raw, file, errors, warnings);
		if (parsed) classes.push(parsed);
	}

	return { classes, errors, warnings };
}

if (import.meta.main) {
	const { classes, errors, warnings } = loadClasses();

	for (const characterClass of classes) {
		const tracks = Object.keys(characterClass.levels[0]).filter(
			(key) => key !== 'level' && key !== 'proficiency_bonus'
		);
		console.log(`${characterClass.name.fr} (${characterClass.id}) — règles ${characterClass.ruleset}`);
		console.log(`  niveaux   : 1–${characterClass.levels.length}, colonnes : ${tracks.join(', ')}`);
		console.log(`  classe    : ${characterClass.features.length} capacités`);
		for (const subclass of characterClass.subclasses) {
			const flag = subclass.complete === false ? ' (incomplète)' : '';
			console.log(`  ${subclass.id} : ${subclass.features.length} capacités${flag}`);
		}
		console.log('');
	}

	for (const warning of warnings) console.warn(`WARN ${warning}`);

	if (errors.length > 0) {
		for (const error of errors) console.error(`ERROR ${error}`);
		console.error(`\n${errors.length} erreur(s).`);
		process.exit(1);
	}

	console.log(`${classes.length} classe(s) valide(s), ${warnings.length} avertissement(s).`);
}
