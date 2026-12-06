// Charge et valide data/locales.yml, data/rulesets.yml et data/<ruleset>/classes/*.yml.
// Usage : bun tools/load.ts   (ou `bun run rules:check` depuis la racine)

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export type LocaleCode = string;

/** Texte traduit : { fr: "…", en: "…" }. La langue par défaut est obligatoire. */
export type LocalizedText = Record<LocaleCode, string>;

export type Locale = { code: LocaleCode; label: string; default?: boolean };
export type TrackRef = { track: string };
export type Effects = { kind: string } & Record<string, unknown>;

export type Feature = {
	id: string;
	level: number;
	name: LocalizedText;
	text?: LocalizedText;
	complete?: boolean;
	effects?: Effects;
};

export type Subclass = {
	id: string;
	name: LocalizedText;
	summary?: LocalizedText;
	source?: string;
	complete?: boolean;
	features: Feature[];
};

export type LevelRow = { level: number; proficiency_bonus: number } & Record<string, number | string>;

export type CharacterClass = {
	id: string;
	ruleset: string;
	name: LocalizedText;
	hit_die: number;
	primary_abilities: string[];
	saving_throws: string[];
	skills?: { choose: number; from: string[] };
	weapons?: string[];
	armor?: string[];
	starting_equipment?: LocalizedText;
	source?: string;
	tracks?: Record<string, LocalizedText>;
	levels: LevelRow[];
	features: Feature[];
	subclasses: Subclass[];
};

/** Version de règles : 5.0 (2014), 5.5 (2024)… */
export type Ruleset = {
	id: string;
	year: number;
	label: LocalizedText;
	supersedes?: string;
};

export type Coverage = Record<LocaleCode, { translated: number; total: number }>;

export type RulesData = {
	locales: Locale[];
	defaultLocale: LocaleCode;
	rulesets: Ruleset[];
	classes: CharacterClass[];
	coverage: Coverage;
	errors: string[];
	warnings: string[];
};

type I18n = {
	defaultLocale: LocaleCode;
	codes: LocaleCode[];
	coverage: Map<LocaleCode, { translated: number; total: number }>;
};

/**
 * Dossier data/ : `EASYDND_DATA_DIR`, puis un dossier déduit du module (Bun ou Node),
 * puis remontée depuis le dossier courant. On retient le premier candidat qui contient
 * `rulesets.yml` — en build, le module vit dans .svelte-kit/output/server/ et ce sont
 * les remontées depuis le cwd qui retrouvent data/.
 */
function defaultDataDir(): string {
	const fromEnv = process.env.EASYDND_DATA_DIR;
	if (fromEnv) return fromEnv;

	const candidates: string[] = [];

	const bunDir = (import.meta as ImportMeta & { dir?: string }).dir;
	if (bunDir) candidates.push(join(bunDir, '..', 'data'));

	if (import.meta.url.startsWith('file:')) {
		candidates.push(join(dirname(fileURLToPath(import.meta.url)), '..', 'data'));
	}

	let dir = process.cwd();
	for (let depth = 0; depth < 6; depth++) {
		candidates.push(join(dir, 'data'));
		const parent = dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}

	return (
		candidates.find((candidate) => existsSync(join(candidate, 'rulesets.yml'))) ??
		candidates[0] ??
		join(process.cwd(), 'data')
	);
}

const README_START = '<!-- coverage:start -->';
const README_END = '<!-- coverage:end -->';

/** Identité qualifiée d'une classe, unique entre versions : "5.5/barbarian". */
export const classKey = (characterClass: CharacterClass): string =>
	`${characterClass.ruleset}/${characterClass.id}`;

