// Importe une classe depuis aidedd (règles 2024) vers data/5.5/classes/<id>.yml.
// Extrait : identité, traits de base, tableau de progression (colonnes fusionnées),
// capacités, sous-classes et leurs capacités. Descriptions (text) et effects restent à écrire.
//
// Usage : bun tools/import-class.ts [slug...] [--dry]

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stringify } from 'yaml';
import {
	cellValue,
	cleanFeatureName,
	isFeaturePlaceholder,
	mergedHeader,
	parseTables,
	plain,
	slugify,
	strip
} from './source-html.ts';
import type { Cell } from './source-html.ts';

const BASE = 'https://www.aidedd.org/regles-24/classes';

const CLASSES: { slug: string; id: string; en: string }[] = [
	{ slug: 'barbare', id: 'barbarian', en: 'Barbarian' },
	{ slug: 'barde', id: 'bard', en: 'Bard' },
	{ slug: 'clerc', id: 'cleric', en: 'Cleric' },
	{ slug: 'druide', id: 'druid', en: 'Druid' },
	{ slug: 'ensorceleur', id: 'sorcerer', en: 'Sorcerer' },
	{ slug: 'guerrier', id: 'fighter', en: 'Fighter' },
	{ slug: 'magicien', id: 'wizard', en: 'Wizard' },
	{ slug: 'moine', id: 'monk', en: 'Monk' },
	{ slug: 'occultiste', id: 'warlock', en: 'Warlock' },
	{ slug: 'paladin', id: 'paladin', en: 'Paladin' },
	{ slug: 'rodeur', id: 'ranger', en: 'Ranger' },
	{ slug: 'roublard', id: 'rogue', en: 'Rogue' }
];

/** Noms anglais officiels des sous-classes (éditorial : absent de la source FR). */
const SUBCLASS_EN: Record<string, string> = {
	'Collège de la Danse': 'College of Dance',
	'Collège du Savoir': 'College of Lore',
	'Collège de la Séduction': 'College of Glamour',
	'Collège de la Vaillance': 'College of Valor',
	'Domaine de la Guerre': 'War Domain',
	'Domaine de la Lumière': 'Light Domain',
	'Domaine de la Ruse': 'Trickery Domain',
	'Domaine de la Vie': 'Life Domain',
	'Cercle des Astres': 'Circle of the Stars',
	'Cercle de la Lune': 'Circle of the Moon',
	'Cercle des Mers': 'Circle of the Sea',
	'Cercle de la Terre': 'Circle of the Land',
	'Sorcellerie aberrante': 'Aberrant Sorcery',
	'Sorcellerie draconique': 'Draconic Sorcery',
	'Sorcellerie mécanique': 'Clockwork Sorcery',
	'Sorcellerie sauvage': 'Wild Magic Sorcery',
	Champion: 'Champion',
	'Chevalier occulte': 'Eldritch Knight',
	'Maître de guerre': 'Battle Master',
	'Soldat psi': 'Psi Warrior',
	Abjurateur: 'Abjurer',
	Devin: 'Diviner',
	'Évocateur': 'Evoker',
	Illusionniste: 'Illusionist',
	'Credo des Éléments': 'Warrior of the Elements',
	'Credo de la Miséricorde': 'Warrior of Mercy',
	"Credo de l'Ombre": 'Warrior of Shadow',
	'Credo de la Paume': 'Warrior of the Open Hand',
	'Protecteur Archifée': 'Archfey Patron',
	'Protecteur Céleste': 'Celestial Patron',
	'Protecteur Fiélon': 'Fiend Patron',
	'Protecteur Grand Ancien': 'Great Old One Patron',
	'Serment des Anciens': 'Oath of the Ancients',
	'Serment de Dévotion': 'Oath of Devotion',
	'Serment de Gloire': 'Oath of Glory',
	'Serment de Vengeance': 'Oath of Vengeance',
	Belluaire: 'Beast Master',
	Chasseur: 'Hunter',
	'Traqueur des ténèbres': 'Gloom Stalker',
	'Vagabond féerique': 'Fey Wanderer',
	'Âme acérée': 'Soulknife',
	'Arnaqueur arcanique': 'Arcane Trickster',
	Assassin: 'Assassin',
	Voleur: 'Thief'
};

