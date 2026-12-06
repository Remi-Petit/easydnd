-- Barbare, règles 2024 (source : aidedd.org/regles-24/classes/barbare).
-- Les descriptions sont des résumés originaux ; les valeurs viennent du tableau de progression.

INSERT INTO rulesets (id, label) VALUES ('2024', 'Règles 2024');

INSERT INTO classes (
	id, ruleset_id, name_fr, name_en, primary_abilities, hit_die, saving_throws,
	skill_choices, skill_options, weapon_proficiencies, armor_training,
	starting_equipment, source_url
) VALUES (
	'barbarian', '2024', 'Barbare', 'Barbarian',
	'["str"]', 12, '["str","con"]',
	2,
	'["animal_handling","athletics","intimidation","nature","perception","survival"]',
	'["simple","martial"]',
	'["light","medium","shield"]',
	'(A) Hache à deux mains, 4 hachettes, sac d’explorateur, 15 po ; ou (B) 75 po',
	'https://www.aidedd.org/regles-24/classes/barbare/'
);

INSERT INTO subclasses (id, class_id, name_fr, name_en, description, data_complete, source_url) VALUES
(
	'barbarian-world-tree', 'barbarian', 'Voie de l’Arbre-Monde', 'Path of the World Tree',
	'La Rage puise dans la vitalité d’Yggdrasil : points de vie temporaires, branches spectrales qui téléportent, allonge accrue.',
	1, 'https://www.aidedd.org/regles-24/classes/barbare/#arbre-monde'
),
(
	'barbarian-berserker', 'barbarian', 'Voie du Berserker', 'Path of the Berserker',
	'La Rage tournée vers la violence pure : dégâts accrus en attaquant témérairement, immunités, représailles.',
	1, 'https://www.aidedd.org/regles-24/classes/barbare/#berserker'
),
(
	'barbarian-wild-heart', 'barbarian', 'Voie du Cœur sauvage', 'Path of the Wild Heart',
	'Affinité animale : rituels de la nature, options de Rage et d’aspect empruntées aux bêtes, sens accrus.',
	1, 'https://www.aidedd.org/regles-24/classes/barbare/#coeur-sauvage'
),
(
	'barbarian-zealot', 'barbarian', 'Voie du Zélateur', 'Path of the Zealot',
	'Non détaillée sur la source consultée (renvoi au Manuel des Joueurs) : capacités à compléter.',
	0, 'https://www.aidedd.org/regles-24/classes/barbare/#zelateur'
);

-- Tableau de progression : bonus de maîtrise
INSERT INTO class_levels (class_id, level, proficiency_bonus) VALUES
	('barbarian', 1, 2), ('barbarian', 2, 2), ('barbarian', 3, 2), ('barbarian', 4, 2),
	('barbarian', 5, 3), ('barbarian', 6, 3), ('barbarian', 7, 3), ('barbarian', 8, 3),
	('barbarian', 9, 4), ('barbarian', 10, 4), ('barbarian', 11, 4), ('barbarian', 12, 4),
	('barbarian', 13, 5), ('barbarian', 14, 5), ('barbarian', 15, 5), ('barbarian', 16, 5),
	('barbarian', 17, 6), ('barbarian', 18, 6), ('barbarian', 19, 6), ('barbarian', 20, 6);

-- Colonnes chiffrées du tableau de progression
INSERT INTO class_tracks (id, class_id, name_fr, name_en, unit) VALUES
	('barbarian.rage_uses', 'barbarian', 'Rages', 'Rages', 'uses'),
	('barbarian.rage_damage', 'barbarian', 'Dégâts de Rage', 'Rage Damage', 'bonus'),
	('barbarian.weapon_mastery_count', 'barbarian', 'Botte d’arme', 'Weapon Mastery', 'count');

