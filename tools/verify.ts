// Vérifie data/<ruleset>/classes/*.yml contre la page source (aidedd.org).
// Contrôle : capacités (nom + niveau) par section, tableau de progression, dé de vie.
// Ne vérifie pas la prose des descriptions (résumés rédigés) : relecture humaine.
//
// Usage : bun tools/verify.ts [--refresh]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadRules } from './load.ts';
import type { CharacterClass } from './load.ts';
import {
	cleanFeatureName,
	isFeaturePlaceholder,
	mergedHeader,
	parseTables,
	plain,
	strip
} from './source-html.ts';

// `import.meta.dir` existe sous Bun (seul runtime prévu pour ce script).
const moduleDir = (import.meta as ImportMeta & { dir?: string }).dir ?? process.cwd();
const CACHE_DIR = join(moduleDir, '..', 'data', '.cache', 'sources');
const REFRESH = process.argv.includes('--refresh');

const normalize = (text: string) => plain(strip(text));

const articleOf = (html: string) => /<article[\s\S]*?<\/article>/.exec(html)?.[0] ?? html;

type Heading = { tag: 2 | 3 | 4; text: string };

function headings(html: string): Heading[] {
	return [...html.matchAll(/<(h2|h3|h4)[^>]*>([\s\S]*?)<\/\1>/g)].map((match) => ({
		tag: Number(match[1].slice(1)) as 2 | 3 | 4,
		text: strip(match[2])
	}));
}

type SourceFeature = { name: string; level: number; raw: string };

/** Regroupe les titres « Niveau N : Nom » par section (classe ou sous-classe). */
function indexFeatures(html: string, subclassIds: Map<string, string>) {
	const features = new Map<string, SourceFeature[]>();
	const sections: string[] = [];
	let section = 'class';

	for (const heading of headings(html)) {
		if (heading.tag === 3) {
			sections.push(heading.text);
			section = subclassIds.get(normalize(heading.text)) ?? section;
			continue;
		}
		if (heading.tag !== 4) continue;

		const match = /^niveau\s+(\d+)\s*:\s*(.+)$/.exec(normalize(heading.text));
		if (!match) continue;

		const list = features.get(section) ?? [];
		list.push({ level: Number(match[1]), name: cleanFeatureName(match[2]), raw: heading.text });
		features.set(section, list);
	}

	return { features, sections };
}

const asNumber = (text: string) => Number(text.replace(/[+\s]/g, ''));

/** Comparaison tolérante : nombres (« +2 » vs 2) et chaînes (« 1d6 », « +3 m », « - »). */
const sameCell = (source: string | undefined, yaml: unknown) => {
	const normalizeValue = (value: unknown) =>
		String(value ?? '')
			.replace(/\s+/g, '')
			.replace(/^\+/, '')
			.toLowerCase();
	return normalizeValue(source) === normalizeValue(yaml);
};

/** Compare une liste attendue (sous-classe) à celle de la source ; renvoie les messages. */
function compareFeatures(
	expected: SourceFeature[],
	actual: SourceFeature[],
	label: string,
	issues: string[],
	warnings: string[]
): number {
	const pool = [...actual];
	let verified = 0;

	for (const item of expected) {
		const index = pool.findIndex((candidate) => candidate.name === item.name);
		if (index === -1) {
			issues.push(`${label} : capacité « ${item.raw} » (niv. ${item.level}) absente de la source`);
			continue;
		}
		const found = pool.splice(index, 1)[0];
		if (found.level !== item.level) {
			issues.push(
				`${label} : « ${item.raw} » attendue au niveau ${item.level}, la source dit niveau ${found.level}`
			);
			continue;
		}
		verified++;
	}

	for (const leftover of pool) {
		warnings.push(`${label} : capacité de la source non reprise : « ${leftover.raw} » (niv. ${leftover.level})`);
	}

	return verified;
}

function expectedProficiencyBonus(level: number): number {
	return 2 + Math.floor((level - 1) / 4);
}

async function readSource(url: string): Promise<{ html: string; cached: boolean }> {
	mkdirSync(CACHE_DIR, { recursive: true });
	const file = join(CACHE_DIR, `${url.replace(/[^a-z0-9]+/gi, '_')}.html`);

	if (!REFRESH && existsSync(file)) {
		return { html: readFileSync(file, 'utf8'), cached: true };
	}

	try {
		const response = await fetch(url);
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		const html = await response.text();
		writeFileSync(file, html, 'utf8');
		return { html, cached: false };
	} catch (error) {
		if (existsSync(file)) {
			console.warn(`WARN ${url} : ${(error as Error).message}, utilisation du cache`);
			return { html: readFileSync(file, 'utf8'), cached: true };
		}
		throw new Error(`${url} : ${(error as Error).message} (aucun cache)`);
	}
}