/** Texte dans la langue demandée, repli sur la langue par défaut puis la première disponible. */
export function translate(
	value: LocalizedText,
	locale: LocaleCode,
	defaultLocale: LocaleCode = 'fr'
): string {
	return value[locale] ?? value[defaultLocale] ?? Object.values(value)[0] ?? '';
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const expectedProficiencyBonus = (level: number) => 2 + Math.floor((level - 1) / 4);

/** Lit le registre des langues (data/locales.yml). */
export function loadLocales(dataDir: string = defaultDataDir()): {
	locales: Locale[];
	defaultLocale: LocaleCode;
	errors: string[];
} {
	const errors: string[] = [];
	const file = join(dataDir, 'locales.yml');

	if (!existsSync(file)) {
		return { locales: [], defaultLocale: 'fr', errors: [`locales.yml introuvable dans ${dataDir}`] };
	}

	let raw: unknown;
	try {
		raw = parse(readFileSync(file, 'utf8'));
	} catch (error) {
		return {
			locales: [],
			defaultLocale: 'fr',
			errors: [`locales.yml : YAML invalide (${(error as Error).message})`]
		};
	}

	if (!isObject(raw) || !Array.isArray(raw.locales) || raw.locales.length === 0) {
		return { locales: [], defaultLocale: 'fr', errors: ['locales.yml : "locales" doit être une liste non vide'] };
	}

	const seen = new Set<string>();
	const locales: Locale[] = [];

	for (const [index, entry] of raw.locales.entries()) {
		const where = `locales.yml › entrée #${index + 1}`;

		if (!isObject(entry)) {
			errors.push(`${where} : doit être un objet`);
			continue;
		}
		if (typeof entry.code !== 'string' || !/^[a-z]{2}(-[A-Za-z]+)?$/.test(entry.code)) {
			errors.push(`${where} : "code" doit être une langue, ex. "fr" ou "pt-BR"`);
			continue;
		}
		if (seen.has(entry.code)) {
			errors.push(`locales.yml › "${entry.code}" : langue en double`);
			continue;
		}
		seen.add(entry.code);

		if (typeof entry.label !== 'string' || entry.label.length === 0) {
			errors.push(`${where} : "label" manquant`);
		}
		if (entry.default !== undefined && typeof entry.default !== 'boolean') {
			errors.push(`${where} : "default" doit être un booléen`);
		}

		locales.push(entry as Locale);
	}

	const flagged = locales.filter((locale) => locale.default === true);
	if (flagged.length > 1) {
		errors.push(`locales.yml : une seule langue peut être "default" (trouvé : ${flagged.map((l) => l.code).join(', ')})`);
	}

	const defaultLocale = flagged[0]?.code ?? locales[0]?.code ?? 'fr';

	return { locales, defaultLocale, errors };
}

function coverageEntry(i18n: I18n, code: LocaleCode) {
	const entry = i18n.coverage.get(code) ?? { translated: 0, total: 0 };
	i18n.coverage.set(code, entry);
	return entry;
}

/**
 * Valide un texte localisé et met à jour la couverture des traductions.
 * Retourne l'objet tel quel (validé) ou null.
 */
function checkLocalized(
	value: unknown,
	where: string,
	i18n: I18n,
	issues: string[]
): LocalizedText | null {
	if (!isObject(value)) {
		issues.push(`${where} : texte localisé attendu ({ ${i18n.defaultLocale}: "…" })`);
		return null;
	}

	const localized = value as LocalizedText;

	for (const [code, text] of Object.entries(localized)) {
		if (!i18n.codes.includes(code)) {
			issues.push(`${where} : langue "${code}" non déclarée dans locales.yml`);
		}
		if (typeof text !== 'string') {
			issues.push(`${where} : le texte "${code}" doit être une chaîne`);
		}
	}

	const defaultText = localized[i18n.defaultLocale];
	if (typeof defaultText !== 'string' || defaultText.trim().length === 0) {
		issues.push(`${where} : traduction "${i18n.defaultLocale}" manquante (langue par défaut)`);
	}

	for (const code of i18n.codes) {
		const entry = coverageEntry(i18n, code);
		entry.total++;
		const text = localized[code];
		if (typeof text === 'string' && text.trim().length > 0) entry.translated++;
	}

	return localized;
}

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
	i18n: I18n,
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

		const featureWhere = `${context} › "${id}"`;
		const name = checkLocalized(raw.name, `${featureWhere} › name`, i18n, issues);

		if (raw.text !== undefined) {
			checkLocalized(raw.text, `${featureWhere} › text`, i18n, issues);
		}

		if (raw.complete === false) {
			warnings.push(`${featureWhere} : capacité marquée incomplète`);
		}

		if (raw.effects !== undefined) {
			if (!isObject(raw.effects)) {
				issues.push(`${featureWhere} : "effects" doit être un objet`);
			} else {
				if (typeof raw.effects.kind !== 'string' || raw.effects.kind.length === 0) {
					issues.push(`${featureWhere} : "effects.kind" manquant`);
				}

				const refs: Array<{ path: string; track: string }> = [];
				collectTrackRefs(raw.effects, 'effects', refs);
				for (const ref of refs) {
					if (!trackNames.has(ref.track)) {
						issues.push(
							`${featureWhere} : ${ref.path} référence la colonne inconnue "${ref.track}"` +
								` (colonnes : ${[...trackNames].join(', ')})`
						);
					}
				}
			}
		}

		if (name) {
			result.push({ ...(raw as Feature), name });
		}
	}

	return result;
}