INSERT INTO class_track_values (track_id, level, value) VALUES
	-- Utilisations de Rage
	('barbarian.rage_uses', 1, 2), ('barbarian.rage_uses', 2, 2),
	('barbarian.rage_uses', 3, 3), ('barbarian.rage_uses', 4, 3), ('barbarian.rage_uses', 5, 3),
	('barbarian.rage_uses', 6, 4), ('barbarian.rage_uses', 7, 4), ('barbarian.rage_uses', 8, 4),
	('barbarian.rage_uses', 9, 4), ('barbarian.rage_uses', 10, 4), ('barbarian.rage_uses', 11, 4),
	('barbarian.rage_uses', 12, 5), ('barbarian.rage_uses', 13, 5), ('barbarian.rage_uses', 14, 5),
	('barbarian.rage_uses', 15, 5), ('barbarian.rage_uses', 16, 5),
	('barbarian.rage_uses', 17, 6), ('barbarian.rage_uses', 18, 6), ('barbarian.rage_uses', 19, 6),
	('barbarian.rage_uses', 20, 6),
	-- Bonus aux dégâts de Rage
	('barbarian.rage_damage', 1, 2), ('barbarian.rage_damage', 2, 2), ('barbarian.rage_damage', 3, 2),
	('barbarian.rage_damage', 4, 2), ('barbarian.rage_damage', 5, 2), ('barbarian.rage_damage', 6, 2),
	('barbarian.rage_damage', 7, 2), ('barbarian.rage_damage', 8, 2),
	('barbarian.rage_damage', 9, 3), ('barbarian.rage_damage', 10, 3), ('barbarian.rage_damage', 11, 3),
	('barbarian.rage_damage', 12, 3), ('barbarian.rage_damage', 13, 3), ('barbarian.rage_damage', 14, 3),
	('barbarian.rage_damage', 15, 3),
	('barbarian.rage_damage', 16, 4), ('barbarian.rage_damage', 17, 4), ('barbarian.rage_damage', 18, 4),
	('barbarian.rage_damage', 19, 4), ('barbarian.rage_damage', 20, 4),
	-- Nombre de bottes d’arme maîtrisées
	('barbarian.weapon_mastery_count', 1, 2), ('barbarian.weapon_mastery_count', 2, 2),
	('barbarian.weapon_mastery_count', 3, 2),
	('barbarian.weapon_mastery_count', 4, 3), ('barbarian.weapon_mastery_count', 5, 3),
	('barbarian.weapon_mastery_count', 6, 3), ('barbarian.weapon_mastery_count', 7, 3),
	('barbarian.weapon_mastery_count', 8, 3), ('barbarian.weapon_mastery_count', 9, 3),
	('barbarian.weapon_mastery_count', 10, 4), ('barbarian.weapon_mastery_count', 11, 4),
	('barbarian.weapon_mastery_count', 12, 4), ('barbarian.weapon_mastery_count', 13, 4),
	('barbarian.weapon_mastery_count', 14, 4), ('barbarian.weapon_mastery_count', 15, 4),
	('barbarian.weapon_mastery_count', 16, 4), ('barbarian.weapon_mastery_count', 17, 4),
	('barbarian.weapon_mastery_count', 18, 4), ('barbarian.weapon_mastery_count', 19, 4),
	('barbarian.weapon_mastery_count', 20, 4);

