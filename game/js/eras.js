/* DINOCHRONO — données des 10 époques (tableaux) : palettes, obstacles, humour, musique */
'use strict';

/* k : clé de dessin — w/h en px de référence — p : poids de tirage — alt : altitude si air */
const ERAS = [
  {
    id: 'prehistoire', nom: 'PRÉHISTOIRE', nomCourt: 'PRÉHISTOIRE', titre: 'Vallée des Origines',
    sous: 'où le Wi-Fi a une barre (de rocher)',
    pal: {
      ciel: ['#FFD98E', '#FFB37D'], soleil: '#FF8A5C',
      loin1: '#8A5A7A', loin2: '#B47C8F',
      mi1: '#5E8C61', mi2: '#79A96F', brume: '#FFC9A3',
      sol: '#E8A96C', sol2: '#D89455', tache: '#C17F45', contour: '#4A3347', accent: '#FF6B6B',
    },
    deco: { volcan: true, fougere: true, oiseaux: true },
    obstacles: [
      { k: 'cactus1', w: 36, h: 58, p: 5, nom: 'Cactus Placide', blague: 'Il sourit. Enfin, il essaie.' },
      { k: 'cactus2', w: 46, h: 92, p: 4, nom: 'Grand Cactus Grognon', blague: 'Personne ne l\'arrose depuis 66 M d\'années.' },
      { k: 'rocher', w: 70, h: 46, p: 4, nom: 'Rocher Discret', blague: 'Il était là avant toi.' },
      { k: 'crane', w: 64, h: 48, p: 3, nom: 'Crâne de cousin', blague: 'Il n\'a pas vu le distributeur.' },
      { k: 'distributeur', w: 54, h: 96, p: 2, ana: true, nom: 'Distributeur de sodas', blague: 'Paiement en cailloux uniquement.' },
      { k: 'borne_wifi', w: 48, h: 74, p: 2, ana: true, nom: 'Borne Wi-Fi des cavernes', blague: 'Signal : 1 barre (de rocher).' },
    ],
    airs: [
      { k: 'ptero', w: 88, h: 40, p: 5, alt: 'bas', nom: 'Ptérodactyle en retard', blague: 'Payé en poisson. Pas depuis longtemps.' },
      { k: 'ptero', w: 88, h: 40, p: 5, alt: 'haut', nom: 'Ptérodactyle distrait', blague: 'Ne saute pas sous lui. Passe dessous.' },
    ],
    obstaclesNuit: [
      { k: 'raptor_nuit', w: 74, h: 68, p: 5, nom: 'Raptor nocturne', blague: "Il ne dort jamais. Jamais. Sérieusement." },
      { k: 'champi_lum', w: 48, h: 60, p: 4, nom: 'Champignon phosphorescent', blague: "L'éclairage public de la vallée." },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 64, h: 44, p: 5, alt: 'bas', nom: 'Chauve-souris de garde', blague: 'Elle facture les heures de nuit.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : ce distributeur de sodas est posé là depuis 66 millions d\'années. Personne n\'a de pièce.',
      'Faute de Wi-Fi, les dinosaures communiquent en grognant. Le débit reste nul.',
      'Ce panneau annonce « Chantier T. Rex ». Les délais préhistoriques ne sont pas respectés.',
    ],
    morts: [
      'La préhistoire ne pardonne pas. Surtout les cactus.',
      '66 millions d\'années d\'évolution, et tu te cognes là ?',
      'Le T. Rex du panneau ne défendait même pas son chantier.',
    ],
    musique: { bpm: 92, root: 36, gamme: [0, 3, 5, 7, 10, 12, 15, 17], onde: 'triangle', basse: [0, null, 0, null, 2, null, 2, null, 0, null, 0, null, 3, null, 2, null], lead: [0, null, null, 2, null, 3, null, null, 4, null, null, 3, null, 2, null, null] },
    dist: 2400,
  },
  {
    id: 'egypte', nom: 'ÉGYPTE ANTIQUE', nomCourt: 'ÉGYPTE', titre: 'Bords du Nil',
    sous: 'pyramides à louer, vue sur le fleuve',
    pal: {
      ciel: ['#8FD3E8', '#FFEDB8'], soleil: '#FFD23F',
      loin1: '#D9A05B', loin2: '#E8B968',
      mi1: '#C98F4E', mi2: '#E0AC66', brume: '#F2D9A6',
      sol: '#E8C37E', sol2: '#D9AC5E', tache: '#C1934A', contour: '#5B4423', accent: '#3FC1C9',
    },
    deco: { pyramides: true, palmier: true, felouque: true },
    obstacles: [
      { k: 'colonne', w: 46, h: 96, p: 5, nom: 'Colonne papyri', blague: 'Gravure : « J\'étais là ».' },
      { k: 'obelisque', w: 40, h: 100, p: 3, nom: 'Obélisque pressé', blague: 'Il n\'a jamais compris pourquoi.' },
      { k: 'amphore', w: 44, h: 56, p: 5, nom: 'Grande amphore', blague: 'Contient du jus de dattes tiède.' },
      { k: 'palmier_egypte', w: 54, h: 84, p: 4, nom: 'Palmier de l\'oasis', blague: 'Vend des ombres à prix d\'or.' },
      { k: 'pyramide_vente', w: 70, h: 66, p: 2, ana: true, nom: 'Pyramide à saisir', blague: '3 pièces + vue sur le Nil. Chauffage inclus.' },
    ],
    airs: [
      { k: 'ibis', w: 62, h: 36, p: 4, alt: 'haut', nom: 'Ibis sacré (contractuel)', blague: 'Il fait grève à mi-hauteur.' },
      { k: 'scarabee', w: 52, h: 34, p: 4, alt: 'bas', nom: 'Scarabée pressé', blague: 'Il pousse une boule de... sable.' },
    ],
    obstaclesNuit: [
      { k: 'scorpion_nuit', w: 64, h: 46, p: 5, nom: 'Scorpion de nuit', blague: "Le jour, il fait la sieste sous le sable." },
      { k: 'momie', w: 48, h: 84, p: 4, nom: 'Momie noctambule', blague: "Elle sortait juste prendre l'air. En bandages." },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 62, h: 42, p: 5, alt: 'bas', nom: 'Chauve-souris du Nil', blague: 'Elle surveille les pyramides. Bénévolement.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : le pharaon a commandé la climatisation. Livraison dans 3 000 ans. Ça tombera bien.',
      'Les pyramides étaient « à louer, vue sur le Nil ». Le propriétaire insistait un peu trop.',
      'Cléopâtre a failli commander un café à emporter. Le temps a choisi le thé.',
    ],
    morts: [
      'Les pharaons ne payent pas en pièces. Toi non plus, maintenant.',
      'Le Nil était à trois pas. Trop loin.',
      'La momie n\'a rien vu. Elle était trop bandée.',
    ],
    musique: { bpm: 104, root: 40, gamme: [0, 1, 4, 5, 7, 8, 11, 12], onde: 'sawtooth', basse: [0, null, null, null, 0, null, null, null, 2, null, null, null, 1, null, null, null], lead: [0, null, 1, null, 2, null, 4, null, 2, null, 1, null, 0, null, null, null] },
    dist: 2680,
  },
  {
    id: 'rome', nom: 'ROME ANTIQUE', nomCourt: 'ROME', titre: 'Roma Ludicrous',
    sous: 'covoiturage en char, embouteillages garantis',
    pal: {
      ciel: ['#4E92CC', '#B7DCC8'], soleil: '#FFDD55',
      loin1: '#5E7284', loin2: '#8CA0AC',
      mi1: '#9E8060', mi2: '#C9AE8E', brume: '#BFD8CE',
      sol: '#D9B98A', sol2: '#C7A574', tache: '#B08F5F', contour: '#4A3A28', accent: '#C0392B',
    },
    deco: { colisee: true, cyprès: true },
    obstacles: [
      { k: 'colonne_rompue', w: 46, h: 72, p: 5, nom: 'Colonne fatiguée', blague: 'Elle a vu passer les Barbares.' },
      { k: 'amphore_rome', w: 44, h: 54, p: 5, nom: 'Amphore légionnaire', blague: 'Contient la paye. En vinaigre.' },
      { k: 'char', w: 118, h: 62, p: 3, nom: 'Char de course', blague: 'Conducteur : Marco Polentio.' },
      { k: 'lion', w: 64, h: 52, p: 3, nom: 'Lion en pause syndicale', blague: 'Il déjeune. Toi, cours.' },
      { k: 'caminus_pizza', w: 86, h: 78, p: 2, ana: true, nom: 'Caminus Pizza (food truck)', blague: 'Livraison en 40 sénateurs, midi non compris.' },
    ],
    airs: [
      { k: 'aigle', w: 72, h: 36, p: 4, alt: 'haut', nom: 'Aigle impérial (en RTT)', blague: 'Il ne fait que surveiller. Vraiment.' },
      { k: 'javelot', w: 66, h: 22, p: 3, alt: 'bas', nom: 'Javelot d\'entraînement', blague: 'Personne ne l\'avait demandé.' },
    ],
    obstaclesNuit: [
      { k: 'loup_nuit', w: 72, h: 58, p: 5, nom: 'Louve de Rome nocturne', blague: 'Romulus et Rémus ? Elle garde juste le local.' },
      { k: 'lanterne_nuit', w: 36, h: 70, p: 4, nom: 'Lanterne de vigile', blague: 'Le vigile est en pause. La lanterne assure.' },
    ],
    airsNuit: [
      { k: 'chouette', w: 58, h: 54, p: 5, alt: 'bas', nom: "Chouette d'Athéna importée", blague: 'Douane romaine : « oiseau philosophe ».' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : le food truck « Caminus Pizza » livre en 40 sénateurs, midi non compris.',
      'Les Romains ont inventé le covoiturage. En char. Il y avait déjà des embouteillages.',
      'Un pigeon en toge a gouverné l\'Empire pendant les vacances de César. Personne n\'a rien remarqué.',
    ],
    morts: [
      'Rome ne s\'est pas construite en un jour. Toi non plus, apparemment.',
      'Le lion était en pause. L\'obstacle, non.',
      'Tu viens d\'inventer le « char-crash ». César applaudit.',
    ],
    musique: { bpm: 120, root: 43, gamme: [0, 2, 4, 5, 7, 9, 11, 12], onde: 'square', basse: [0, null, null, 0, null, null, 4, null, 0, null, null, 0, null, null, 2, null], lead: [null, null, 0, null, 2, null, 4, null, 5, null, 4, null, 2, null, 0, null] },
    dist: 2960,
  },
  {
    id: 'moyenage', nom: 'MOYEN ÂGE', nomCourt: 'MOYEN ÂGE', titre: 'Moyen Âge, Très Moyen',
    sous: 'les dragons font grève des flammes',
    pal: {
      ciel: ['#8FB8DC', '#E4EFD9'], soleil: '#FFDD55',
      loin1: '#5F7A96', loin2: '#8AA6BC',
      mi1: '#4E8E5E', mi2: '#7DBB87', brume: '#D4E4D4',
      sol: '#96AC6C', sol2: '#7B9459', tache: '#66774A', contour: '#2F3A26', accent: '#7C5CBF',
    },
    deco: { chateau: true, sapin: true },
    obstacles: [
      { k: 'tonneau', w: 46, h: 54, p: 5, nom: 'Tonneau de cidre', blague: 'Confisqué par le sire local.' },
      { k: 'chevalier', w: 56, h: 84, p: 4, nom: 'Chevalier Dupont', blague: 'Armure taille unique. Ça baille.' },
      { k: 'mur_pierre', w: 82, h: 58, p: 4, nom: 'Pan de muraille', blague: 'Dernier exemplaire. Promo.' },
      { k: 'catapulte', w: 102, h: 64, p: 2, nom: 'Catapulte de foire', blague: 'Mode « lancer n\'importe quoi ».' },
      { k: 'guichet', w: 70, h: 80, p: 2, ana: true, nom: 'Guichet des doléances', blague: 'Fermé depuis 1204. Ça va rouvrir.' },
    ],
    airs: [
      { k: 'dragon', w: 92, h: 44, p: 4, alt: 'haut', nom: 'Dragon en télétravail', blague: 'Il dort. Ne réveille pas sa sieste.' },
      { k: 'hache', w: 56, h: 30, p: 3, alt: 'bas', nom: 'Hache catapultée', blague: 'Livrée sans facture.' },
    ],
    obstaclesNuit: [
      { k: 'fantome', w: 52, h: 70, p: 5, nom: 'Fantôme du château', blague: 'Il fait des rondes. Payé en « boo ».' },
      { k: 'loup_nuit', w: 76, h: 60, p: 4, c: '#2E4038', c2: '#24342C', nom: 'Loup-garou pointilleux', blague: "Pleine Lune : il râle encore plus que d'habitude." },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 66, h: 44, p: 5, alt: 'bas', nom: 'Chauve-souris des donjons', blague: 'Location de clocher, vue sur douves.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : la machine à expresso du château fonctionne à la vapeur de dragon.',
      'Le guichet des doléances est fermé depuis 1204. Il paraît qu\'il ouvre bientôt.',
      'Les chevaliers ont inventé le télétravail : armure posée à côté du lit.',
    ],
    morts: [
      'Le Moyen Âge est derrière toi. Enfin, surtout devant.',
      'Le dragon dormait. Toi non plus, maintenant.',
      'La catapulte ne visait même pas dans ta direction.',
    ],
    musique: { bpm: 100, root: 38, gamme: [0, 2, 3, 5, 7, 9, 10, 12], onde: 'triangle', basse: [0, null, null, 2, null, null, 3, null, 0, null, null, 2, null, null, 5, null], lead: [0, null, 2, 3, null, 5, null, null, 3, null, 2, null, 0, null, null, null] },
    dist: 3240,
  },
  {
    id: 'farwest', nom: 'FAR WEST', nomCourt: 'FAR WEST', titre: 'Far West, Far Too Hot',
    sous: 'la ruée vers l\'or, version livraison',
    pal: {
      ciel: ['#FFB25E', '#FFE3A0'], soleil: '#FF6B3D',
      loin1: '#B85C3A', loin2: '#D97E4A',
      mi1: '#C97B3D', mi2: '#E09A57', brume: '#F5B875',
      sol: '#D9914E', sol2: '#C47C3B', tache: '#A9663A', contour: '#4F2E1E', accent: '#2E86C1',
    },
    deco: { mesa: true, cactus_musical: true },
    obstacles: [
      { k: 'cactus_cowboy', w: 48, h: 84, p: 5, nom: 'Cactus Cowboy', blague: 'Jamais perdant au poker.' },
      { k: 'chariot', w: 112, h: 70, p: 3, nom: 'Chariot de pionniers', blague: 'Transport : 3 semaines de retard.' },
      { k: 'rocher_desert', w: 64, h: 46, p: 4, nom: 'Rocher mineur', blague: 'Mine d\'or : fermée. Mine de sel : ouverte.' },
      { k: 'botte', w: 52, h: 58, p: 3, nom: 'Botte du géant', blague: 'Pointure 92. Démarche discrète.' },
      { k: 'espresso', w: 52, h: 86, p: 2, ana: true, nom: 'Machine à expresso du Saloon', blague: 'Le shérif ne jure QUE par ça.' },
    ],
    airs: [
      { k: 'vautour', w: 78, h: 36, p: 4, alt: 'haut', nom: 'Vautour optimiste', blague: 'Il parie sur toi. Contre toi.' },
      { k: 'buisson', w: 58, h: 44, p: 3, alt: 'bas', nom: 'Buisson en lévitation', blague: 'Le désert fait des blagues.' },
    ],
    obstaclesNuit: [
      { k: 'coyote', w: 70, h: 56, p: 5, nom: 'Coyote hurleur', blague: 'Il chante faux. Mais avec tout son cœur.' },
      { k: 'bandit', w: 52, h: 88, p: 4, nom: 'Bandit masqué', blague: 'Il a oublié son cheval. Et le coffre. Tout, en fait.' },
    ],
    airsNuit: [
      { k: 'chouette', w: 58, h: 54, p: 5, alt: 'bas', c: '#6E5C46', c2: '#5A4A38', nom: 'Grand-duc du désert', blague: 'Il a vu trop de westerns pour dormir.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : la machine à expresso du Saloon sert des doubles. En 1875. Rien que ça.',
      'Le shérif a fait installer un radar à diligences.',
      'Le panneau affiche « Gold Drive » : la ruée vers l\'or, version livraison à domicile.',
    ],
    morts: [
      'Ici, on meurt comme on vit : en courant après des sodas.',
      'Le vautour pariait sur toi. Il a gagné.',
      'Le cactus cowboy ne perd jamais au poker. Toi si.',
    ],
    musique: { bpm: 128, root: 40, gamme: [0, 2, 4, 7, 9, 12, 14, 16], onde: 'square', basse: [0, 0, null, 0, null, 0, null, null, 0, 0, null, 0, null, 2, null, null], lead: [null, null, 0, null, null, 2, null, null, 4, null, null, 2, null, 0, null, null] },
    dist: 3520,
  },
  {
    id: 'usines', nom: 'RÉVOLUTION', nomCourt: 'USINES', titre: 'La Belle Vapeur',
    sous: 'l\'usine n°7 produit aussi des nuages',
    pal: {
      ciel: ['#B4A99A', '#E4D9C4'], soleil: '#E8C58C',
      loin1: '#6E655A', loin2: '#8C8172',
      mi1: '#7A7166', mi2: '#948875', brume: '#C9BFA9',
      sol: '#A08A66', sol2: '#8C7756', tache: '#74624A', contour: '#3B332A', accent: '#E67E22',
    },
    deco: { usine: true, cheminees: true },
    obstacles: [
      { k: 'caisse', w: 56, h: 56, p: 5, nom: 'Caisse « FRAGILE »', blague: 'Évidemment.' },
      { k: 'barricade', w: 96, h: 52, p: 4, nom: 'Barricade de chantier', blague: 'Sur place depuis 1874.' },
      { k: 'tuyau', w: 64, h: 78, p: 4, nom: 'Tuyau bouché', blague: 'Fuit quand il fait chaud. Soit toujours.' },
      { k: 'robot_moustache', w: 62, h: 78, p: 3, nom: 'Automaton-3000', blague: 'Poignées de main moites garanties.' },
      { k: 'telephone_vapeur', w: 46, h: 86, p: 2, ana: true, nom: 'Téléphone à vapeur', blague: 'Signal : nuages. Sonnerie : sifflet.' },
    ],
    airs: [
      { k: 'engrenage', w: 64, h: 50, p: 4, alt: 'haut', nom: 'Engrenage évadé', blague: 'Il s\'est échappé de l\'usine n°7.' },
      { k: 'colis', w: 54, h: 56, p: 3, alt: 'bas', nom: 'Colis catapulté', blague: 'La Poste testait un concept.' },
    ],
    obstaclesNuit: [
      { k: 'chat_nuit', w: 56, h: 48, p: 5, nom: 'Chat de gouttière syndiqué', blague: 'Nuit de 12 h. Chat de 14 h.' },
      { k: 'fantome', w: 52, h: 70, p: 4, c: '#8A93B8', nom: "Esprit de l'usine n°7", blague: 'Il habite la machine à vapeur. Chaleureux.' },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 62, h: 42, p: 5, alt: 'bas', c: '#3A3F55', nom: 'Chauve-souris de la cheminée', blague: 'Logement de fonction, chauffage inclus.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : ce téléphone à vapeur capte très mal. Mais il CAPTE.',
      'L\'usine n°7 fabrique des nuages sur commande. Livraison selon le vent.',
      'Les automates ont créé un syndicat. Ils réclament de l\'huile bio.',
    ],
    morts: [
      'La vapeur, c\'est chic. Les collisions, moins.',
      'L\'usine n°7 produit aussi des bosses. Sur ta tête.',
      'Le robot te propose une poignée de main. Trop tard.',
    ],
    musique: { bpm: 108, root: 36, gamme: [0, 2, 3, 5, 7, 8, 10, 12], onde: 'sawtooth', basse: [0, null, null, null, 0, null, null, null, 0, null, null, null, 0, null, 2, null], lead: [null, 0, null, 2, null, 0, null, 3, null, 0, null, 2, null, 4, null, null] },
    dist: 3800,
  },
  {
    id: 'neon', nom: 'ANNÉES NÉON', nomCourt: 'NÉON', titre: 'Le Grand Synthé',
    sous: 'cassette mixte : 12 fois la même chanson',
    pal: {
      ciel: ['#2A1A54', '#7A2A8E'], soleil: '#FF3FA4',
      loin1: '#1A0E3E', loin2: '#43146B',
      mi1: '#521A7A', mi2: '#6B2A9E', brume: '#3A1E6E',
      sol: '#1E1240', sol2: '#2A1A55', tache: '#4A2A8A', contour: '#120A2E', accent: '#00E9FF',
    },
    deco: { grille: true, palmiers_neon: true, etoiles: true },
    obstacles: [
      { k: 'borne_arcade', w: 54, h: 92, p: 5, nom: 'Borne d\'arcade', blague: 'Jeu préféré : « Dino Runner ». Pris.' },
      { k: 'cassette', w: 76, h: 48, p: 4, nom: 'Cassette mixte été 1987', blague: '12 fois la même. Succès garanti.' },
      { k: 'synthe', w: 86, h: 60, p: 4, nom: 'Synthé magique', blague: 'Fonctionne à 3 piles. Il en manque une.' },
      { k: 'boombox', w: 74, h: 54, p: 4, nom: 'Boom-box du quartier', blague: 'Volume : « délicat ».' },
      { k: 'vr87', w: 56, h: 84, p: 2, ana: true, nom: 'Casque VR 1987', blague: 'Sorti trop tôt. Ça pince.' },
    ],
    airs: [
      { k: 'drone_radio', w: 72, h: 40, p: 4, alt: 'haut', nom: 'Drone DJ nocturne', blague: 'Il balance la mixtape. En boucle.' },
      { k: 'frisbee', w: 60, h: 22, p: 3, alt: 'bas', nom: 'Frisbee néon', blague: 'Personne ne le rattrape jamais.' },
    ],
    obstaclesNuit: [
      { k: 'lampe_lava', w: 44, h: 92, p: 5, c: '#FF5E9E', nom: 'Lampe à lava nocturne', blague: 'Elle marmonne du synthé en bulles.' },
      { k: 'fantome', w: 52, h: 70, p: 4, c: '#B14DE0', nom: 'Spectre synthé', blague: 'Il hante les platines. En playback.' },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 66, h: 44, p: 5, alt: 'bas', c: '#7C4DE0', nom: 'Chauve-souris gothique', blague: 'Elle adore les clips de 1986.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : ce casque de réalité virtuelle est sorti en 1987. Il pince un peu les tempes.',
      'La cassette mixte contenait déjà 12 fois la même chanson. C\'était un succès.',
      'Le synthé magique fonctionne à trois piles. Il en manque toujours une.',
    ],
    morts: [
      'Les années néon ont un défaut : ça glisse.',
      'Le drone DJ dédie ce crash à ta mémoire.',
      'Ta cassette s\'arrête net. Comme toi.',
    ],
    musique: { bpm: 116, root: 33, gamme: [0, 3, 5, 7, 10, 12, 15, 17], onde: 'sawtooth', basse: [0, null, 0, null, 0, null, 0, null, 2, null, 2, null, 3, null, 3, null], lead: [0, null, 3, null, 5, null, 3, null, 0, null, 3, null, 7, null, 5, null] },
    dist: 4080,
  },
  {
    id: 'ville', nom: 'ÉPOQUE ACTUELLE', nomCourt: 'AUJOURD\'HUI', titre: 'Métropole Ordinaire',
    sous: 'travaux depuis 2003, ça touche à sa fin',
    pal: {
      ciel: ['#6FB7E8', '#C9E8F5'], soleil: '#FFDD55',
      loin1: '#5E7A9E', loin2: '#8FA8C4',
      mi1: '#9E8F7A', mi2: '#B8AC9A', brume: '#C4DEEA',
      sol: '#9E958A', sol2: '#8A8178', tache: '#746C62', contour: '#3A3A42', accent: '#E74C3C',
    },
    deco: { immeubles: true, feux: true },
    obstacles: [
      { k: 'voiture', w: 108, h: 58, p: 4, nom: 'Voiture mal garée', blague: 'Sur le dino. Évidemment.' },
      { k: 'lampadaire', w: 34, h: 96, p: 4, nom: 'Lampadaire bavard', blague: 'Il clignote en morse : « cours ».' },
      { k: 'food_truck', w: 100, h: 72, p: 3, nom: 'Food truck « Wraps du Futur »', blague: 'Fermé. Réouvre hier.' },
      { k: 'poubelle', w: 46, h: 56, p: 5, nom: 'Poubelle tri-sélective', blague: 'Le tri, c\'est la vie. La tienne aussi.' },
      { k: 'station_velo', w: 82, h: 56, p: 3, ana: true, nom: 'Station de vélos', blague: 'Plus aucune roue. Ni cadre. Rien.' },
    ],
    airs: [
      { k: 'pigeon', w: 56, h: 40, p: 5, alt: 'haut', nom: 'Pigeon en costume', blague: 'Heure de pointe. Réunion à la 12e.' },
      { k: 'drone_colis', w: 64, h: 50, p: 3, alt: 'bas', nom: 'Drone livreur', blague: 'Votre colis : en retard. Comme toujours.' },
    ],
    obstaclesNuit: [
      { k: 'rat_nuit', w: 54, h: 40, p: 5, nom: 'Rat urbain branché', blague: 'La nuit, il roule sans casque. Sans vélo non plus.' },
      { k: 'chat_nuit', w: 56, h: 48, p: 4, nom: 'Chat de gouttière Wi-Fi', blague: 'Il streame ses chasses de nuit. 3 abonnés.' },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 62, h: 42, p: 5, alt: 'bas', c: '#3A3F52', nom: 'Chauve-souris urbaine', blague: 'Elle squatte les balcons. Loyer : insectes.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : ce pigeon en costume attend son rendez-vous depuis trois heures.',
      'La station de vélos n\'a plus de vélos. Ni de roues. Ni de cadres.',
      'Le chantier « Travaux depuis 2003 » touche à sa fin. Sans blague.',
    ],
    morts: [
      'La ville pardonne tout, sauf les pigeons pressés.',
      'Tu as trouvé le seul chantier actif de la ville.',
      'Le pigeon en costume t\'a doublé. Sèchement.',
    ],
    musique: { bpm: 126, root: 43, gamme: [0, 2, 4, 5, 7, 9, 11, 12], onde: 'square', basse: [0, null, null, 4, null, null, 0, null, 0, null, null, 4, null, null, 2, null], lead: [4, null, 2, null, 0, null, 2, null, 4, null, 5, null, 2, null, 0, null] },
    dist: 4360,
  },
  {
    id: 'cyberpunk', nom: 'FUTUR PROCHE', nomCourt: 'FUTUR', titre: 'Néo-City 2199',
    sous: 'les drones notent ta course. Sur 20.',
    pal: {
      ciel: ['#0E1E3A', '#1E4A6E'], soleil: '#00D9FF',
      loin1: '#0A1428', loin2: '#123252',
      mi1: '#16345A', mi2: '#1E4A78', brume: '#0E2A4A',
      sol: '#12263E', sol2: '#1A3452', tache: '#2A5A8A', contour: '#081226', accent: '#FF00AA',
    },
    deco: { tours_holo: true, hologrammes: true },
    obstacles: [
      { k: 'robot_patrouille', w: 56, h: 80, p: 5, nom: 'Robot de patrouille', blague: 'Mode « grognon » activé.' },
      { k: 'barriere_holo', w: 82, h: 54, p: 4, nom: 'Barrière holographique', blague: 'Solide. Quand même.' },
      { k: 'capsule', w: 64, h: 66, p: 4, nom: 'Capsule de transport', blague: 'Carte passée : expirée en 2098.' },
      { k: 'distributeur2061', w: 54, h: 94, p: 3, nom: 'Distributeur de sodas', blague: 'Il n\'accepte plus les bitcoins. Dommage.' },
      { k: 'caesar_holo', w: 66, h: 78, p: 2, ana: true, nom: 'Pub holographique du Colisée', blague: '« Venez au Colisée ! » — Départ 2199.' },
    ],
    airs: [
      { k: 'drone_surveillance', w: 66, h: 36, p: 4, alt: 'haut', nom: 'Drone de surveillance', blague: 'Il te note. Sur 20.' },
      { k: 'voiture_volante', w: 74, h: 40, p: 3, alt: 'bas', nom: 'Décapotable volante', blague: 'Permis spatial requis. Pas le tien.' },
    ],
    obstaclesNuit: [
      { k: 'hologramme_nuit', w: 56, h: 80, p: 5, c: '#40E0FF', nom: 'Panneau holographique nuit', blague: '« INTERDIT DE FINIR LA NUIT ICI. »' },
      { k: 'fantome', w: 52, h: 70, p: 4, c: '#60C8FF', nom: 'Bug logiciel matérialisé', blague: 'Redémarrage prévu : jamais.' },
    ],
    airsNuit: [
      { k: 'drone_nuit', w: 60, h: 46, p: 5, alt: 'bas', c: '#FF5E5E', nom: 'Drone KP-9 de nuit', blague: 'Il scanne tout. Même tes rêves.' },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : la pub holographique vend des vacances au Colisée antique. Départ 2199.',
      'Les drones de livraison sont payés en pixels. Ils réclament des octets.',
      'Le robot de patrouille note ton style de course. Sur 20.',
    ],
    morts: [
      '2199 : les drones filment tout. Surtout ça.',
      'Ta course a été notée 8/20 par le robot.',
      'Le Colisée holographique est plus solide que prévu.',
    ],
    musique: { bpm: 118, root: 34, gamme: [0, 1, 3, 5, 7, 8, 10, 12], onde: 'sawtooth', basse: [0, null, null, 0, null, null, 0, null, 1, null, null, 1, null, null, 0, null], lead: [0, null, 1, null, 3, null, 0, null, 5, null, 3, null, 1, null, 0, null] },
    dist: 4640,
  },
  {
    id: 'magique', nom: 'ROYAUME MAGIQUE', nomCourt: 'ROYAUME', titre: 'L\'Arc-en-Ciel des Licornes',
    sous: 'le péage n\'était pas optionnel',
    pal: {
      ciel: ['#FFB7E0', '#D9B8FF'], soleil: '#FFDD77',
      loin1: '#B57AED', loin2: '#D19BF5',
      mi1: '#7AC9A8', mi2: '#9EDBB8', brume: '#EBD0FF',
      sol: '#C9A7E8', sol2: '#B892DC', tache: '#A57ACF', contour: '#5B3A82', accent: '#FFD23F',
    },
    deco: { chateau_bonbon: true, nuages_rose: true, arc_en_ciel: true },
    obstacles: [
      { k: 'champignon', w: 64, h: 72, p: 5, nom: 'Champignon géant', blague: 'Non comestible. Très vexé.' },
      { k: 'berlingot', w: 34, h: 88, p: 4, nom: 'Berlingot géant', blague: 'Carie garantie par le royaume.' },
      { k: 'gateau', w: 82, h: 74, p: 4, nom: 'Gâteau à 12 étages', blague: 'Anniversaire de qui ? Mystère.' },
      { k: 'nuage_mouton', w: 60, h: 52, p: 4, nom: 'Nuage-mouton', blague: 'Ne pas tondre. Il est rancunier.' },
      { k: 'peage', w: 78, h: 64, p: 2, ana: true, nom: 'Péage de l\'arc-en-ciel', blague: 'Carte bancaire acceptée. Depuis toujours.' },
    ],
    airs: [
      { k: 'licorne_concurrente', w: 74, h: 48, p: 4, alt: 'haut', nom: 'Licorne concurrente', blague: 'Elle aussi un peu perdue, avoue-le.' },
      { k: 'papillon', w: 56, h: 40, p: 4, alt: 'bas', nom: 'Papillon géant', blague: 'Éclosion prévue : hier.' },
    ],
    obstaclesNuit: [
      { k: 'champi_lum', w: 48, h: 60, p: 5, c: '#FF9ED8', lum: '#FFD9EE', nom: 'Champignon à pois luisants', blague: 'Goûter fortement déconseillé par le royaume.' },
      { k: 'esprit_lum', w: 48, h: 56, p: 4, c: '#9BE8FF', nom: 'Esprit farceur lumineux', blague: 'Il éclaire. Il chatouille. Deux métiers.' },
    ],
    airsNuit: [
      { k: 'chauvesouris', w: 66, h: 44, p: 5, alt: 'bas', c: '#6E5AC8', nom: 'Chauve-souris enchanteuse', blague: "Ses ailes laissent des paillettes. C'est chou, c'est glissant." },
    ],
    anachros: [
      'ANACHRONISME DÉTECTÉ : le péage de l\'arc-en-ciel accepte la carte bancaire. Depuis toujours, en fait.',
      'La licorne concurrente a une licence de vol. Le dino, non. C\'est LE paradoxe.',
      'Le gâteau à 12 étages attend son anniversaire depuis un certain temps.',
    ],
    morts: [
      'Le royaume est doux. Le champignon, un peu moins.',
      'La licorne concurrente te salue, l\'air navré.',
      'Le péage de l\'arc-en-ciel n\'était pas optionnel.',
    ],
    musique: { bpm: 110, root: 41, gamme: [0, 2, 4, 7, 9, 12, 14, 16], onde: 'sine', basse: [0, null, null, null, 2, null, null, null, 4, null, null, null, 2, null, null, null], lead: [0, null, 2, null, 4, null, 2, null, 5, null, 4, null, 2, null, 0, null] },
    dist: 4920,
  },
  {
    /* v1.7 — JEU ORIGINAL : le grand classique « offline » de 2014.
       Ère à part (index 10) :hors grille des tableaux, vitesse à
       accélération progressive, nuit alternée toutes les 700 points,
       rendu monochrome pixelisé (passe dédiée dans main.js). */
    id: 'original', nom: 'JEU ORIGINAL', nomCourt: 'ORIGINAL', titre: 'Le Désert de 2014', sous: 'comme dans le navigateur, sans connexion',
    pal: {
      ciel: ['#F7F7F7', '#F7F7F7'], soleil: '#FFFFFF',
      loin1: '#E3E3E3', loin2: '#D6D6D6',
      mi1: '#C9C9C9', mi2: '#BFBFBF', brume: '#F0F0F0',
      sol: '#F7F7F7', sol2: '#EDEDED', tache: '#E0E0E0', contour: '#535353', accent: '#535353',
    },
    palNuit: {
      ciel: ['#161616', '#161616'], soleil: '#2A2A2A',
      loin1: '#2A2A2A', loin2: '#333333',
      mi1: '#3D3D3D', mi2: '#474747', brume: '#222222',
      sol: '#161616', sol2: '#1D1D1D', tache: '#282828', contour: '#E8E8E8', accent: '#E8E8E8',
    },
    deco: {},
    obstacles: [
      { k: 'cactus1', w: 26, h: 44, p: 5, nom: 'Petit cactus', blague: 'Le classique absolu.' },
      { k: 'cactus1', w: 38, h: 62, p: 4, nom: 'Cactus', blague: 'Le pique-nique se termine mal.' },
      { k: 'cactus2', w: 46, h: 92, p: 3, nom: 'Grand cactus', blague: 'Sa réputation précède sa hauteur.' },
      { k: 'rocher', w: 52, h: 34, p: 2, nom: 'Rocher', blague: 'Là depuis la version zéro.' },
    ],
    airs: [
      { k: 'ptero', w: 88, h: 40, p: 3, alt: 'bas', nom: 'Ptérodactyle', blague: 'Basse altitude : saute !' },
      { k: 'ptero', w: 88, h: 40, p: 3, alt: 'haut', nom: 'Ptérodactyle', blague: 'Vole haut : passe dessous.' },
    ],
    obstaclesNuit: [],
    airsNuit: [],
    anachros: [],
    morts: [
      'GAME OVER. Le désert ne connaissait pas la pitié.',
      'Pas de Wi-Fi, pas de pitié.',
      'Ce cactus gagnait déjà en 2014.',
    ],
    musique: null,
    dist: Infinity,
  },
];

function ER(i) { return ERAS[U.clamp(i, 0, ERAS.length - 1)]; }

/* ---------- Succès ---------- */
const ACH = [
  { id: 'premier_saut', nom: 'Un petit saut pour un dino', sous: 'Un grand saut pour le temps' },
  { id: 'mille_points', nom: '1 000 points', sous: 'Ça commence à compter' },
  { id: 'pieces100', nom: 'Collectionneur présumé', sous: '100 pièces au total' },
  { id: 'ailes', nom: 'Un dino qui vole', sous: 'Pégasaure certifié' },
  { id: 'feu', nom: 'Pyromane préhistorique', sous: 'Le feu, mais correctement' },
  { id: 'cornes', nom: 'Taureau de course', sous: 'Briser, c\'est facile' },
  { id: 'licorne', nom: 'C\'est pas un dino, ça ?', sous: 'Transformation complète' },
  { id: 'sablier', nom: 'Le temps du sommeil', sous: 'Sieste approuvée' },
  { id: 'ere5', nom: 'Touriste temporel', sous: 'Finir le tableau 5' },
  { id: 'fin', nom: 'Paradoxe résolu', sous: 'Aventure terminée ! Mode INFINI débloqué' },
  { id: 'turbo', nom: 'Turbo Pompon', sous: 'Finir un tableau à vitesse 1,5×' },
  { id: 'furie', nom: 'Cœur de Mammouth', sous: 'Finir un tableau en difficulté FURIE' },
  { id: 'chauve_souris', nom: "Chauve-souris d'or", sous: 'Traverser une nuit complète en un seul run' },
  { id: 'pilote_3d', nom: 'Pilote du paradoxe', sous: 'Atteindre 800 m en course 3D' },
  { id: 'infini3000', nom: 'Sans-fond temporel', sous: '3 000 m en mode infini' },
  /* v1.9 — DÉLIRE GRAPHIQUE : le tour complet des 6 styles en un seul run */
  { id: 'kaleidoscope', nom: 'Kaléidoscope', sous: '6 palettes ramassées dans une même course' },
  /* v1.10 — fin de la course infinie : un tour complet des époques + cinématique */
  { id: 'marathonien', nom: 'Marathonien du temps', sous: 'Terminer une course infinie complète (un tour des époques)' },
  /* v1.11 — mots cachés & boss de fin d'époque */
  { id: 'lexique', nom: 'Lecteur du lointain', sous: 'Trouver les 6 mots cachés peints dans les décors' },
  { id: 'boss', nom: 'Gardien d\'époque', sous: 'Croiser un boss de fin d\'époque (et lui survivre)' },
];
