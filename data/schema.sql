-- Référentiel de règles D&D (SQLite).
-- Schéma appliqué par `bun tools/db.ts` : la base data/easydnd.db est un artefact,
-- la vérité est dans ce fichier + data/seed/*.sql.

PRAGMA foreign_keys = ON;

DROP VIEW IF EXISTS v_features;
DROP TABLE IF EXISTS features;
DROP TABLE IF EXISTS class_track_values;
DROP TABLE IF EXISTS class_tracks;
DROP TABLE IF EXISTS class_levels;
DROP TABLE IF EXISTS subclasses;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS rulesets;

-- Jeux de règles (2014, 2024, …)
CREATE TABLE rulesets (
	id TEXT PRIMARY KEY,
	label TEXT NOT NULL
);

-- Classes de personnage
CREATE TABLE classes (
	id TEXT PRIMARY KEY,                     -- 'barbarian'
	ruleset_id TEXT NOT NULL REFERENCES rulesets (id) ON DELETE CASCADE,
	name_fr TEXT NOT NULL,
	name_en TEXT NOT NULL,
	primary_abilities TEXT NOT NULL CHECK (json_valid (primary_abilities)), -- ["str"]
	hit_die INTEGER NOT NULL CHECK (hit_die IN (6, 8, 10, 12)),
	saving_throws TEXT NOT NULL CHECK (json_valid (saving_throws)),         -- ["str","con"]
	skill_choices INTEGER,
	skill_options TEXT CHECK (skill_options IS NULL OR json_valid (skill_options)),
	weapon_proficiencies TEXT CHECK (weapon_proficiencies IS NULL OR json_valid (weapon_proficiencies)),
	armor_training TEXT CHECK (armor_training IS NULL OR json_valid (armor_training)),
	starting_equipment TEXT,
	source_url TEXT
);

-- Sous-classes (voies, domaines, collèges…)
CREATE TABLE subclasses (
	id TEXT PRIMARY KEY,                     -- 'barbarian-berserker'
	class_id TEXT NOT NULL REFERENCES classes (id) ON DELETE CASCADE,
	name_fr TEXT NOT NULL,
	name_en TEXT NOT NULL,
	description TEXT,
	data_complete INTEGER NOT NULL DEFAULT 1 CHECK (data_complete IN (0, 1)),
	source_url TEXT
);

CREATE INDEX idx_subclasses_class ON subclasses (class_id);

-- Une ligne par niveau de classe : valeurs communes à toutes les sous-classes
CREATE TABLE class_levels (
	class_id TEXT NOT NULL REFERENCES classes (id) ON DELETE CASCADE,
	level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 20),
	proficiency_bonus INTEGER NOT NULL CHECK (proficiency_bonus BETWEEN 2 AND 6),
	PRIMARY KEY (class_id, level)
);

-- Colonnes chiffrées du tableau de progression (Rages, Dégâts de Rage, Bottes d'arme…)
CREATE TABLE class_tracks (
	id TEXT PRIMARY KEY,                     -- 'barbarian.rage_uses'
	class_id TEXT NOT NULL REFERENCES classes (id) ON DELETE CASCADE,
	name_fr TEXT NOT NULL,
	name_en TEXT,
	unit TEXT                                -- 'uses', 'bonus', 'count', 'dice'…
);

CREATE TABLE class_track_values (
	track_id TEXT NOT NULL REFERENCES class_tracks (id) ON DELETE CASCADE,
	level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 20),
	value INTEGER NOT NULL,
	PRIMARY KEY (track_id, level)
);

-- Capacités de classe (subclass_id NULL) ou de sous-classe
CREATE TABLE features (
	id TEXT PRIMARY KEY,                     -- 'barbarian.rage'
	class_id TEXT NOT NULL REFERENCES classes (id) ON DELETE CASCADE,
	subclass_id TEXT REFERENCES subclasses (id) ON DELETE CASCADE,
	level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 20),
	name_fr TEXT NOT NULL,
	name_en TEXT,
	description TEXT,
	-- Données structurées pour le moteur de calcul (voir data/README.md) :
	-- {"kind": "extra_damage", "dice": {"count": 1, "faces": 10}}
	effects TEXT CHECK (effects IS NULL OR json_valid (effects))
);

CREATE INDEX idx_features_class_level ON features (class_id, level);
CREATE INDEX idx_features_subclass_level ON features (subclass_id, level);

-- Vue lisible pour explorer les capacités
CREATE VIEW v_features AS
SELECT
	f.id,
	c.id AS class_id,
	c.name_fr AS class_name,
	s.id AS subclass_id,
	s.name_fr AS subclass_name,
	f.level,
	f.name_fr,
	f.name_en,
	f.effects
FROM features f
JOIN classes c ON c.id = f.class_id
LEFT JOIN subclasses s ON s.id = f.subclass_id
ORDER BY f.class_id, f.subclass_id, f.level, f.id;