-- Capacités de classe (subclass_id NULL)
INSERT INTO features (id, class_id, subclass_id, level, name_fr, name_en, description, effects) VALUES
(
	'barbarian.rage', 'barbarian', NULL, 1, 'Rage', 'Rage',
	'Action bonus (interdite en armure lourde) : résistance aux dégâts contondants, perforants et tranchants, bonus aux dégâts des attaques de Force, avantage aux tests et jets de sauvegarde de Force. Une utilisation revient sur repos court, toutes sur repos long. Dure jusqu’à la fin du tour suivant, prolongeable jusqu’à 10 minutes.',
	'{"kind":"stance","resource":"barbarian.rage_uses","damage_bonus":"track:barbarian.rage_damage","requires":"no_heavy_armor"}'
),
(
	'barbarian.unarmored_defense', 'barbarian', NULL, 1, 'Défense sans armure', 'Unarmored Defense',
	'CA = 10 + mod. Dextérité + mod. Constitution sans armure ; le bouclier reste autorisé.',
	'{"kind":"armor_class","formula":"10+dex+con","requires":"no_armor"}'
),
(
	'barbarian.weapon_mastery', 'barbarian', NULL, 1, 'Botte d’arme', 'Weapon Mastery',
	'Botte de deux types d’armes courantes ou de guerre au choix, modifiable à chaque repos long ; le nombre augmente avec le niveau.',
	'{"kind":"weapon_mastery","count":"track:barbarian.weapon_mastery_count"}'
),
(
	'barbarian.danger_sense', 'barbarian', NULL, 2, 'Sens du danger', 'Danger Sense',
	'Avantage aux jets de sauvegarde de Dextérité pour éviter des effets perçus, sauf si Incapable d’agir.',
	'{"kind":"save_advantage","ability":"dex"}'
),
(
	'barbarian.reckless_attack', 'barbarian', NULL, 2, 'Témérité', 'Reckless Attack',
	'Au premier jet d’attaque du tour, possibilité d’attaquer témérairement : avantage aux attaques de Force jusqu’au début du tour suivant, mais les attaques contre le barbare ont aussi l’avantage.',
	'{"kind":"attack_mode","advantage":"str","grants_advantage_to_enemies":true}'
),
(
	'barbarian.subclass', 'barbarian', NULL, 3, 'Sous-classe de barbare', 'Barbarian Subclass',
	'Choix de la voie. Les capacités de sous-classe arrivent aux niveaux 3, 6, 10 et 14.',
	NULL
),
(
	'barbarian.primal_knowledge', 'barbarian', NULL, 3, 'Savoir primal', 'Primal Knowledge',
	'Une compétence supplémentaire au choix dans la liste du barbare. Pendant la Rage, Acrobaties, Intimidation, Perception, Discrétion et Survie peuvent être résolues avec la Force.',
	'{"kind":"skill","skills":["acrobatics","intimidation","perception","stealth","survival"],"ability_override":"str","requires":"raging"}'
),
(
	'barbarian.asi.4', 'barbarian', NULL, 4, 'Amélioration de caractéristique', 'Ability Score Improvement',
	'Amélioration de caractéristique ou don au choix.',
	'{"kind":"asi","value":2}'
),
(
	'barbarian.extra_attack', 'barbarian', NULL, 5, 'Attaque supplémentaire', 'Extra Attack',
	'Deux attaques par action Attaque.',
	'{"kind":"attacks_per_action","count":2}'
),
(
	'barbarian.fast_movement', 'barbarian', NULL, 5, 'Déplacement rapide', 'Fast Movement',
	'Vitesse +3 m tant qu’aucune armure lourde n’est portée.',
	'{"kind":"speed_bonus","meters":3,"requires":"no_heavy_armor"}'
),
(
	'barbarian.feral_instinct', 'barbarian', NULL, 7, 'Instinct sauvage', 'Feral Instinct',
	'Avantage aux jets d’initiative.',
	'{"kind":"initiative_advantage"}'
),
(
	'barbarian.instinctive_pounce', 'barbarian', NULL, 7, 'Bond agressif', 'Instinctive Pounce',
	'Lors de l’action bonus d’entrée en Rage, déplacement possible de la moitié de la vitesse.',
	'{"kind":"movement","trigger":"enter_rage","distance":"half_speed"}'
),
(
	'barbarian.asi.8', 'barbarian', NULL, 8, 'Amélioration de caractéristique', 'Ability Score Improvement',
	'Amélioration de caractéristique ou don au choix.',
	'{"kind":"asi","value":2}'
),
(
	'barbarian.brutal_strike', 'barbarian', NULL, 9, 'Coup brutal', 'Brutal Strike',
	'Avec Témérité, renoncer à l’avantage d’une attaque de Force (sans désavantage) : +1d10 dégâts du même type, plus un effet au choix (Coup appuyé : repousse de 4,50 m ; Coup au jarret : vitesse −4,50 m jusqu’au tour suivant).',
	'{"kind":"extra_damage","dice":{"count":1,"faces":10},"trigger":"forfeit_reckless_advantage","once_per_turn":true,"options":["forceful","hamstring"]}'
),
(
	'barbarian.relentless_rage', 'barbarian', NULL, 11, 'Rage implacable', 'Relentless Rage',
	'À 0 point de vie pendant la Rage : jet de sauvegarde de Constitution DD 10 ; en cas de réussite, reste à 2 × niveau de barbare points de vie. Le DD augmente de 5 à chaque réutilisation et revient à 10 après un repos.',
	'{"kind":"survival","save":"con","dc":10,"dc_step":5,"hp_on_success":"2*class_level"}'
),
(
	'barbarian.asi.12', 'barbarian', NULL, 12, 'Amélioration de caractéristique', 'Ability Score Improvement',
	'Amélioration de caractéristique ou don au choix.',
	'{"kind":"asi","value":2}'
),
(
	'barbarian.brutal_strike.13', 'barbarian', NULL, 13, 'Coup brutal amélioré', 'Improved Brutal Strike',
	'Nouveaux effets de Coup brutal : Coup stupéfiant (désavantage au prochain jet de sauvegarde, pas d’attaque d’opportunité) et Coup déchirant (+5 au prochain jet d’attaque d’une autre créature contre la cible).',
	'{"kind":"extra_damage_options","options":["staggering","sundering"]}'
),
(
	'barbarian.persistent_rage', 'barbarian', NULL, 15, 'Rage persistante', 'Persistent Rage',
	'À l’initiative, récupérer toutes les utilisations de Rage (une fois par repos long). La Rage dure 10 minutes sans prolongation et ne s’arrête plus sur Incapable d’agir, seulement si Inconscient ou en armure lourde.',
	'{"kind":"resource_recovery","resource":"barbarian.rage_uses","trigger":"roll_initiative","frequency":"long_rest","duration_minutes":10}'
),
(
	'barbarian.asi.16', 'barbarian', NULL, 16, 'Amélioration de caractéristique', 'Ability Score Improvement',
	'Amélioration de caractéristique ou don au choix.',
	'{"kind":"asi","value":2}'
),
(
	'barbarian.brutal_strike.17', 'barbarian', NULL, 17, 'Coup brutal amélioré', 'Improved Brutal Strike',
	'Les dégâts supplémentaires du Coup brutal passent à 2d10 et deux effets différents peuvent s’appliquer en même temps.',
	'{"kind":"extra_damage","dice":{"count":2,"faces":10},"effects_at_once":2}'
),
(
	'barbarian.indomitable_might', 'barbarian', NULL, 18, 'Puissance indomptable', 'Indomitable Might',
	'Un total de test ou de jet de sauvegarde de Force inférieur à la valeur de Force est remplacé par cette valeur.',
	'{"kind":"ability_floor","ability":"str"}'
),
(
	'barbarian.epic_boon', 'barbarian', NULL, 19, 'Faveur épique', 'Epic Boon',
	'Don de Faveur épique ou autre don accessible au choix.',
	'{"kind":"feat","category":"epic_boon"}'
),
(
	'barbarian.primal_champion', 'barbarian', NULL, 20, 'Champion primitif', 'Primal Champion',
	'Force et Constitution +4, jusqu’à un maximum de 25.',
	'{"kind":"ability_increase","abilities":["str","con"],"value":4,"max":25}'
);

