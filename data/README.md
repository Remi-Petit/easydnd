# Données de règles

Référentiel de D&D en **YAML**, une classe par fichier, rangé **par version de règles** :

```
data/
├── locales.yml                # langues disponibles (fr par défaut, en)
├── rulesets.yml               # registre des versions (5.0 = 2014, 5.5 = 2024)
└── 5.5/
    └── classes/
        └── barbarian.yml
```

Vérifier la cohérence (depuis la racine) :

```sh
bun run rules:check
```

`tools/load.ts` parse, valide et exporte les types TypeScript (`Ruleset`, `CharacterClass`,
`Feature`…) pour le futur moteur de calcul. Le YAML est la seule source de vérité.

## Langues (i18n)

`locales.yml` déclare les langues disponibles :

```yaml
locales:
  - code: fr
    label: Français
    default: true   # langue de rédaction, obligatoire dans chaque texte
  - code: en
    label: English
```

- **Tous** les textes destinés à l'affichage sont des cartes de langues : `name`, `text`,
  `summary`, `starting_equipment`, `label`. La langue par défaut est obligatoire ; les autres
  sont optionnelles et peuvent être ajoutées au fil de l'eau.
- Une clé de langue non déclarée dans `locales.yml` est une **erreur** (faute de frappe
  `fn:` détectée), pas un silence.
- `bun run rules:check` affiche la couverture, par exemple
  `Traductions : fr 84/84 (100 %) · en 43/84 (51 %)`.
- `translate(value, locale, defaultLocale)` (exporté par le loader) fait le repli : locale
  demandée → langue par défaut → première disponible.
- Ajouter une langue = une entrée dans `locales.yml`. Aucun autre fichier à modifier ; les
  textes manquants retombent sur le français.

L'i18n de l'interface (libellés du frontend) est un sujet séparé : il ne dépend pas de ces
fichiers et n'est pas traité ici.

## Couverture des traductions

Bloc généré par `bun run rules:readme` — ne pas éditer les chiffres à la main.

<!-- coverage:start -->
| Langue | Traduits | Manquants | Total | Couverture |
|---|---|---|---|---|
| fr | 622 | 0 | 622 | 100 % |
| en | 142 | 480 | 622 | 23 % |
<!-- coverage:end -->

## Versions de règles

`rulesets.yml` déclare chaque version :

```yaml
rulesets:
  - id: "5.0"
    year: 2014
    label: { fr: Règles 2014, en: 2014 Rules }
  - id: "5.5"
    year: 2024
    label: { fr: Règles 2024, en: 2024 Rules }
    supersedes: "5.0"
```

Règles :

- L'`id` (5.0, 5.5…) est utilisé **partout** : `data/<id>/classes/<classe>.yml`, champ
  `ruleset` du fichier (qui doit correspondre au dossier) et identité qualifiée
  `5.5/barbarian` (helper `classKey()`).
- Une classe garde un id **local** (`barbarian`) : la même classe peut donc coexister en 5.0 et
  en 5.5 sans collision, et les références internes (`{ track: rage_damage }`) restent locales.
- Ajouter une version = une entrée dans `rulesets.yml` + le dossier correspondant. Aucun code à
  toucher ; une version sans classes est valide (simple mention « aucune classe »).
- `supersedes` est **informatif** pour l'instant : pas d'héritage automatique entre versions. Une
  classe 5.5 est décrite telle quelle, pas comme un diff de la 5.0 — si le besoin d'overrides
  apparaît, on l'ajoutera explicitement.

## Structure d'un fichier de classe

```yaml
id: barbarian
ruleset: "5.5"                 # doit correspondre au dossier data/5.5/
name: { fr: Barbare, en: Barbarian }
hit_die: 12
primary_abilities: [str]
saving_throws: [str, con]
skills: { choose: 2, from: [...] }
weapons: [simple, martial]
armor: [light, medium, shield]
starting_equipment: { fr: "…" }
source: https://…

levels:                        # exactement 20 lignes, une par niveau
  - { level: 1, proficiency_bonus: 2, rage_uses: 2, rage_damage: 2, weapon_mastery: 2 }

features:                      # capacités de classe
  - id: rage
    level: 1
    name: { fr: Rage, en: Rage }
    text: { fr: "…" }          # affichage uniquement
    effects:                   # lu par le moteur de calcul
      kind: stance
      damage_bonus: { track: rage_damage }

subclasses:                    # voies, domaines, collèges…
  - id: berserker
    name: { fr: Voie du Berserker, en: Path of the Berserker }
    summary: { fr: "…" }
    features: [ … ]
```

**Pistes** : toute colonne de `levels` autre que `level` et `proficiency_bonus` est une piste
chiffrée (`rage_uses`, `rage_damage`…). Un effet la référence par `{ track: <colonne> }` ; le
loader vérifie que chaque référence existe.

## Effets