function validateClass(
	raw: unknown,
	fileName: string,
	rulesetId: string,
	i18n: I18n,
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

	const name = checkLocalized(raw.name, `${where} › name`, i18n, issues);

	if (raw.starting_equipment !== undefined) {
		checkLocalized(raw.starting_equipment, `${where} › starting_equipment`, i18n, issues);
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
			if (typeof value !== 'number' && typeof value !== 'string') {
				issues.push(`${rowWhere} : la colonne "${key}" doit être un nombre ou une chaîne ("1d6", "+3 m")`);
			}
		}

		if (index > 0) {
			for (const key of trackNames) {
				if (!(key in row)) issues.push(`${rowWhere} : colonne "${key}" manquante`);
			}
		}
	}

	const features = validateFeatures(raw.features, where, trackNames, i18n, issues, warnings);

	// Libellés des pistes (utilisés par l'affichage et la vérification de source).
	if (raw.tracks !== undefined) {
		if (!isObject(raw.tracks)) {
			issues.push(`${where} : "tracks" doit être un objet { colonne: { fr, en } }`);
		} else {
			for (const key of Object.keys(raw.tracks)) {
				if (!trackNames.has(key)) {
					issues.push(`${where} : "tracks" référence la colonne inconnue "${key}"`);
					continue;
				}
				checkLocalized(raw.tracks[key], `${where} › tracks.${key}`, i18n, issues);
			}
			for (const key of trackNames) {
				if (!(key in raw.tracks)) {
					warnings.push(`${where} : pas de libellé pour la piste "${key}"`);
				}
			}
		}
	}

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

		const subclassName = checkLocalized(
			rawSubclass.name,
			`${where} › ${subclassId} › name`,
			i18n,
			issues
		);

		if (rawSubclass.summary !== undefined) {
			checkLocalized(rawSubclass.summary, `${where} › ${subclassId} › summary`, i18n, issues);
		}

		if (rawSubclass.complete === false) {
			warnings.push(`${where} › "${subclassId}" : sous-classe marquée incomplète`);
		}

		validatedSubclasses.push({
			...(rawSubclass as Subclass),
			...(subclassName ? { name: subclassName } : {}),
			features: validateFeatures(
				rawSubclass.features,
				`${where} › ${subclassId}`,
				trackNames,
				i18n,
				issues,
				warnings
			)
		});
	}

	return name ? { ...(raw as CharacterClass), name, features, subclasses: validatedSubclasses } : null;
}