const ABILITIES: Record<string, string> = {
	force: 'str',
	dextérité: 'dex',
	constitution: 'con',
	intelligence: 'int',
	sagesse: 'wis',
	charisme: 'cha'
};

const SKILLS: Record<string, string> = {
	dressage: 'animal_handling',
	athlétisme: 'athletics',
	intimidation: 'intimidation',
	nature: 'nature',
	perception: 'perception',
	survie: 'survival',
	acrobaties: 'acrobatics',
	arcanes: 'arcana',
	histoire: 'history',
	intuition: 'insight',
	investigation: 'investigation',
	médecine: 'medicine',
	persuasion: 'persuasion',
	représentation: 'performance',
	supercherie: 'deception',
	discrétion: 'stealth',
	escamotage: 'sleight_of_hand',
	religion: 'religion'
};

function traitsFrom(rows: Cell[][]): Record<string, unknown> {
	const traits: Record<string, string> = {};
	for (const row of rows.slice(1)) {
		if (row.length >= 2) traits[plain(row[0].text)] = row[1].text;
	}

	const doc: Record<string, unknown> = {};

	const primary = traits['caractéristique principale'];
	if (primary) {
		doc.primary_abilities = primary
			.split(/\s+(?:et|ou)\s+|,\s*/)
			.map((item) => ABILITIES[plain(item)])
			.filter(Boolean);
	}

	const hitDie = /d\s*(\d+)/i.exec(traits['dé de vie'] ?? '');
	if (hitDie) doc.hit_die = Number(hitDie[1]);

	const saves = traits['maîtrise des jets de sauvegarde'] ?? traits['maîtrises des jets de sauvegarde'];
	if (saves) {
		doc.saving_throws = saves
			.split(/\s+(?:et|ou)\s+|,\s*/)
			.map((item) => ABILITIES[plain(item)])
			.filter(Boolean);
	}

	const skills = traits['maîtrises de compétence'] ?? traits['maîtrise de compétence'];
	if (skills) {
		const match = /(\d+)\s+au choix parmi\s*:\s*(.+)/i.exec(skills);
		if (match) {
			doc.skills = {
				choose: Number(match[1]),
				from: match[2]
					.split(',')
					.map((item) => SKILLS[plain(item.trim())])
					.filter(Boolean)
			};
		}
	}

	const weapons = plain(traits["maîtrises d'arme"] ?? traits['maîtrise des armes'] ?? '');
	if (weapons) {
		if (weapons.includes('courantes et de guerre')) doc.weapons = ['simple', 'martial'];
		else if (weapons.includes('courantes')) doc.weapons = ['simple'];
	}

	const armor = plain(traits['formation aux armures'] ?? '');
	if (armor) {
		if (armor.includes('aucune')) doc.armor = [];
		else {
			const list: string[] = [];
			if (armor.includes('légères')) list.push('light');
			if (armor.includes('intermédiaires')) list.push('medium');
			if (armor.includes('lourdes')) list.push('heavy');
			if (armor.includes('boucliers')) list.push('shield');
			doc.armor = list;
		}
	}

	const equipment = traits['équipement de départ'];
	if (equipment) doc.starting_equipment = { fr: equipment };

	return doc;
}