function verifyClass(characterClass: CharacterClass, source: string, issues: string[], warnings: string[]) {
	const html = articleOf(source);
	const subclassIds = new Map(
		characterClass.subclasses.map((subclass) => [normalize(subclass.name.fr), subclass.id])
	);
	const { features, sections } = indexFeatures(html, subclassIds);

	// Capacités de classe : un titre par capacité (l'ASI n'est titrée qu'au niveau 4 mais
	// revient aux niveaux 8/12/16) — le niveau est confirmé par le tableau de progression.
	const classHeadings = features.get('class') ?? [];
	const headingNames = new Set(classHeadings.map((heading) => heading.name));
	const yamlNames = new Set(
		characterClass.features.map((feature) => cleanFeatureName(feature.name.fr))
	);
	let classVerified = 0;

	for (const feature of characterClass.features) {
		if (headingNames.has(cleanFeatureName(feature.name.fr))) {
			classVerified++;
		} else {
			issues.push(
				`${characterClass.id} (classe) : capacité « ${feature.name.fr} » absente des titres de la source`
			);
		}
	}

	for (const heading of classHeadings) {
		if (!yamlNames.has(heading.name)) {
			warnings.push(
				`${characterClass.id} (classe) : capacité de la source non reprise : « ${heading.raw} » (niv. ${heading.level})`
			);
		}
	}

	// Sous-classes : nom présent en titre + capacités de la bonne section
	const seenSections = new Set(sections.map(normalize));
	let subclassVerified = 0;
	for (const subclass of characterClass.subclasses) {
		if (!seenSections.has(normalize(subclass.name.fr))) {
			issues.push(`${characterClass.id} : sous-classe « ${subclass.name.fr} » absente de la source`);
		}

		const expected: SourceFeature[] = subclass.features.map((feature) => ({
			name: cleanFeatureName(feature.name.fr),
			level: feature.level,
			raw: feature.name.fr
		}));
		subclassVerified += compareFeatures(
			expected,
			features.get(subclass.id) ?? [],
			`${characterClass.id} › ${subclass.id}`,
			issues,
			warnings
		);
	}

	// Tableau de progression
	const tables = parseTables(html);
	const table = tables.find((rows) =>
		rows.some((row) => row.length > 2 && row[0].text === 'Niveau')
	);
	let tableOk = false;

	if (!table) {
		issues.push(`${characterClass.id} : tableau de progression introuvable`);
	} else {
		const headerEnd = table.findIndex((row) => row.length > 2 && row[0].text === 'Niveau');
		const header = mergedHeader(table.slice(0, headerEnd + 1)).map(normalize);
		const rows = table
			.slice(headerEnd + 1)
			.filter((row) => /^\d+$/.test(row[0]?.text ?? ''))
			.map((row) => row.map((cell) => cell.text));
		tableOk = true;

		if (rows.length !== 20) {
			issues.push(`${characterClass.id} : ${rows.length} lignes dans le tableau de progression (attendu 20)`);
			tableOk = false;
		}

		const levelColumn = 0;
		const pbColumn = header.indexOf('bonus de maîtrise') === -1 ? 1 : header.indexOf('bonus de maîtrise');
		const featureColumn = header.indexOf('capacités de classe');

		const findColumn = (key: string, label: string) => {
			const direct = header.indexOf(normalize(label));
			if (direct !== -1) return direct;
			const slot = /^slot_(\d+)$/.exec(key);
			return slot ? header.indexOf(normalize(`Emplacements par niveau de sorts ${slot[1]}`)) : -1;
		};

		for (const [index, row] of rows.entries()) {
			const level = index + 1;
			if (asNumber(row[levelColumn]) !== level) {
				issues.push(`${characterClass.id} : ligne ${index + 1} du tableau, niveau « ${row[levelColumn]} »`);
				tableOk = false;
				continue;
			}

			if (pbColumn !== -1 && asNumber(row[pbColumn]) !== expectedProficiencyBonus(level)) {
				issues.push(
					`${characterClass.id} : niveau ${level}, bonus de maîtrise ${row[pbColumn]} (attendu +${expectedProficiencyBonus(level)})`
				);
				tableOk = false;
			}

			if (featureColumn !== -1) {
				const fromSource = (row[featureColumn] ?? '')
					.split(',')
					.map((item) => cleanFeatureName(item))
					.filter((item) => item.length > 0 && !isFeaturePlaceholder(item));
				const fromYaml = characterClass.features
					.filter((feature) => feature.level === level)
					.map((feature) => cleanFeatureName(feature.name.fr))
					.filter((name) => !isFeaturePlaceholder(name));
				const missing = fromSource.filter((name) => !fromYaml.includes(name));
				const extra = fromYaml.filter((name) => !fromSource.includes(name));
				if (missing.length > 0) {
					issues.push(
						`${characterClass.id} : niveau ${level}, capacités du tableau absentes du YAML : ${missing.join(', ')}`
					);
					tableOk = false;
				}
				if (extra.length > 0) {
					issues.push(
						`${characterClass.id} : niveau ${level}, capacités du YAML absentes du tableau : ${extra.join(', ')}`
					);
					tableOk = false;
				}
			}

			for (const [key, label] of Object.entries(characterClass.tracks ?? {})) {
				const column = findColumn(key, label.fr);
				if (column === -1) {
					issues.push(`${characterClass.id} : colonne « ${label.fr} » absente du tableau de la source`);
					tableOk = false;
					continue;
				}
				const expected = characterClass.levels[level - 1]?.[key];
				if (!sameCell(row[column], expected)) {
					issues.push(
						`${characterClass.id} : niveau ${level}, « ${label.fr} » = ${row[column]} dans la source, ${String(expected)} dans le YAML`
					);
					tableOk = false;
				}
			}
		}
	}

	// Dé de vie (table des traits de base)
	let hitDieOk = false;
	const hitDieRow = tables.flat().find((row) => normalize(row[0]?.text ?? '') === 'dé de vie');
	if (!hitDieRow) {
		warnings.push(`${characterClass.id} : ligne « Dé de vie » introuvable (non vérifié)`);
	} else {
		const match = /d\s*(\d+)/i.exec(hitDieRow[1]?.text ?? '');
		if (!match) {
			warnings.push(`${characterClass.id} : dé de vie illisible (« ${hitDieRow[1]?.text} »)`);
		} else if (Number(match[1]) !== characterClass.hit_die) {
			issues.push(
				`${characterClass.id} : dé de vie ${hitDieRow[1].text} dans la source, d${characterClass.hit_die} dans le YAML`
			);
		} else {
			hitDieOk = true;
		}
	}

	return {
		classFeatures: classVerified,
		subclassFeatures: subclassVerified,
		tableOk,
		hitDieOk
	};
}

