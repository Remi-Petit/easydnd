# Données de règles

Référentiel de D&D (2024 pour l'instant), en **YAML**, un fichier par classe :

```
data/
└── classes/
    └── barbarian.yml
```

Vérifier la cohérence des fichiers (depuis la racine) :

```sh
bun run rules:check
```

Le loader est `tools/load.ts` : il parse, valide, et affiche un résumé. Il exporte aussi les
types TypeScript (`CharacterClass`, `Feature`, …) pour le futur moteur de calcul — le YAML est
donc la seule source de vérité, lisible en diff et éditable sans client de base.

## Structure d'un fichier de classe

```yaml
id: barbarian
ruleset: "2024"
name: { fr: Barbare, en: Barbarian }
hit_die: 12
primary_abilities: [str]
saving_throws: [str, con]
skills: { choose: 2, from: [...] }
weapons: [simple, martial]
armor: [light, medium, shield]
starting_equipment: "…"
source: https://…

levels:                        # exactement 20 lignes, une par niveau
  - { level: 1, proficiency_bonus: 2, rage_uses: 2, rage_damage: 2, weapon_mastery: 2 }

features:                      # capacités de classe
  - id: rage
    level: 1
    name: { fr: Rage, en: Rage }
    text: "…"                  # affichage uniquement
    effects:                   # lu par le moteur de calcul
      kind: stance
      damage_bonus: { track: rage_damage }

subclasses:                    # voies, domaines, collèges…
  - id: berserker
    name: { fr: Voie du Berserker, en: Path of the Berserker }
    summary: "…"
    features: [ … ]            # mêmes champs que les capacités de classe
```

**Pistes** : toute colonne de `levels` autre que `level` et `proficiency_bonus` est une piste
chiffrée (`rage_uses`, `rage_damage`…). Un effet la référence par `{ track: <colonne> }` ; le
loader vérifie que chaque référence existe.

## Effets

`effects.kind` est obligatoire, le reste dépend du type. Vocabulaire actuel :

| `kind` | Champs usuels |
|---|---|
| `stance` | `resource`, `damage_bonus`, `requires` |
| `attacks_per_action` | `count` |
| `extra_damage` | `dice: { count, faces }`, `trigger`, `once_per_turn`, `options` |
| `extra_damage_options` | `options` |
| `asi`, `ability_floor`, `ability_increase` | `value`, `ability`/`abilities`, `max` |
| `save_advantage`, `condition_immunity`, `initiative_advantage` | `ability`, `conditions` |
| `armor_class`, `speed_bonus`, `reach_bonus`, `movement` | `formula`, `meters`, `distance` |
| `resource_recovery`, `survival` | `resource`, `save`, `dc`, `dc_step` |
| `skill`, `feat`, `ritual_spells`, `save`, `reaction`, `reaction_attack`, `temp_hp` | selon le cas |

`dice.count` vaut un nombre ou `{ track: … }`.

## Incomplétude

`complete: false` sur une capacité ou une sous-classe signale une donnée absente de la source
consultée (renvoi au Manuel des Joueurs). Le loader les liste en avertissement plutôt que de
laisser croire que la donnée existe.

## Sources

`aidedd.org/regles-24/…`. Les `text` sont des résumés originaux (pas de copie du texte source) ;
les valeurs chiffrées proviennent du tableau de progression officiel.

## SQLite (plus tard)

La base reviendra avec le backend Rust : il importera ces mêmes fichiers YAML (pas de seeds SQL
à maintenir en double).