function progressionFrom(rows: Cell[][]) {
	const headerEnd = rows.findIndex((row) => row.length > 2 && row[0].text === 'Niveau');
	if (headerEnd === -1) return null;

	const labels = mergedHeader(rows.slice(0, headerEnd + 1));
	const body = rows.slice(headerEnd + 1).filter((row) => /^\d+$/.test(row[0]?.text ?? ''));

	const tracks: Record<string, { fr: string }> = {};
	const keys: (string | null)[] = labels.map((label, index) => {
		if (index <= 2) return null;

		const slot = /^Emplacements par niveau de sorts (\d+)$/.exec(label);
		if (slot) {
			const key = `slot_${slot[1]}`;
			tracks[key] = { fr: `Emplacements niveau ${slot[1]}` };
			return key;
		}

		const key = slugify(label);
		if (!key) return null;
		tracks[key] = { fr: label };
		return key;
	});

	const levels = body.map((row) => {
		const line: Record<string, number | string> = {
			level: Number(row[0].text),
			proficiency_bonus: Number((row[1]?.text ?? '').replace('+', ''))
		};
		keys.forEach((key, index) => {
			if (key) line[key] = cellValue(row[index]?.text ?? '');
		});
		return line;
	});

	return { tracks, levels, labels, body, featureColumn: labels.findIndex((label) => plain(label) === 'capacités de classe') };
}

/** Ajoute les capacités présentes dans le tableau mais titrées une seule fois (ASI, Fougue (2)…). */
export function reconcileClassFeatures(
	features: { id: string; level: number; name: { fr: string } }[],
	body: Cell[][],
	featureColumn: number
) {
	if (featureColumn === -1) return;

	const usedIds = new Set(features.map((feature) => feature.id));
	const canonical = new Map<string, string>();
	for (const feature of features) {
		const key = cleanFeatureName(feature.name.fr);
		if (!canonical.has(key)) canonical.set(key, feature.name.fr);
	}

	const add = (name: string, level: number) => {
		let id = `${slugify(name)}_${level}`;
		let suffix = 2;
		while (usedIds.has(id)) id = `${slugify(name)}_${level}_${suffix++}`;
		usedIds.add(id);
		features.push({ id, level, name: { fr: name } });
	};

	for (const [index, row] of body.entries()) {
		const level = index + 1;
		const cell = row[featureColumn]?.text ?? '';
		for (const raw of cell.split(',')) {
			if (isFeaturePlaceholder(raw)) continue;
			const cleaned = cleanFeatureName(raw);
			if (!cleaned) continue;
			if (features.some((feature) => feature.level === level && cleanFeatureName(feature.name.fr) === cleaned)) {
				continue;
			}
			add(canonical.get(cleaned) ?? raw.trim(), level);
		}
	}

	features.sort((a, b) => a.level - b.level);
}