-- Voie de l’Arbre-Monde
INSERT INTO features (id, class_id, subclass_id, level, name_fr, name_en, description, effects) VALUES
(
	'barbarian-world-tree.vitality', 'barbarian', 'barbarian-world-tree', 3, 'Vitalité de l’arbre', 'Vitality of the Tree',
	'À l’activation de la Rage : points de vie temporaires égaux au niveau de barbare. Au début de chaque tour pendant la Rage, un allié à 3 m peut gagner des points de vie temporaires égaux à un nombre de d6 égal au bonus de dégâts de Rage.',
	'{"kind":"temp_hp","self":{"formula":"class_level"},"ally":{"dice":{"count":"track:barbarian.rage_damage","faces":6},"range_m":3,"requires":"raging"}}'
),
(
	'barbarian-world-tree.branches', 'barbarian', 'barbarian-world-tree', 6, 'Branches de l’Arbre', 'Branches of the Tree',
	'Réaction quand une créature visible commence son tour à 9 m : jet de sauvegarde de Force (DD 8 + Force + maîtrise) ou téléportation dans un espace libre près du barbare, vitesse réduite à 0 jusqu’à la fin du tour.',
	'{"kind":"reaction","save":"str","dc":"8+str+proficiency","range_m":9,"requires":"raging"}'
),
(
	'barbarian-world-tree.roots', 'barbarian', 'barbarian-world-tree', 10, 'Rosée de racines', 'Battering Roots',
	'Pendant la Rage, allonge +3 m avec les armes Lourdes ou Polyvalentes ; sur un coup porté avec une telle arme, une botte Poussée ou Renversement s’ajoute à celle utilisée.',
	'{"kind":"reach_bonus","meters":3,"weapon_properties":["heavy","versatile"],"requires":"raging"}'
),
(
	'barbarian-world-tree.travel', 'barbarian', 'barbarian-world-tree', 14, 'Voyage au gré de l’arbre', 'Travel Along the Tree',
	'Non détaillée sur la source consultée (renvoi au Manuel des Joueurs).',
	NULL
);

