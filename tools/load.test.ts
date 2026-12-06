import { afterEach, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkCoverageRequirements, loadRules } from './load.ts';

const dirs: string[] = [];

function fixture(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), 'easydnd-rules-'));
	dirs.push(dir);
	for (const [path, content] of Object.entries(files)) {
		const target = join(dir, path);
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, content, 'utf8');
	}
	return dir;
}

afterEach(() => {
	while (dirs.length > 0) rmSync(dirs.pop() as string, { recursive: true, force: true });
});

const levels = Array.from({ length: 20 }, (_, index) => {
	const level = index + 1;
	const pb = 2 + Math.floor((level - 1) / 4);
	return `  - { level: ${level}, proficiency_bonus: ${pb}, rage_uses: ${level < 3 ? 2 : 3} }`;
});

function classFile(options: { extraFeature?: string; levelRows?: string[]; ruleset?: string } = {}) {
	return `id: mini
ruleset: "${options.ruleset ?? '5.5'}"
name: { fr: Mini, en: Mini }
hit_die: 8
primary_abilities: [str]
saving_throws: [str]
tracks:
  rage_uses: { fr: Rages, en: Rages }
levels:
${(options.levelRows ?? levels).join('\n')}
features:
  - id: rage
    level: 1
    name: { fr: Rage, en: Rage }
${options.extraFeature ?? ''}`;
}

const base = (characterClass = classFile()) => ({
	'locales.yml':
		'locales:\n  - { code: fr, label: Français, default: true }\n  - { code: en, label: English }\n',
	'rulesets.yml':
		'rulesets:\n  - { id: "5.5", year: 2024, label: { fr: Règles 2024, en: 2024 Rules } }\n',
	'5.5/classes/mini.yml': characterClass
});

describe('loadRules', () => {
	it('charge une classe valide et calcule la couverture', () => {
		const { classes, errors, coverage } = loadRules(fixture(base()));

		expect(errors).toEqual([]);
		expect(classes).toHaveLength(1);
		expect(classes[0].levels).toHaveLength(20);
		expect(coverage.fr.translated).toBe(coverage.fr.total);
	});

	it('signale un bonus de maîtrise incohérent', () => {
		const rows = levels.map((row) => row.replace('level: 5, proficiency_bonus: 3', 'level: 5, proficiency_bonus: 2'));
		const { errors } = loadRules(fixture(base(classFile({ levelRows: rows }))));

		expect(errors.join('\n')).toContain('proficiency_bonus');
	});

	it('signale une traduction par défaut manquante', () => {
		const characterClass = classFile().replace('name: { fr: Rage, en: Rage }', 'name: { en: Rage }');
		const { errors } = loadRules(fixture(base(characterClass)));

		expect(errors.join('\n')).toContain('traduction "fr" manquante');
	});

	it('signale une référence à une piste inconnue', () => {
		const characterClass = classFile().replace(
			'    name: { fr: Rage, en: Rage }',
			'    name: { fr: Rage, en: Rage }\n    effects: { kind: stance, damage_bonus: { track: rage_damage } }'
		);
		const { errors } = loadRules(fixture(base(characterClass)));

		expect(errors.join('\n')).toContain('colonne inconnue "rage_damage"');
	});

	it('signale un id de capacité en double', () => {
		const characterClass = classFile({
			extraFeature: '  - id: rage\n    level: 2\n    name: { fr: Rage, en: Rage }\n'
		});
		const { errors } = loadRules(fixture(base(characterClass)));

		expect(errors.join('\n')).toContain('id de capacité en double');
	});

	it('signale un fichier placé dans la mauvaise version', () => {
		const { errors } = loadRules(fixture(base(classFile({ ruleset: '5.0' }))));

		expect(errors.join('\n')).toContain('"ruleset" doit valoir "5.5"');
	});
});

describe('checkCoverageRequirements', () => {
	const coverage = {
		fr: { translated: 4, total: 4 },
		en: { translated: 1, total: 4 }
	};

	it('accepte un seuil atteint', () => {
		expect(checkCoverageRequirements(coverage, ['fr:100'])).toEqual([]);
	});

	it('refuse un seuil non atteint', () => {
		expect(checkCoverageRequirements(coverage, ['en:50'])[0]).toContain('25% < 50%');
	});

	it('signale une langue inconnue', () => {
		expect(checkCoverageRequirements(coverage, ['xx:10'])[0]).toContain('absente');
	});

	it('signale une exigence mal formée', () => {
		expect(checkCoverageRequirements(coverage, ['fr:abc'])[0]).toContain('forme');
	});
});
