// Charge et valide data/rulesets.yml puis data/<ruleset>/classes/*.yml.
// Usage : bun tools/load.ts   (ou `bun run rules:check` depuis la racine)

import { existsSync, readdirSync, readFileSync } from 'node:fs';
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

/** Version de règles : 5.0 (2014), 5.5 (2024)… */
export type Ruleset = {
	id: string;
	year: number;
	label: Localized;
	supersedes?: string;
};

export type LoadResult = {
	classes: CharacterClass[];
	rulesets: Ruleset[];
	errors: string[];
	warnings: string[];
};

const DATA_DIR = join(import.meta.dir, '..', 'data');

/** Identité qualifiée d'une classe, unique entre versions : "5.5/barbarian". */
export const classKey = (characterClass: CharacterClass): string =>
	`${characterClass.ruleset}/${characterClass.id}`;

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

function validateClass(
	raw: unknown,
	fileName: string,
	rulesetId: string,
	issues: string[],
	warnings: string[]
): CharacterClass | null {
	const where = `${rulesetId}/classes/${fileName}`;
	const fileId = fileName.replace(/\.ya?ml$/i, '');

	if (!isObject(raw)) {
		issues.push(`${where} : le document doit être un objet`);
		return null;
	}

	const id = raw.id;
	if (typeof id !== 'string' || id.length === 0) {
		issues.push(`${where} : "id" manquant`);
	} else if (id !== fileId) {
		warnings.push(`${where} : l'id "${id}" ne correspond pas au nom du fichier`);
	}

	if (raw.ruleset !== rulesetId) {
		issues.push(`${where} : "ruleset" doit valoir "${rulesetId}" (dossier de version)`);
	}

	const name = raw.name;
	if (!isObject(name) || typeof name.fr !== 'string' || name.fr.length === 0) {
		issues.push(`${where} : "name.fr" manquant`);
	}

	const hitDie = raw.hit_die;
	if (typeof hitDie !== 'number' || ![6, 8, 10, 12].includes(hitDie)) {
		issues.push(`${where} : "hit_die" doit valoir 6, 8, 10 ou 12`);
	}

	for (const key of ['primary_abilities', 'saving_throws'] as const) {
		if (!Array.isArray(raw[key]) || raw[key].length === 0) {
			issues.push(`${where} : "${key}" doit être une liste non vide`);
		}
	}

	// Tableau de progression
	const levels = raw.levels;
	if (!Array.isArray(levels) || levels.length !== 20) {
		issues.push(`${where} : "levels" doit contenir exactement 20 lignes`);
		return null;
	}

	const trackNames = new Set<string>();
	for (const [index, row] of levels.entries()) {
		const rowWhere = `${where} : niveau ${index + 1}`;

		if (!isObject(row)) {
			issues.push(`${rowWhere} : la ligne doit être un objet`);
			continue;
		}
		if (row.level !== index + 1) {
			issues.push(`${rowWhere} : "level" attendu ${index + 1}, trouvé ${String(row.level)}`);
		}
		if (row.proficiency_bonus !== expectedProficiencyBonus(index + 1)) {
			issues.push(
				`${rowWhere} : "proficiency_bonus" attendu ${expectedProficiencyBonus(index + 1)}, trouvé ${String(row.proficiency_bonus)}`
			);
		}

		for (const [key, value] of Object.entries(row)) {
			if (key === 'level' || key === 'proficiency_bonus') continue;
			if (index === 0) trackNames.add(key);
			if (typeof value !== 'number') {
				issues.push(`${rowWhere} : la colonne "${key}" doit être numérique`);
			}
		}

		if (index > 0) {
			for (const key of trackNames) {
				if (!(key in row)) issues.push(`${rowWhere} : colonne "${key}" manquante`);
			}
		}
	}

	const features = validateFeatures(raw.features, where, trackNames, issues, warnings);

	const subclasses = raw.subclasses === undefined ? [] : raw.subclasses;
	if (!Array.isArray(subclasses)) {
		issues.push(`${where} : "subclasses" doit être une liste`);
	}

	const validatedSubclasses: Subclass[] = [];
	const seenSubclasses = new Set<string>();
	for (const [index, rawSubclass] of (Array.isArray(subclasses) ? subclasses : []).entries()) {
		const subclassWhere = `${where} › sous-classe #${index + 1}`;
		if (!isObject(rawSubclass)) {
			issues.push(`${subclassWhere} : doit être un objet`);
			continue;
		}
		const subclassId = rawSubclass.id;
		if (typeof subclassId !== 'string' || subclassId.length === 0) {
			issues.push(`${subclassWhere} : "id" manquant`);
			continue;
		}
		if (seenSubclasses.has(subclassId)) {
			issues.push(`${where} › "${subclassId}" : id de sous-classe en double`);
			continue;
		}
		seenSubclasses.add(subclassId);

		const subclassName = rawSubclass.name;
		if (!isObject(subclassName) || typeof subclassName.fr !== 'string') {
			issues.push(`${where} › "${subclassId}" : "name.fr" manquant`);
		}
		if (rawSubclass.complete === false) {
			warnings.push(`${where} › "${subclassId}" : sous-classe marquée incomplète`);
		}

		validatedSubclasses.push({
			...(rawSubclass as Subclass),
			features: validateFeatures(
				rawSubclass.features,
				`${where} › ${subclassId}`,
				trackNames,
				issues,
				warnings
			)
		});
	}

	return { ...(raw as CharacterClass), features, subclasses: validatedSubclasses };
}