-- Voie du Berserker
INSERT INTO features (id, class_id, subclass_id, level, name_fr, name_en, description, effects) VALUES
(
	'barbarian-berserker.frenzy', 'barbarian', 'barbarian-berserker', 3, 'Frénésie', 'Frenzy',
	'Pendant la Rage et avec Témérité, la première cible touchée par une attaque de Force subit des d6 supplémentaires (nombre de d6 = bonus de dégâts de Rage), du même type que l’attaque.',
	'{"kind":"extra_damage","dice":{"count":"track:barbarian.rage_damage","faces":6},"trigger":"raging+reckless","once_per_turn":true}'
),
(
	'barbarian-berserker.mindless_rage', 'barbarian', 'barbarian-berserker', 6, 'Rage aveugle', 'Mindless Rage',
	'Immunité aux états Charmé et Effrayé pendant la Rage ; ces états cessent à l’entrée en Rage.',
	'{"kind":"condition_immunity","conditions":["charmed","frightened"],"requires":"raging"}'
),
(
	'barbarian-berserker.retaliation', 'barbarian', 'barbarian-berserker', 10, 'Représailles', 'Retaliation',
	'Réaction pour une attaque au corps à corps contre une créature à 1,50 m qui vient d’infliger des dégâts.',
	'{"kind":"reaction_attack","range_m":1.5}'
),
(
	'barbarian-berserker.intimidating_presence', 'barbarian', 'barbarian-berserker', 14, 'Présence intimidante', 'Intimidating Presence',
	'Action bonus : sauvegarde de Sagesse (DD 8 + Force + maîtrise) dans une émanation de 9 m ; en cas d’échec, Effrayé pendant 1 minute (nouvelle sauvegarde à la fin de chaque tour). Récupération après un repos long ou en dépensant une utilisation de Rage.',
	'{"kind":"save","action":"bonus","ability":"wis","dc":"8+str+proficiency","condition":"frightened","duration":"1min","area_m":9}'
);

-- Voie du Cœur sauvage
INSERT INTO features (id, class_id, subclass_id, level, name_fr, name_en, description, effects) VALUES
(
	'barbarian-wild-heart.animal_speaker', 'barbarian', 'barbarian-wild-heart', 3, 'Orateur animal', 'Animal Speaker',
	'Perception bestiale et Communication avec les animaux, uniquement en rituel ; la Sagesse est la caractéristique d’incantation.',
	'{"kind":"ritual_spells","spells":["beast_sense","speak_with_animals"],"ability":"wis"}'
),
(
	'barbarian-wild-heart.rage_of_the_wild', 'barbarian', 'barbarian-wild-heart', 3, 'Rage du prédateur', 'Rage of the Wilds',
	'À l’activation de la Rage, choix d’une option : Ours (résistance à presque tous les types de dégâts), Aigle (Désengagement et Pointe en action bonus), Loup (avantage aux attaques des alliés à 1,50 m d’un ennemi proche).',
	'{"kind":"rage_option","options":["bear","eagle","wolf"]}'
),
(
	'barbarian-wild-heart.aspect_of_the_wild', 'barbarian', 'barbarian-wild-heart', 6, 'Aspect de faune', 'Aspect of the Wilds',
	'Choix modifiable à chaque repos long : Chouette (vision dans le noir 18 m, ou +18 m), Panthère (escalade égale à la vitesse), Saumon (nage égale à la vitesse).',
	'{"kind":"choice","options":["owl","panther","salmon"],"changes_on":"long_rest"}'
),
(
	'barbarian-wild-heart.nature_speaker', 'barbarian', 'barbarian-wild-heart', 10, 'Orateur de la nature', 'Nature Speaker',
	'Communion avec la nature, uniquement en rituel ; la Sagesse est la caractéristique d’incantation.',
	'{"kind":"ritual_spells","spells":["commune_with_nature"],"ability":"wis"}'
),
(
	'barbarian-wild-heart.power_of_the_wild', 'barbarian', 'barbarian-wild-heart', 14, 'Puissance de la faune', 'Power of the Wilds',
	'Non détaillée sur la source consultée (renvoi au Manuel des Joueurs).',
	NULL
);