const { classes } = loadRules();
const issues: string[] = [];
const warnings: string[] = [];
let checked = 0;

for (const characterClass of classes) {
	if (!characterClass.source) {
		issues.push(`${characterClass.id} : source manquante, impossible de vérifier`);
		continue;
	}

	let source: { html: string; cached: boolean };
	try {
		source = await readSource(characterClass.source);
	} catch (error) {
		issues.push(String((error as Error).message));
		continue;
	}

	const result = verifyClass(characterClass, source.html, issues, warnings);
	checked++;

	console.log(
		`${characterClass.name.fr} (${characterClass.ruleset}/${characterClass.id}) — ${source.cached ? 'cache' : 'téléchargé'}`
	);
	console.log(
		`  capacités : ${result.classFeatures}/${characterClass.features.length} classe · ` +
			`${result.subclassFeatures}/${characterClass.subclasses.reduce((sum, item) => sum + item.features.length, 0)} sous-classes`
	);
	console.log(`  tableau   : ${result.tableOk ? 'conforme' : 'ÉCART'}`);
	console.log(`  dé de vie : ${result.hitDieOk ? 'conforme' : 'ÉCART'}`);
}

for (const warning of warnings) console.warn(`WARN ${warning}`);
for (const issue of issues) console.error(`ERROR ${issue}`);

if (issues.length > 0) {
	console.error(`\n${issues.length} erreur(s), ${checked} classe(s) vérifiée(s).`);
	process.exit(1);
}

console.log(`\n${checked} classe(s) vérifiée(s) contre la source, ${warnings.length} avertissement(s).`);