/** Lit le registre des versions (data/rulesets.yml). */
export function loadRulesets(dataDir: string = DATA_DIR): {
	rulesets: Ruleset[];
	errors: string[];
} {
	const errors: string[] = [];
	const file = join(dataDir, 'rulesets.yml');

	if (!existsSync(file)) {
		return { rulesets: [], errors: [`rulesets.yml introuvable dans ${dataDir}`] };
	}

	let raw: unknown;
	try {
		raw = parse(readFileSync(file, 'utf8'));
	} catch (error) {
		return { rulesets: [], errors: [`rulesets.yml : YAML invalide (${(error as Error).message})`] };
	}

	if (!isObject(raw) || !Array.isArray(raw.rulesets)) {
		return { rulesets: [], errors: ['rulesets.yml : "rulesets" doit être une liste'] };
	}

	const seen = new Set<string>();
	const rulesets: Ruleset[] = [];

	for (const [index, entry] of raw.rulesets.entries()) {
		const where = `rulesets.yml › entrée #${index + 1}`;

		if (!isObject(entry)) {
			errors.push(`${where} : doit être un objet`);
			continue;
		}
		if (typeof entry.id !== 'string' || !/^\d+(\.\d+)?$/.test(entry.id)) {
			errors.push(`${where} : "id" doit être une version, ex. "5.5"`);
			continue;
		}
		if (seen.has(entry.id)) {
			errors.push(`rulesets.yml › "${entry.id}" : version en double`);
			continue;
		}
		seen.add(entry.id);

		if (typeof entry.year !== 'number') {
			errors.push(`${where} : "year" doit être une année (ex. 2024)`);
		}
		if (!isObject(entry.label) || typeof entry.label.fr !== 'string') {
			errors.push(`${where} : "label.fr" manquant`);
		}

		rulesets.push(entry as Ruleset);
	}

	for (const ruleset of rulesets) {
		if (ruleset.supersedes === undefined) continue;
		if (ruleset.supersedes === ruleset.id) {
			errors.push(`rulesets.yml › "${ruleset.id}" : une version ne peut pas se remplacer elle-même`);
		} else if (!seen.has(ruleset.supersedes)) {
			errors.push(`rulesets.yml › "${ruleset.id}" : "supersedes" référence "${ruleset.supersedes}", inconnue`);
		}
	}

	return { rulesets, errors };
}

/**
 * Charge toutes les classes de toutes les versions déclarées.
 * Une classe vit dans data/<ruleset>/classes/<class>.yml.
 */
export function loadClasses(dataDir: string = DATA_DIR): LoadResult {
	const { rulesets, errors: rulesetErrors } = loadRulesets(dataDir);
	const errors = [...rulesetErrors];
	const warnings: string[] = [];
	const classes: CharacterClass[] = [];
	const seen = new Set<string>();

	for (const ruleset of rulesets) {
		const classesDir = join(dataDir, ruleset.id, 'classes');
		if (!existsSync(classesDir)) continue;

		const files = readdirSync(classesDir)
			.filter((file) => /\.ya?ml$/i.test(file))
			.sort();

		for (const file of files) {
			const where = `${ruleset.id}/classes/${file}`;

			let raw: unknown;
			try {
				raw = parse(readFileSync(join(classesDir, file), 'utf8'));
			} catch (error) {
				errors.push(`${where} : YAML invalide (${(error as Error).message})`);
				continue;
			}

			const parsed = validateClass(raw, file, ruleset.id, errors, warnings);
			if (!parsed) continue;

			const key = classKey(parsed);
			if (seen.has(key)) {
				errors.push(`${where} : classe "${key}" en double`);
				continue;
			}
			seen.add(key);
			classes.push(parsed);
		}
	}

	return { classes, rulesets, errors, warnings };
}

if (import.meta.main) {
	const { classes, rulesets, errors, warnings } = loadClasses();

	console.log(
		`Versions : ${rulesets.map((ruleset) => `${ruleset.id} (${ruleset.year})`).join(', ') || 'aucune'}`
	);
	console.log('');

	for (const ruleset of rulesets) {
		const own = classes.filter((characterClass) => characterClass.ruleset === ruleset.id);
		console.log(`${ruleset.label.fr} — v${ruleset.id}${own.length === 0 ? ' (aucune classe)' : ''}`);

		for (const characterClass of own) {
			const tracks = Object.keys(characterClass.levels[0]).filter(
				(key) => key !== 'level' && key !== 'proficiency_bonus'
			);
			console.log(`  ${characterClass.name.fr} (${classKey(characterClass)})`);
			console.log(`    niveaux : 1–${characterClass.levels.length}, colonnes : ${tracks.join(', ')}`);
			console.log(`    classe  : ${characterClass.features.length} capacités`);
			for (const subclass of characterClass.subclasses) {
				const flag = subclass.complete === false ? ' (incomplète)' : '';
				console.log(`    ${subclass.id} : ${subclass.features.length} capacités${flag}`);
			}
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