function featuresFrom(html: string) {
	const items = [...html.matchAll(/<(h2|h3|h4)([^>]*)>([\s\S]*?)<\/\1>/g)].map((match) => ({
		tag: Number(match[1].slice(1)),
		attrs: match[2],
		text: strip(match[3])
	}));

	let section = 'class';
	let inSubclasses = false;
	const classFeatures: { id: string; level: number; name: { fr: string } }[] = [];
	const subclasses = new Map<string, { id: string; level: number; name: { fr: string } }[]>();
	const anchors = new Map<string, string>();
	const seen = new Set<string>();

	const idFor = (name: string, level: number) => {
		const base = slugify(name);
		const id = seen.has(base) ? `${base}_${level}` : base;
		seen.add(id);
		return id;
	};

	for (const item of items) {
		if (item.tag === 2 && /^sous-classes/i.test(item.text)) {
			inSubclasses = true;
			continue;
		}
		if (item.tag === 3) {
			section = inSubclasses ? item.text : 'class';
			if (inSubclasses) {
				if (!subclasses.has(section)) subclasses.set(section, []);
				const anchor = /id\s*=\s*["']([^"']+)/i.exec(item.attrs)?.[1];
				if (anchor) anchors.set(section, anchor);
			}
			continue;
		}
		if (item.tag !== 4) continue;

		const match = /^niveau\s+(\d+)\s*:\s*(.+)$/i.exec(item.text);
		if (!match) continue;

		const feature = {
			id: idFor(match[2], Number(match[1])),
			level: Number(match[1]),
			name: { fr: match[2] }
		};

		if (section === 'class') {
			classFeatures.push(feature);
		} else {
			const list = subclasses.get(section) ?? [];
			list.push(feature);
			subclasses.set(section, list);
		}
	}

	return { classFeatures, subclasses, anchors };
}

async function importClass(slug: string, id: string, en: string, dry: boolean) {
	const url = `${BASE}/${slug}/`;
	const html = /<article[\s\S]*?<\/article>/.exec(await (await fetch(url)).text())?.[0] ?? '';
	if (!html) throw new Error(`${slug} : article introuvable`);

	const tables = parseTables(html);
	const traitsTable = tables.find((rows) => (rows[0]?.[0].text ?? '').toLowerCase().startsWith('traits de base'));
	const progressionTable = tables.find((rows) =>
		rows.some((row) => row.length > 2 && row[0].text === 'Niveau')
	);

	if (!traitsTable) throw new Error(`${slug} : traits de base introuvables`);
	if (!progressionTable) throw new Error(`${slug} : tableau de progression introuvable`);

	const traits = traitsFrom(traitsTable);
	const progression = progressionFrom(progressionTable);
	if (!progression) throw new Error(`${slug} : progression illisible`);

	const { classFeatures, subclasses, anchors } = featuresFrom(html);
	reconcileClassFeatures(classFeatures, progression.body, progression.featureColumn);

	const nameFr = (traitsTable[0][0].text ?? '')
		.replace(/^traits de base du\s+/i, '')
		.replace(/^traits de base des\s+/i, '')
		.replace(/^traits de base de l['’]\s*/i, '')
		.replace(/^traits de base de la\s+/i, '')
		.replace(/^traits de base de\s+/i, '');
	const className = nameFr.charAt(0).toUpperCase() + nameFr.slice(1);

	const subclassDocs = [...subclasses.entries()].map(([frName, features]) => {
		const enName = SUBCLASS_EN[frName];
		const subclassId = enName ? slugify(enName) : slugify(frName);
		return {
			id: subclassId,
			name: { fr: frName, ...(enName ? { en: enName } : {}) },
			source: `${url}#${anchors.get(frName) ?? slugify(frName).replace(/_/g, '-')}`,
			...(features.length === 0 ? { complete: false } : {}),
			features
		};
	});

	const doc: Record<string, unknown> = {
		id,
		ruleset: '5.5',
		name: { fr: className, en },
		hit_die: traits.hit_die,
		primary_abilities: traits.primary_abilities,
		saving_throws: traits.saving_throws,
		...(traits.skills ? { skills: traits.skills } : {}),
		...(traits.weapons ? { weapons: traits.weapons } : {}),
		...(traits.armor ? { armor: traits.armor } : {}),
		...(traits.starting_equipment ? { starting_equipment: traits.starting_equipment } : {}),
		source: url,
		tracks: progression.tracks,
		levels: progression.levels,
		features: classFeatures,
		subclasses: subclassDocs
	};

	const header = [
		`# ${className} — règles 5.5 (2024)`,
		`# Généré par tools/import-class.ts depuis ${url}`,
		'# Les descriptions (text) et les effects structurés restent à compléter.'
	].join('\n');

	const yaml = `${header}\n\n${stringify(doc, { lineWidth: 0 })}`;

	if (dry) {
		console.log(yaml);
		return { id, classFeatures, subclassDocs, progression };
	}

	const moduleDir = (import.meta as ImportMeta & { dir?: string }).dir ?? process.cwd();
	writeFileSync(join(moduleDir, '..', 'data', '5.5', 'classes', `${id}.yml`), yaml, 'utf8');
	console.log(
		`${id} : ${progression.levels.length} niveaux, ${Object.keys(progression.tracks).length} pistes, ` +
			`${classFeatures.length} capacités de classe, ${subclassDocs.length} sous-classes`
	);
	return null;
}

if ((import.meta as ImportMeta & { main?: boolean }).main) {
	const args = process.argv.slice(2);
	const dry = args.includes('--dry');
	const slugs = args.filter((arg) => !arg.startsWith('--'));

	for (const entry of CLASSES) {
		if (slugs.length > 0 && !slugs.includes(entry.slug)) continue;
		await importClass(entry.slug, entry.id, entry.en, dry);
	}
}
