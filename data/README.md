# Données de règles

Référentiel des règles de D&D (2024 pour l'instant), stocké en **SQLite**.

```
data/
├── schema.sql            # DDL (tables, contraintes, vue v_features)
├── seed/
│   └── 001_barbarian.sql # jeu de données : barbare 2024
└── easydnd.db            # généré, non versionné
```

Reconstruire la base (elle est recréée de zéro) :

```sh
bun tools/db.ts
```

## Modèle

| Table | Rôle |
|---|---|
| `rulesets` | Jeu de règles (`2024`) |
| `classes` | Identité, dé de vie, saves, compétences, équipement de départ |
| `subclasses` | Voies/domaines ; `data_complete = 0` quand la source ne détaille pas les capacités |
| `class_levels` | Bonus de maîtrise par niveau |
| `class_tracks` / `class_track_values` | Colonnes chiffrées du tableau de progression (Rages, Dégâts de Rage, Bottes d'arme…) |
| `features` | Capacités de classe (`subclass_id NULL`) ou de sous-classe, avec leur niveau |
| `v_features` | Vue lisible (classe, sous-classe, niveau, capacité) |

## Convention `features.effects`

Les valeurs exploitables par un futur moteur de calcul sont dans `effects` (JSON), avec un
vocabulaire volontairement minimal et extensible :

- `{"kind":"stance","resource":"barbarian.rage_uses","damage_bonus":"track:barbarian.rage_damage"}` :
  état activable, ressource consommée, valeur lue dans une piste (`track:<id>`).
- `{"kind":"attacks_per_action","count":2}` : nombre d'attaques par action.
- `{"kind":"extra_damage","dice":{"count":1,"faces":10},"once_per_turn":true}` :
  dés de dégâts supplémentaires ; `count` peut être un nombre ou `track:<id>`.
- `{"kind":"asi","value":2}`, `{"kind":"ability_floor","ability":"str"}` : modifications de caractéristiques.
- `{"kind":"save_advantage","ability":"dex"}`, `{"kind":"condition_immunity",…}` : modificateurs défensifs.

Le texte de `description` sert à l'affichage ; seul `effects` doit être lu par le calcul.

## Ajouter une classe

1. Créer `data/seed/002_<classe>.sql` (préfixe numérique = ordre d'application).
2. Insérer la classe, ses sous-classes, ses 20 lignes `class_levels`, ses pistes si nécessaire.
3. Insérer les capacités avec un `id` préfixé (`<classe>.<capacité>` ou `<sous-classe>.<capacité>`).
4. `bun tools/db.ts` puis vérifier la sortie (`foreign_key_check` inclus).
