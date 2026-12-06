// Reconstruit data/easydnd.db à partir de data/schema.sql + data/seed/*.sql.
// Usage : bun tools/db.ts   (ou `bun run db:build` depuis la racine)

import { Database } from 'bun:sqlite';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = join(import.meta.dir, '..');
const dataDir = join(repoRoot, 'data');
const seedDir = join(dataDir, 'seed');
const dbPath = join(dataDir, 'easydnd.db');

rmSync(dbPath, { force: true });
rmSync(`${dbPath}-journal`, { force: true });

const db = new Database(dbPath, { create: true, strict: true });
db.exec('PRAGMA foreign_keys = ON');
db.exec(readFileSync(join(dataDir, 'schema.sql'), 'utf8'));

const seeds = readdirSync(seedDir)
	.filter((file) => file.endsWith('.sql'))
	.sort();

db.transaction(() => {
	for (const file of seeds) {
		db.exec(readFileSync(join(seedDir, file), 'utf8'));
	}
})();

const problems = db.query('PRAGMA foreign_key_check').all();
if (problems.length > 0) {
	console.error('Clés étrangères invalides :', problems);
	process.exit(1);
}

const count = (table: string) =>
	(db.query(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;

console.log(`Base construite : ${dbPath}`);
console.log(`  seeds        : ${seeds.join(', ')}`);
console.log(`  rulesets     : ${count('rulesets')}`);
console.log(`  classes      : ${count('classes')}`);
console.log(`  subclasses   : ${count('subclasses')}`);
console.log(`  features     : ${count('features')}`);
console.log(`  track values : ${count('class_track_values')}`);

const progression = db
	.query(
		`SELECT
			l.level,
			l.proficiency_bonus AS maîtrise,
			(SELECT value FROM class_track_values v
				WHERE v.track_id = 'barbarian.rage_uses' AND v.level = l.level) AS rages,
			(SELECT value FROM class_track_values v
				WHERE v.track_id = 'barbarian.rage_damage' AND v.level = l.level) AS dégâts,
			(SELECT value FROM class_track_values v
				WHERE v.track_id = 'barbarian.weapon_mastery_count' AND v.level = l.level) AS bottes,
			COALESCE(
				(SELECT group_concat(name_fr, ', ') FROM features f
					WHERE f.class_id = l.class_id AND f.subclass_id IS NULL AND f.level = l.level),
				''
			) AS capacités
		FROM class_levels l
		WHERE l.class_id = 'barbarian'
		ORDER BY l.level`
	)
	.all();

console.table(progression);
db.close();