function readRulesets(
	dataDir: string,
	i18n: I18n,
	errors: string[],
	warnings: string[]
): Ruleset[] {
	const file = join(dataDir, 'rulesets.yml');

	if (!existsSync(file)) {
		errors.push(`rulesets.yml introuvable dans ${dataDir}`);
		return [];
	}

	let raw: unknown;
	try {
		raw = parse(readFileSync(file, 'utf8'));
	} catch (error) {
		errors.push(`rulesets.yml : YAML invalide (${(error as Error).message})`);
		return [];
	}

	if (!isObject(raw) || !Array.isArray(raw.rulesets)) {
		errors.push('rulesets.yml : "rulesets" doit être une liste');
		return [];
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
		checkLocalized(entry.label, `${where} › label`, i18n, errors);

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

	return rulesets;
}

/**
 * Charge langues, versions et classes.
 * Une classe vit dans data/<ruleset>/classes/<class>.yml.
 */
export function loadRules(dataDir: string = defaultDataDir()): RulesData {
	const { locales, defaultLocale, errors: localeErrors } = loadLocales(dataDir);

	const errors = [...localeErrors];
	const warnings: string[] = [];
	const classes: CharacterClass[] = [];
	const seen = new Set<string>();

	const i18n: I18n = {
		defaultLocale,
		codes: locales.map((locale) => locale.code),
		coverage: new Map()
	};

	const rulesets = readRulesets(dataDir, i18n, errors, warnings);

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

			const parsed = validateClass(raw, file, ruleset.id, i18n, errors, warnings);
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

	const coverage: Coverage = {};
	for (const code of i18n.codes) {
		coverage[code] = i18n.coverage.get(code) ?? { translated: 0, total: 0 };
	}

	return { locales, defaultLocale, rulesets, classes, coverage, errors, warnings };
}

/** Table markdown de la couverture des traductions. */
function renderCoverageTable(coverage: Coverage, locales: Locale[]): string {
	const rows = locales.map((locale) => {
		const { translated, total } = coverage[locale.code] ?? { translated: 0, total: 0 };
		const missing = total - translated;
		const percent = total === 0 ? 100 : Math.round((translated / total) * 100);
		return `| ${locale.code} | ${translated} | ${missing} | ${total} | ${percent} % |`;
	});

	return ['| Langue | Traduits | Manquants | Total | Couverture |', '|---|---|---|---|---|', ...rows].join(
		'\n'
	);
}

/** Remplace le bloc `<!-- coverage:start --> … <!-- coverage:end -->` du README. */
function updateReadmeCoverage(coverage: Coverage, locales: Locale[]): void {
	const readmePath = join(defaultDataDir(), 'README.md');
	if (!existsSync(readmePath)) {
		console.warn('data/README.md introuvable : couverture non écrite');
		return;
	}

	const content = readFileSync(readmePath, 'utf8');
	const start = content.indexOf(README_START);
	const end = content.indexOf(README_END);

	if (start === -1 || end === -1 || end < start) {
		console.warn(`Marqueurs ${README_START} / ${README_END} absents de data/README.md`);
		return;
	}

	const before = content.slice(0, start + README_START.length);
	const after = content.slice(end);
	writeFileSync(readmePath, `${before}\n${renderCoverageTable(coverage, locales)}\n${after}`, 'utf8');
	console.log('Couverture des traductions écrite dans data/README.md');
}

/** Vérifie des exigences de couverture « langue:pourcentage ». */
export function checkCoverageRequirements(coverage: Coverage, requirements: string[]): string[] {
	const issues: string[] = [];

	for (const requirement of requirements) {
		const [code, minimum] = requirement.split(':').map((part) => part.trim());
		const entry = coverage[code];
		if (!entry) {
			issues.push(`--require : langue "${code}" absente de locales.yml`);
			continue;
		}
		const percent = Number(minimum);
		if (!Number.isFinite(percent)) {
			issues.push(`--require : "${requirement}" n'est pas de la forme langue:pourcentage`);
			continue;
		}
		if (entry.translated * 100 < entry.total * percent) {
			const actual = entry.total === 0 ? 100 : Math.round((entry.translated / entry.total) * 100);
			issues.push(`couverture des traductions "${code}" : ${actual}% < ${percent}% requis`);
		}
	}

	return issues;
}

if ((import.meta as ImportMeta & { main?: boolean }).main) {
	const writeReadme = process.argv.includes('--readme');
	const requireArg = process.argv.find((arg) => arg.startsWith('--require='));
	const { locales, defaultLocale, rulesets, classes, coverage, errors, warnings } = loadRules();

	console.log(
		`Langues : ${locales.map((locale) => `${locale.code}${locale.code === defaultLocale ? ' (défaut)' : ''}`).join(', ') || 'aucune'}`
	);
	console.log(
		`Versions : ${rulesets.map((ruleset) => `${ruleset.id} (${ruleset.year})`).join(', ') || 'aucune'}`
	);
	console.log('');

	for (const ruleset of rulesets) {
		const own = classes.filter((characterClass) => characterClass.ruleset === ruleset.id);
		console.log(`${translate(ruleset.label, defaultLocale)} — v${ruleset.id}${own.length === 0 ? ' (aucune classe)' : ''}`);

		for (const characterClass of own) {
			const tracks = Object.keys(characterClass.levels[0]).filter(
				(key) => key !== 'level' && key !== 'proficiency_bonus'
			);
			console.log(`  ${translate(characterClass.name, defaultLocale)} (${classKey(characterClass)})`);
			console.log(`    niveaux : 1–${characterClass.levels.length}, colonnes : ${tracks.join(', ')}`);
			console.log(`    classe  : ${characterClass.features.length} capacités`);
			for (const subclass of characterClass.subclasses) {
				const flag = subclass.complete === false ? ' (incomplète)' : '';
				console.log(
					`    ${subclass.id} : ${subclass.features.length} capacités${flag}`
				);
			}
		}
		console.log('');
	}

	for (const warning of warnings) console.warn(`WARN ${warning}`);

	const coverageLine = Object.entries(coverage)
		.map(([code, entry]) => {
			const percent = entry.total === 0 ? 0 : Math.round((entry.translated / entry.total) * 100);
			return `${code} ${entry.translated}/${entry.total} (${percent} %)`;
		})
		.join(' · ');
	console.log(`Traductions : ${coverageLine || 'aucun texte'}`);

	if (requireArg) {
		errors.push(
			...checkCoverageRequirements(coverage, requireArg.slice('--require='.length).split(','))
		);
	}

	if (writeReadme && errors.length === 0) updateReadmeCoverage(coverage, locales);

	if (errors.length > 0) {
		for (const error of errors) console.error(`ERROR ${error}`);
		console.error(`\n${errors.length} erreur(s).`);
		process.exit(1);
	}

	console.log(`${classes.length} classe(s) valide(s), ${warnings.length} avertissement(s).`);
}