`effects.kind` est obligatoire, le reste dépend du type :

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
consultée (renvoi au Manuel des Joueurs). Le loader les liste en avertissement.

## Sources

`aidedd.org/regles-24/…` pour la 5.5. Les `text` sont des résumés originaux ; les valeurs
chiffrées proviennent du tableau de progression officiel.

## Intégration continue

`.github/workflows/ci.yml` s'exécute à chaque push (`master`/`main`) et sur les pull requests :

1. `bun tools/load.ts --require=fr:100` — validation du schéma/ids/pistes et couverture de la
   langue par défaut (la sortie est reprise dans le résumé du job) ;
2. `bun run rules:readme` puis `git diff --exit-code data/README.md` — la table de couverture
   doit être commitée à jour ;
3. `bun test` — tests unitaires et d'intégration hors ligne ;
4. `bun run rules:verify` — comparaison avec aidedd (**réseau requis**) ;
5. `bun run check` et `bun run build` dans `frontend/`.

## Tests

`bun test` (depuis la racine) :

- `tools/source-html.test.ts` — fusion d'en-têtes `colspan`/`rowspan`, entités HTML, noms de
  capacité (`Fougue (2)`), cellules vides, comparaison tolérante des valeurs ;
- `tools/load.test.ts` — validation du loader sur des dossiers temporaires (bonus de maîtrise,
  piste inconnue, id en double, traduction par défaut, mauvaise version) et seuils `--require` ;
- `tools/import-class.test.ts` — réconciliation tableau ↔ capacités (ASI, `Fougue (2)`,
  placeholders).

Les pages Svelte ne sont pas testées : elles sont présentationnelles et vérifiées manuellement.
Le jour où le moteur de dégâts arrive, ses formules devront être couvertes ici.

`--require` accepte `langue:pourcentage`, plusieurs exigences séparées par des virgules
(`--require=fr:100,en:80`). L'anglais est volontairement incomplet aujourd'hui, donc non exigé.

## Import mécanique d'une classe

`bun tools/import-class.ts [slug...]` génère `data/5.5/classes/<id>.yml` depuis
`aidedd.org/regles-24/classes/<slug>/` : identité, traits de base, tableau de progression
(colonnes fusionnées, valeurs y compris dés et emplacements de sorts), capacités par niveau et
sous-classes. Les capacités présentes dans le tableau mais titrées une seule fois (ASI,
« Fougue (2) »…) sont complétées automatiquement. `--dry` affiche le YAML sans écrire.

Ce que l'import **ne produit pas** : `text` (résumés), `effects` (moteur de calcul) et les noms
anglais des capacités — ces trois points restent à écrire à la main. Relancer l'import écrase un
fichier édité ; le barbare est écrit à la main et n'est pas régénéré.

## Vérification contre la source

`bun run rules:verify` télécharge chaque page source (cache dans `data/.cache/sources/`,
`bun run rules:verify --refresh` pour forcer) et compare le YAML aux titres et au tableau :

- capacités de classe : nom présent dans un titre « Niveau N : … » de la source ;
- sous-classes : nom présent en titre, capacités trouvées dans la bonne section avec le bon niveau ;
- tableau de progression : 20 lignes, bonus de maîtrise, colonnes déclarées dans `tracks`,
  et liste des capacités par niveau ;
- dé de vie relevé dans la table des traits de base.

Ce qui n'est **pas** vérifié : la prose des `text` (résumés rédigés), seulement les noms,
niveaux et valeurs chiffrées. Sortie : un rapport par classe, `ERROR` par écart (nom absent,
mauvais niveau, valeur différente), `WARN` pour une capacité de la source non reprise ; code de
sortie 1 dès qu'il y a une erreur (utilisable en CI).

## Consommation par le frontend

La page `/characters` de `frontend/` lit ces fichiers à la volée côté serveur (via
`tools/load.ts`) : modifier un YAML puis recharger suffit, sans étape de génération. La version
de règles se choisit dans la sidebar (`/characters/<ruleset>`), la langue via le cookie `lang` ;
`translate()` retombe sur la langue par défaut quand une traduction manque.

Le **tableau de bord** (`/`) trace les dégâts potentiels par niveau à partir des `effects`
(`attacks_per_action`, `extra_damage`, `stance.damage_bonus`). C'est un modèle v0 : arme 1d8+3,
cible toujours touchée, aucune ressource consommée — les hypothèses sont affichées sous le
graphique. Les classes sans effets structurés apparaissent à la ligne de base.

Le loader résout le dossier `data/` dans cet ordre : `EASYDND_DATA_DIR`, dossier du module,
puis remontée depuis le dossier courant (nécessaire en `vite preview` lancé depuis `frontend/`).

## SQLite (plus tard)

La base reviendra avec le backend Rust, qui importera ces fichiers YAML (pas de seeds SQL à
maintenir en double).
