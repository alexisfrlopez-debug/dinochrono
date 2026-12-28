/* DINOCHRONO — i18n : FRANÇAIS (défaut) / ENGLISH (v1.7)
   --------------------------------------------------------------------------
   Deux mécanismes complémentaires :
   1. T("texte français") — traduction des chaînes EN LIGNE (interfaces,
      étiquettes peintes sur les obstacles…). La clé est le texte français ;
      l'anglais arrive via le dictionnaire EN (retombe sur le français).
   2. I18N.set('en' | 'fr') — MUTATION EN PLACE des données (ERAS, DINO_SKINS,
      ITEMS, ACH, DIFFICULTES, CYCLES, STYLES, RESOLUTIONS) : les textes
      français d'origine sont mémorisés au premier appel puis échangés contre
      les tables *_EN ci-dessous. Un seul jeu d'accesseurs, zéro refonte.
   Réglage : OPTIONS → LANGUE (Save.data.opts.langue), debug ?lang=en. */
'use strict';

const I18N = {
  langue: 'fr',
  _fr: null,          // instantané des textes français (structuré)
  _cur: null,         // table appliquée (null = français natif)

  t(str) { return this.langue === 'en' ? (this.EN[str] || str) : str; },

  set(lang, sansRendu) {
    this.langue = (lang === 'en') ? 'en' : 'fr';
    try { document.documentElement.lang = this.langue; } catch (e) { }
    if (typeof ERAS === 'undefined') return;      // scripts pas encore chargés
    if (!this._fr) this._instantane();
    const en = this.langue === 'en';
    this._appliquer(en ? this._en_data : this._fr);
    this._cur = en ? this._en_data : this._fr;
    if (!sansRendu && typeof Jeu !== 'undefined' && Jeu.era) {
      /* les panneaux/décors pré-rendus contiennent des écritures traduites
         (enseignes, affiches) : on reconstruit les couches après bascule */
      Jeu.construireCouches();
      Jeu.calculerPalette(true);
    }
  },

  /* instantané des textes français natifs (première bascule uniquement) */
  _instantane() {
    const copieEra = (e) => ({
      nom: e.nom, nomCourt: e.nomCourt, titre: e.titre, sous: e.sous,
      obstacles: (e.obstacles || []).map(o => ({ nom: o.nom, blague: o.blague })),
      airs: (e.airs || []).map(o => ({ nom: o.nom, blague: o.blague })),
      obstaclesNuit: (e.obstaclesNuit || []).map(o => ({ nom: o.nom, blague: o.blague })),
      airsNuit: (e.airsNuit || []).map(o => ({ nom: o.nom, blague: o.blague })),
      anachros: (e.anachros || []).slice(), morts: (e.morts || []).slice(),
    });
    this._fr = {
      eras: ERAS.map(copieEra),
      dinos: DINO_SKINS.map(d => ({ nom: d.nom, sous: d.sous })),
      items: {}, ach: ACH.map(a => ({ nom: a.nom, sous: a.sous })),
      difficultes: DIFFICULTES.map(d => ({ nom: d.nom, court: d.court, sous: d.sous })),
      cycles: CYCLES.map(c => ({ nom: c.nom, court: c.court, sous: c.sous })),
      styles: STYLES.map(c => ({ nom: c.nom, court: c.court, sous: c.sous })),
      resolutions: RESOLUTIONS.map(r => ({ nom: r.nom, court: r.court, sous: r.sous })),
    };
    for (const k in ITEMS) this._fr.items[k] = { nom: ITEMS[k].nom };
  },

  /* applique une table (fr ou en) sur les données vivantes */
  _appliquer(tab) {
    ERAS.forEach((era, i) => {
      const s = tab.eras[i];
      if (!s) return;
      era.nom = s.nom; era.nomCourt = s.nomCourt; era.titre = s.titre; era.sous = s.sous;
      era.anachros = s.anachros.slice(); era.morts = s.morts.slice();
      [['obstacles'], ['airs'], ['obstaclesNuit'], ['airsNuit']].forEach(([k]) => {
        const liste = era[k] || [];
        liste.forEach((def, j) => {
          if (s[k] && s[k][j]) { def.nom = s[k][j].nom; def.blague = s[k][j].blague; }
        });
      });
    });
    DINO_SKINS.forEach((d, i) => { const s = tab.dinos[i]; if (s) { d.nom = s.nom; d.sous = s.sous; } });
    for (const k in ITEMS) { const s = tab.items[k]; if (s) ITEMS[k].nom = s.nom; }
    ACH.forEach((a, i) => { const s = tab.ach[i]; if (s) { a.nom = s.nom; a.sous = s.sous; } });
    DIFFICULTES.forEach((d, i) => { const s = tab.difficultes[i]; if (s) { d.nom = s.nom; d.court = s.court; d.sous = s.sous; } });
    CYCLES.forEach((c, i) => { const s = tab.cycles[i]; if (s) { c.nom = s.nom; c.court = s.court; c.sous = s.sous; } });
    STYLES.forEach((c, i) => { const s = tab.styles[i]; if (s) { c.nom = s.nom; c.court = s.court; c.sous = s.sous; } });
    RESOLUTIONS.forEach((r, i) => { const s = tab.resolutions[i]; if (s) { r.nom = s.nom; r.court = s.court; r.sous = s.sous; } });
  },
};

/* Traduction en ligne : T(texte FR) → texte EN quand la langue l'exige. */
function T(str) { return I18N.t(str); }

/* ===================== PHRASES (clé = français) ===================== */
I18N.EN = {
  /* — Titre / menus — */
  'APPUIE SUR  ESPACE': 'PRESS  SPACE',
  'pour entrer dans la brèche temporelle': 'to enter the time breach',
  'ESPACE : choisir un item   —   ESPACE MAINTENU : valider': 'SPACE: pick an item   —   HOLD SPACE: confirm',
  'ESPACE : sauter (+ flèches en course 3D)': 'SPACE: jump (arrows in 3D race)',
  'JOUER': 'PLAY',
  'COURSE 3D': '3D RACE',
  'JEU ORIGINAL': 'ORIGINAL GAME',
  'JEU ORIGINAL (menu) : le classique de 2014, monochrome et sans pitié': 'ORIGINAL GAME (menu): the 2014 classic, monochrome and merciless',
  'DÉLIRE GRAPHIQUE': 'STYLE ROULETTE',
  'Course infinie version cartoon — ramasse les PALETTES qui changent le style': 'Endless run in cartoon — grab the PALETTES that switch the art style',
  'DÉLIRE GRAPHIQUE : ramasse les palettes !': 'STYLE ROULETTE: grab the palettes!',
  'STYLE : ': 'STYLE: ',
  ' !': '!',
  'AILES/LICORNE en 3D : ESPACE fait battre des ailes !': 'WINGS/UNICORN in 3D: SPACE flaps the wings!',
  'DÉLIRE GRAPHIQUE (menu) : course infinie cartoon — les palettes changent le style': 'STYLE ROULETTE (menu): cartoon endless run — palettes switch the style',
  'DÉLIRE GRAPHIQUE (OPTIONS → GRAPHISMES) : les palettes changent le style — partout, même en 3D': 'STYLE ROULETTE (OPTIONS → GRAPHICS): palettes switch the style — everywhere, even in 3D',
  'COURSE INFINIE : un tour complet des époques ouvre le PORTAIL DE FIN et sa cinématique': 'ENDLESS RUN: one full lap of the eras opens the FINAL PORTAL and its end cinematic',
  'Palette : change le style graphique (mode DÉLIRE GRAPHIQUE)': 'Palette: switches the art style (STYLE ROULETTE mode)',
  'DÉLIRE — TABLEAU ': 'ROULETTE — LEVEL ',
  'La même course, vue de face — flèches + saut': 'The same run, head-on — arrows + jump',
  'Vitesse, difficulté, 7 styles graphiques, résolution…': 'Speed, difficulty, 7 art styles, resolution…',
  '7 styles : cartoon, pixel, réalisme, photo, enfant, photo animé, délire graphique': '7 styles: cartoon, pixel, realistic, photo, kid, photo animé, style roulette',

  /* — v1.10 : codes secrets — */
  'CODES SECRETS': 'SECRET CODES',
  'CODES SECRETS : ici, on ne juge pas.': 'SECRET CODES: no judgment here.',
  '(on ne juge pas. enfin, si, un peu.)': '(no judgment. well, maybe a little.)',
  'Code activé : records et succès en pause !': 'Code on: records and achievements on hold!',
  'TRICHE': 'CHEATING',
  'Tant qu\'un code est actif : records et succès suspendus — la pastille TRICHE veille': 'While a code is on: records and achievements suspended — the CHEATING badge watches',
  'ON': 'ON', 'OFF': 'OFF',
  'LANCER !': 'RUN IT!',
  'DIEU LOCAL': 'LOCAL GOD',
  'Aucune collision ne tue (les pouvoirs licorne/cornes gardent leurs effets)': 'No collision kills (unicorn/horns powers keep their effects)',
  'GRAVITÉ LUNAIRE': 'MOON GRAVITY',
  'Le grand saut du petit dino des étoiles': 'The giant leap of the little star dino',
  'SUPER SAUT': 'SUPER JUMP',
  'Impulsion ×1,5 — vérifie le plafond avec ta tête': '×1.5 boost — mind the ceiling with your head',
  'RALENTI': 'SLOW-MO',
  'Le monde à ×0,6 — pour admirer les anachronismes': 'The world at ×0.6 — to admire the anachronisms',
  'PLUIE DE PIÈCES': 'COIN RAIN',
  'Une pièce tombe toutes les ~1 s (non comptabilisée)': 'A coin drops every ~1 s (not banked)',
  'POUVOIRS INFINIS': 'ENDLESS POWERS',
  'Ailes, feu, cornes… ne s\'épuisent plus': 'Wings, fire, horns… never run out',
  'SÉANCE DE FIN': 'FINALE SCREENING',
  'Déclenche la cinématique de fin tout de suite (course infinie)': 'Triggers the end cinematic right now (endless run)',

  /* — v1.10 : cinématique de fin — */
  'LE PORTAIL DE FIN !': 'THE FINAL PORTAL!',
  'COURSE INFINIE TERMINÉE !': 'ENDLESS RUN COMPLETE!',
  'Un tour complet des époques — ': 'One full lap of the eras — ',
  'Le temps tient à te féliciter. Fais-le mariner.': 'Time insists on congratulating you. Let it simmer.',
  'LA PARADE DU TEMPS — ': 'THE PARADE OF TIME — ',
  'ESPACE court : passer': 'SPACE (tap): skip',
  "MERCI D'AVOIR COURU !": 'THANKS FOR RUNNING!',
  'Palettes : ': 'Palettes: ',
  'Le délire graphique te salue — les styles se sont donné la peine.': 'The style roulette salutes you — the styles made an effort.',
  'Le continuum temporel te salue, champion des époques.': 'The time continuum salutes you, champion of eras.',
  'ESPACE court : rejouer la parade — ESPACE maintenu : menu': 'SPACE (tap): replay the parade — HOLD SPACE: menu',

  /* — v1.10 : textes peints dans les gags d'arrière-plan — */
  'PAUSE': 'BREAK',
  'SIT. ASSIS.': 'SIT. STAY.',
  'PARC SAUVAGE': 'WILD PARK',
  'PIZZA': 'PIZZA',
  'meuh !': 'moo!',
  'MEUH !': 'MOO!',
  'REVIENS !': 'COME BACK!',
  'TABLEAUX': 'LEVELS',
  'OBSTACLES': 'OBSTACLES',
  'Le bestiaire illustré des 10 époques': 'The illustrated bestiary of the 10 eras',
  'LE BESTIAIRE DU TEMPS': 'THE TIME BESTIARY',
  'NUIT': 'NIGHT', 'AIR': 'AIR',
  "ESPACE : époque suivante   —   ←/→ : changer d'époque": 'SPACE: next era   —   ←/→: switch era',
  'MON DINO': 'MY DINO',
  'OPTIONS': 'OPTIONS',
  'SUCCÈS': 'ACHIEVEMENTS',
  'AIDE': 'HELP',
  'QUITTER': 'QUIT',
  'Course infinie — paradoxe résolu !': 'Endless run — paradox solved!',
  'Nouveau : la même course, vue de face — flèches + saut': 'New: the same run, head-on — arrows + jump',
  'Le grand classique de 2014, sans connexion ni couleurs': 'The 2014 classic: no internet, no colors',
  'Choisir une époque': 'Pick an era',
  'Adopter un compagnon (': 'Adopt a companion (',
  ' disponibles)': ' available)',
  'Vitesse, difficulté, graphismes, résolution…': 'Speed, difficulty, graphics, resolution…',
  ' débloqués': ' unlocked',
  'Comment jouer (et pourquoi)': 'How to play (and why)',
  'Sauvegarder et fermer le jeu': 'Save and close the game',
  'Tableau ': 'Level ',
  ' est de la partie !': ' joins the party!',

  /* — Tableaux — */
  'LES 10 TABLEAUX DU TEMPS': 'THE 10 LEVELS OF TIME',
  'Record : ': 'Best: ',
  'Non visité': 'Not visited',
  'MODE': 'MODE',
  'INFINI': 'ENDLESS',
  "Fini l'aventure !": 'Finish the adventure first!',
  'Termine d\'abord l\'aventure, explorateur du temps !': 'Finish the adventure first, time explorer!',
  'Ce tableau est encore dans la brume temporelle…': 'This level is still wrapped in temporal fog…',

  /* — Dinosaures — */
  'ADOPTE TON DINO': 'ADOPT YOUR DINO',
  'RETOUR': 'BACK',

  /* — Options — */
  'VITESSE DE DÉFILEMENT': 'SCROLLING SPEED',
  'La vitesse du monde sous les pattes': 'How fast the world rushes under your feet',
  'DIFFICULTÉ': 'DIFFICULTY',
  'Espacement des obstacles (maintiens pour régler)': 'Obstacle spacing (hold to adjust)',
  'CYCLE JOUR/NUIT': 'DAY/NIGHT CYCLE',
  'La nuit tombe en douceur — et change les obstacles': 'Night falls gently — and swaps the obstacles',
  'GRAPHISMES': 'GRAPHICS',
  '6 styles : cartoon, pixel, réalisme, photo, enfant, photo animé': '6 styles: cartoon, pixel, realistic, photo, kid, photo animé',
  'RÉSOLUTION': 'RESOLUTION',
  'Auto / 1080p / 720p / 540p — à baisser si ça rame': 'Auto / 1080p / 720p / 540p — lower it if it lags',
  'VOLUME': 'VOLUME',
  'Musique et effets (maintiens pour régler)': 'Music and SFX (hold to adjust)',
  'LANGUE': 'LANGUAGE',
  'Le jeu parle français ou anglais': 'The game speaks French or English',
  'ACCÉLÉRATION PROGRESSIVE': 'PROGRESSIVE SPEED-UP',
  "Comme le jeu original : ça s'emballe en courant": 'Like the original game: it snowballs as you run',
  'accél. ×': 'accel ×',
  'PLEIN ÉCRAN': 'FULL SCREEN',
  'Immersion maximale': 'Maximum immersion',
  'AMNÉSIE TEMPORELLE': 'TEMPORAL AMNESIA',
  'Effacer records, pièces et succès': 'Erase records, coins and achievements',
  'Mémoire effacée. Qui étions-nous, déjà ? Ah oui : personne.': 'Memory wiped. Who were we again? Oh, right: nobody.',
  'Oui': 'Yes', 'Non': 'No',
  ' balade': ' stroll', ' turbo !': ' turbo!',

  /* — Succès — */
  '???': '???',
  'Succès mystérieux': 'Mysterious achievement',

  /* — Aide — */
  'COMMENT JOUER': 'HOW TO PLAY',
  'ESPACE : sauter — COURT = petit bond, LONG = grand saut': 'SPACE: jump — TAP = hop, LONG = big jump',
  'Un seul contrôle. Les obstacles volants du haut : ne saute pas !': 'One single control. High-flying obstacles: do not jump!',
  'P : pause — Échap : menu (bonus, pas obligatoire)': 'P: pause — Esc: menu (bonus, optional)',
  'COURSE 3D : flèches ←/→ = esquiver, V = caméra 1re/3e pers.': '3D RACE: arrows ←/→ = dodge, V = 1st/3rd-person camera',
  'MON DINO : 6 compagnons à adopter (menu principal)': 'MY DINO: 6 companions to adopt (main menu)',
  'OPTIONS : la DIFFICULTÉ espace plus ou moins les obstacles': 'OPTIONS: DIFFICULTY tightens or loosens the obstacles',
  'RÉSOLUTION (OPTIONS) : baisse-la si ta machine peine — gain de fluidité': 'RESOLUTION (OPTIONS): lower it if your machine struggles — smoother',
  'QUITTER : depuis le menu principal (plus besoin d\'Alt+F4)': 'QUIT: from the main menu (no more Alt+F4)',
  'LES ITEMS BONUS': 'BONUS ITEMS',
  'Pièce : +50 points': 'Coin: +50 points',
  'Ailes : vole avec ESPACE (8 s)': 'Wings: fly with SPACE (8 s)',
  'Feu : crache des boules de feu (8 s)': 'Fire: spits fireballs (8 s)',
  'Cornes : fonce et brise les obstacles (8 s)': 'Horns: charge and smash obstacles (8 s)',
  'Licorne : vol + invincible + pièces aimantées (10 s)': 'Unicorn: fly + invincible + coin magnet (10 s)',
  'Sablier : le temps fait une sieste (6 s)': 'Hourglass: time takes a nap (6 s)',
  'Avance d\'époque en époque jusqu\'au Royaume des Licornes,': 'Travel era after era up to the Unicorn Kingdom,',
  'puis défie la Course Infinie. Anachronismes garantis.': 'then brave the Endless Run. Anachronisms guaranteed.',
  'Polices : Luckiest Guy & Baloo 2 (OFL, Google Fonts)': 'Fonts: Luckiest Guy & Baloo 2 (OFL, Google Fonts)',

  /* — Intro / HUD / pause — */
  'COURSE INFINIE 3D': '3D ENDLESS RUN',
  'COURSE INFINIE': 'ENDLESS RUN',
  'Les époques défilent vers toi. Bonne chance.': 'The eras race toward you. Good luck.',
  'Les époques s\'enchaînent. Bonne chance.': 'The eras keep coming. Good luck.',
  'COURSE 3D — TABLEAU ': '3D RACE — LEVEL ',
  ' / 10': ' / 10',
  'Objectif : ': 'Goal: ',
  ' m': ' m',
  'ESPACE pour commencer plus vite': 'Press SPACE to start sooner',
  'ESPACE : sauter — ←/→ : esquiver — V : caméra': 'SPACE: jump — ←/→: dodge — V: camera',
  'POINTS': 'POINTS',
  'DISTANCE': 'DISTANCE',
  ' pts': ' pts',
  'Vitesse ×': 'Speed ×',
  ' · ': ' · ',
  'vue 1re pers.': '1st-person cam',
  'vue 3e pers.': '3rd-person cam',
  'P : pause': 'P: pause',
  '←/→ : esquiver — V : caméra — P : pause': '←/→: dodge — V: camera — P: pause',
  'PAUSE TEMPORELLE': 'TIME PAUSE',
  '(le temps attend. il a l\'habitude.)': '(time waits. it is used to it.)',
  'REPRENDRE': 'RESUME',
  'On continue l\'aventure': 'Carry on the adventure',
  'RECOMMENCER': 'RESTART',
  'Nouvelle course infinie': 'New endless run',
  'MENU': 'MENU',
  'Retour au grand menu': 'Back to the main menu',

  /* — Cartes de fin — */
  'OH NON !': 'OH NO!',
  'GAME OVER': 'GAME OVER',
  'Cause : ': 'Cause: ',
  'Distance : ': 'Distance: ',
  ' — Points : ': ' — Points: ',
  'ESPACE court : rejouer': 'SPACE tap: retry',
  'ESPACE maintenu : menu': 'HOLD SPACE: menu',
  'PORTAIL ATTEINT !': 'PORTAL REACHED!',
  'Tableau ': 'Level ',
  ' terminé': ' finished',
  'Points : ': 'Points: ',
  '  (bonus portail +100)': '  (portal bonus +100)',
  'Prochain arrêt : ': 'Next stop: ',
  'ESPACE court : suivant': 'SPACE tap: next level',
  'ESPACE court : course infinie': 'SPACE tap: endless run',
  'PARADOXE RÉSOLU !': 'PARADOX SOLVED!',
  'Aventure terminée': 'Adventure complete',
  'Les 10 époques ont été traversées sans perdre': 'All 10 eras crossed without a single',
  'la licence de voyageur temporel. Impressionnant.': 'time-traveler license lost. Impressive.',
  'Anachronismes collectés : trop pour compter.': 'Anachronisms collected: too many to count.',

  /* — Bandeaux / étiquettes — */
  'ANACHRONISME': 'ANACHRONISM',
  'SUCCÈS : ': 'ACHIEVEMENT: ',
  'LE PARADOXE TEMPOREL DU DINOSAURE': 'THE DINOSAUR\'S TIME PARADOX',
  'LE PORTAIL !': 'THE PORTAL!',
  /* v1.15.8 — journal d'incidents (journal.js / main.js) */
  '⚠ Incident consigné : voir erreurs.log': '⚠ Incident logged: see erreurs.log',
  'Incidents répétés : retour au menu (détails dans erreurs.log)': 'Repeated incidents: back to the menu (details in erreurs.log)',
  'Oups : incidents répétés': 'Oops: repeated incidents',
  'Les détails sont dans erreurs.log, à côté de la sauvegarde': 'Details are in erreurs.log, next to the save file',
  'ESPACE : retour au menu': 'SPACE: back to the menu',
  'ÉPOQUE ': 'ERA ',
  'Ne saute pas : passe dessous !': 'Don\'t jump: duck under it!',
  ' — arrive de face : passe dessous !': ' — comes head-on: go under it!',
  ' — ': ' — ',

  /* — Enseignes peintes sur les obstacles — */
  'CHANTIER': 'ROADWORKS', 'T. REX': 'T. REX', 'CLIM': 'AC', 'MAGISTRAT': 'SENATE',
  'SODA': 'SODA', 'À SAISIR': 'FOR SALE', '3 pièces': '3 coins', 'SPQR': 'SPQR',
  'PIZZA': 'PIZZA', 'Caminus': 'Caminus', 'FERMÉ': 'CLOSED', 'SALOON': 'SALOON',
  'CLOUD': 'CLOUD', 'SAUVEGARDE': 'SAVE', 'Bus : 2087': 'Bus: 2087',
  'COLISÉE': 'COLISEUM', 'départ 2199': 'leaves 2199', 'FRAGILE': 'FRAGILE',
  'MÉNAGE': 'TIDY-UP', 'OR': 'GOLD', '3 pièces + vue sur le Nil': '3 coins + Nile view',
  'Café': 'Coffee', 'expresso': 'espresso', 'Wi-Fi': 'Wi-Fi', 'PIZZA 30 MIN': 'PIZZA 30 MIN',
  'CONSEIL DES ANCIENS': 'COUNCIL OF ELDERS', 'HAPPY HOURS': 'HAPPY HOURS',
  'Télé-Vapeur': 'Steam-Phone', 'POSTE': 'POST', 'MIX ÉTÉ 87': 'SUMMER MIX 87',
  'du Futur': 'of the Future', 'TRI': 'SORT', 'plus de roues…': 'no wheels left…',
  "VÉLIB'": 'BIKE SHARE', 'COLIS': 'PARCEL', 'ACCÈS NIÉ': 'ACCESS DENIED',
  'BTC REFUSÉ': 'NO BTC', 'PERMIS ?': 'LICENSE?', 'PÉAGE MAGIQUE': 'MAGIC TOLL',
  'FRANÇAIS': 'FRENCH', 'ENGLISH': 'ENGLISH',

  /* ================ v1.11 — nouvelles phrases ================ */
  /* — cinématique de défaite — */
  'LA PARADE DES VAINQUEURS': 'THE PARADE OF WINNERS',
  '(les obstacles se moquent de toi. ils ont le temps.)': '(the obstacles are mocking you. they have all the time in the world.)',
  'ESPACE court : passer': 'SPACE tap: skip',
  'HA HA': 'HA HA',
  ' : tu m\'as vu arriver, quand même ? »': ': you saw me coming, right? »',
  ' : c\'est LUI, le grand coureur du temps ? »': ': THIS is the great time runner? »',
  ' : il a raté SON PROPRE saut. »': ': he missed his OWN jump. »',
  ' : même pas mal. Enfin si, un peu. »': ': didn\'t even hurt. Well, a little. »',
  ' : on te l\'avait dit ! »': ': we told you so! »',
  ' : réessaye… non, reste couché. »': ': try again… no, stay down. »',
  ' : hé oui, c\'est moi. »': ': yep, that\'s me. »',

  /* — gags nocturnes — */
  'zzz': 'zzz', 'chut.': 'shh.', 'hein ?': 'huh?', 'chut !': 'shh!', '♪': '♪',
  'COLIS': 'PARCEL', 'EXPRESS': 'EXPRESS', 'TURBULENCES': 'TURBULENCE',
  'ACCESS GRANTED': 'ACCESS GRANTED',

  /* — mots cachés / codes déco — */
  'MOT TROUVÉ : « ': 'WORD FOUND: “',
  ' » — CODE BONUS DÉBLOQUÉ : ': '” — BONUS CODE UNLOCKED: ',
  'CODE VÉROUILLÉ — un mot est peint dans le décor de ': 'CODE LOCKED — a word is painted in the scenery of ',
  '… (course infinie : regarde le lointain)': '… (endless run: watch the distance)',
  'MOT CACHÉ — à lire dans le décor de ': 'HIDDEN WORD — read it in the scenery of ',
  'vérouillé': 'locked',
  'Mots cachés trouvés : ': 'Hidden words found: ',
  ' — les codes déco ne touchent ni records ni succès': ' — deco codes affect neither records nor achievements',
  'GROSSE TÊTE': 'BIG HEAD', 'Cerveau surdimensionné (argument massue)': 'Oversized brain (a crushing argument)',
  'LUNETTES DE SOLEIL': 'SUNGLASSES', 'Le look « holiday » du coureur temporel': 'The time runner\'s “holiday” look',
  'CHAPEREAU MELON': 'BOWLER HAT', 'Dignement coiffé, même en chute': 'Dressed to the nines, even mid-fall',
  'DINO GÉANT': 'GIANT DINO', '×1,35 visuel — la boîte de collision ne suit pas (lâche)': '×1.35 visual — the hitbox doesn\'t follow (coward)',
  'DINO MINUS': 'TINY DINO', '×0,7 visuel — la boîte de collision non plus (franc)': '×0.7 visual — nor the hitbox (honest)',
  'BOÎTE DE NUIT': 'NIGHT CLUB', 'Le monde passe en piste de danse, teinte qui tourne': 'The world turns into a dance floor, rotating tint',

  /* — boss de fin d'époque — */
  'LE GARDIEN DE L\'ÉPOQUE SE DRESSE !': 'THE ERA GUARDIAN RISES!',
  'LE GARDIEN : ': 'THE GUARDIAN: ',

  /* — partage de record — */
  'S : carte de partage — distance + style + dino, prête pour les réseaux': 'S: share card — distance + style + dino, social-ready',
  'S : carte de partage — poste ta course': 'S: share card — post your run',
  'CARTE DE PARTAGE ENREGISTRÉE : captures/': 'SHARE CARD SAVED: captures/',
  'CARTE DE PARTAGE TÉLÉCHARGÉE — poste ta gloire !': 'SHARE CARD DOWNLOADED — post your glory!',
  'La carte de partage a raté le train temporel…': 'The share card missed the time train…',
  'COURSE INFINIE — ': 'ENDLESS RUN — ',
  'POINTS : ': 'POINTS: ',
  'PIÈCES : ': 'COINS: ',
  'RECORD PERSONNEL !': 'PERSONAL BEST!',
  'STYLE : ': 'STYLE: ',
  '  ·  DINO : ': '  ·  DINO: ',
  'mots cachés : ': 'hidden words: ',
  'le paradoxe temporel du dinosaure': 'the dinosaur\'s time paradox',

  /* ================ v1.12 — nouvelles phrases ================ */
  /* — gags interactifs & easter eggs « vedette » (course infinie) — */
  'GAG !': 'GAG!',
  'PLOP !': 'SPLAT!',
  'CLING !': 'DING!',
  'IO TRIOMPHE !': 'IO TRIUMPH!',
  'MANQUÉ !': 'MISSED!',
  'TOC !': 'THUNK!',
  'CONFORME': 'PASSED',
  'GAGNÉ !': 'WINNER!',
  'CLIC !': 'CLICK!',
  'REFUSÉ !': 'REFUSED!',
  'TA-DA !': 'TA-DAA!',
};

/* ===================== DONNÉES — TABLE ANGLAISE ===================== */
const ERAS_EN = [
  { nom: 'PREHISTORY', nomCourt: 'PREHIST.', titre: 'Valley of Origins', sous: 'where Wi-Fi has one bar (of rock)',
    obstacles: [
      { nom: 'Placid Cactus', blague: 'It smiles. Well, it tries.' },
      { nom: 'Grumpy Tall Cactus', blague: 'Nobody has watered it in 66 M years.' },
      { nom: 'Discreet Rock', blague: 'It was here before you.' },
      { nom: 'Cousin\'s Skull', blague: 'It never saw the vending machine coming.' },
      { nom: 'Soda Vending Machine', blague: 'Pebbles-only payment.' },
      { nom: 'Cave Wi-Fi Router', blague: 'Signal: 1 bar (of rock).' },
    ],
    airs: [
      { nom: 'Late Pterodactyl', blague: 'Paid in fish. Not lately.' },
      { nom: 'Absent-minded Pterodactyl', blague: 'Don\'t jump under it. Go beneath.' },
    ],
    obstaclesNuit: [
      { nom: 'Nocturnal Raptor', blague: 'It never sleeps. Ever. Seriously.' },
      { nom: 'Glowing Mushroom', blague: 'The valley\'s street lighting.' },
    ],
    airsNuit: [{ nom: 'Guard Bat', blague: 'She bills the night hours.' }],
    anachros: [
      'ANACHRONISM DETECTED: this soda machine has been sitting here for 66 million years. Nobody has coins.',
      'With no Wi-Fi, the dinosaurs communicate in grunts. Bandwidth: still zero.',
      'This sign reads “T. Rex Roadworks”. Prehistoric deadlines are not being met.',
    ],
    morts: [
      'Prehistory shows no mercy. Especially the cacti.',
      '66 million years of evolution, and you bump into THAT?',
      'The T. Rex on the sign wasn\'t even defending its roadworks.',
    ] },
  { nom: 'ANCIENT EGYPT', nomCourt: 'EGYPT', titre: 'Banks of the Nile', sous: 'pyramids for rent, river view',
    obstacles: [
      { nom: 'Papyrus Column', blague: 'Engraving: “I was here”.' },
      { nom: 'Rushed Obelisk', blague: 'It never understood why.' },
      { nom: 'Large Amphora', blague: 'Contains lukewarm date juice.' },
      { nom: 'Oasis Palm', blague: 'Sells shade at a premium.' },
      { nom: 'Pyramid for a Steal', blague: '3 coins + Nile view. Heating included.' },
    ],
    airs: [
      { nom: 'Sacred Ibis (unionized)', blague: 'On strike at half height.' },
      { nom: 'Rushed Scarab', blague: 'Pushing a ball of... sand.' },
    ],
    obstaclesNuit: [
      { nom: 'Night Scorpion', blague: 'By day it naps under the sand.' },
      { nom: 'Night-owl Mummy', blague: 'She just stepped out for air. In bandages.' },
    ],
    airsNuit: [{ nom: 'Bat of the Nile', blague: 'Watches the pyramids. For free.' }],
    anachros: [
      'ANACHRONISM DETECTED: the pharaoh ordered air conditioning. Delivery in 3,000 years. Right on time.',
      'The pyramids were “for rent, Nile view”. The landlord insisted a bit much.',
      'Cleopatra almost ordered takeaway coffee. Time chose tea.',
    ],
    morts: [
      'Pharaohs don\'t pay in coins. Neither do you, now.',
      'The Nile was three steps away. Too far.',
      'The mummy saw nothing. She was too wrapped up.',
    ] },
  { nom: 'ANCIENT ROME', nomCourt: 'ROME', titre: 'Roma Ludicrous', sous: 'charpool carpooling, guaranteed jams',
    obstacles: [
      { nom: 'Tired Column', blague: 'It watched the Barbarians go by.' },
      { nom: 'Legionnaire Amphora', blague: 'Contains the pay. In vinegar.' },
      { nom: 'Racing Chariot', blague: 'Driver: Marco Polentio.' },
      { nom: 'Lion on Union Break', blague: 'He\'s lunching. You, run.' },
      { nom: 'Caminus Pizza (food truck)', blague: 'Delivery in 40 senators, noon excluded.' },
    ],
    airs: [
      { nom: 'Imperial Eagle (on leave)', blague: 'It only supervises. Really.' },
      { nom: 'Training Javelin', blague: 'Nobody had asked for it.' },
    ],
    obstaclesNuit: [
      { nom: 'Rome\'s Night She-wolf', blague: 'Romulus and Remus? She\'s just minding the place.' },
      { nom: 'Watchman\'s Lantern', blague: 'The watchman is on break. The lantern copes.' },
    ],
    airsNuit: [{ nom: 'Imported Owl of Athena', blague: 'Roman customs: “philosopher bird”.' }],
    anachros: [
      'ANACHRONISM DETECTED: the “Caminus Pizza” food truck delivers in 40 senators, noon excluded.',
      'Romans invented carpooling. In chariots. Traffic jams already existed.',
      'A pigeon in a toga ran the Empire during Caesar\'s holidays. Nobody noticed.',
    ],
    morts: [
      'Rome wasn\'t built in a day. Neither were you, apparently.',
      'The lion was on break. The obstacle was not.',
      'You just invented the “chariot-crash”. Caesar applauds.',
    ] },
  { nom: 'MIDDLE AGES', nomCourt: 'MEDIEVAL', titre: 'Middle Ages, Pretty Average', sous: 'the dragons are on flame strike',
    obstacles: [
      { nom: 'Cider Barrel', blague: 'Confiscated by the local lord.' },
      { nom: 'Sir Dupont the Knight', blague: 'One-size armor. It yawns.' },
      { nom: 'Chunk of Rampart', blague: 'Last one left. Sale.' },
      { nom: 'Fairground Catapult', blague: '“Fling anything” mode.' },
      { nom: 'Grievance Booth', blague: 'Closed since 1204. Reopening soon.' },
    ],
    airs: [
      { nom: 'Dragon Working From Home', blague: 'It\'s asleep. Do not wake the nap.' },
      { nom: 'Catapulted Axe', blague: 'Delivered without invoice.' },
    ],
    obstaclesNuit: [
      { nom: 'Castle Ghost', blague: 'Does the rounds. Paid in “boo”.' },
      { nom: 'Fussy Werewolf', blague: 'Full Moon: he complains even more than usual.' },
    ],
    airsNuit: [{ nom: 'Keep Bat', blague: 'Belfry rental, moat view.' }],
    anachros: [
      'ANACHRONISM DETECTED: the castle\'s espresso machine runs on dragon steam.',
      'The grievance booth has been closed since 1204. Word is it opens soon.',
      'Knights invented remote work: armor laid next to the bed.',
    ],
    morts: [
      'The Middle Ages are behind you. Well, mostly in front.',
      'The dragon was asleep. Now so are you.',
      'The catapult wasn\'t even aiming your way.',
    ] },
  { nom: 'FAR WEST', nomCourt: 'FAR WEST', titre: 'Far West, Far Too Hot', sous: 'the gold rush, delivery edition',
    obstacles: [
      { nom: 'Cowboy Cactus', blague: 'Never lost at poker.' },
      { nom: 'Pioneer Wagon', blague: 'Shipping: 3 weeks late.' },
      { nom: 'Minor Rock', blague: 'Gold mine: closed. Salt mine: open.' },
      { nom: 'Giant\'s Boot', blague: 'Size 92. Discreet gait.' },
      { nom: 'Saloon Espresso Machine', blague: 'The sheriff swears ONLY by it.' },
    ],
    airs: [
      { nom: 'Optimist Vulture', blague: 'It bets on you. Against you.' },
      { nom: 'Hovering Bush', blague: 'The desert tells jokes.' },
    ],
    obstaclesNuit: [
      { nom: 'Howling Coyote', blague: 'Sings out of tune. With all its heart.' },
      { nom: 'Masked Bandit', blague: 'He forgot his horse. And the safe. Everything, really.' },
    ],
    airsNuit: [{ nom: 'Desert Eagle-owl', blague: 'It has seen too many westerns to sleep.' }],
    anachros: [
      'ANACHRONISM DETECTED: the saloon\'s espresso machine serves doubles. In 1875. No less.',
      'The sheriff had a stagecoach radar installed.',
      'The sign reads “Gold Drive”: the gold rush, home-delivery edition.',
    ],
    morts: [
      'Out here you die the way you lived: chasing sodas.',
      'The vulture bet on you. It won.',
      'The cowboy cactus never loses at poker. You did.',
    ] },
  { nom: 'INDUSTRIAL AGE', nomCourt: 'FACTORIES', titre: 'The Lovely Steam', sous: 'plant no. 7 also produces clouds',
    obstacles: [
      { nom: '“FRAGILE” Crate', blague: 'Obviously.' },
      { nom: 'Site Barricade', blague: 'Standing since 1874.' },
      { nom: 'Clogged Pipe', blague: 'Leaks when it\'s hot. So, always.' },
      { nom: 'Automaton-3000', blague: 'Sweaty handshakes guaranteed.' },
      { nom: 'Steam Telephone', blague: 'Signal: clouds. Ringtone: whistle.' },
    ],
    airs: [
      { nom: 'Escaped Cog', blague: 'Broke out of plant no. 7.' },
      { nom: 'Catapulted Parcel', blague: 'The Post Office was testing a concept.' },
    ],
    obstaclesNuit: [
      { nom: 'Unionized Alley Cat', blague: '12-hour night. 14-hour cat.' },
      { nom: 'Spirit of Plant No. 7', blague: 'Lives in the steam machine. Cozy.' },
    ],
    airsNuit: [{ nom: 'Chimney Bat', blague: 'Company housing, heating included.' }],
    anachros: [
      'ANACHRONISM DETECTED: this steam telephone barely picks up. But it PICKS UP.',
      'Plant no. 7 manufactures clouds on demand. Delivery wind-permitting.',
      'The automatons founded a union. They demand organic oil.',
    ],
    morts: [
      'Steam is chic. Collisions, less so.',
      'Plant no. 7 also makes bumps. On your head.',
      'The robot offers you a handshake. Too late.',
    ] },
  { nom: 'NEON YEARS', nomCourt: 'NEON', titre: 'The Great Synth', sous: 'mixtape: the same song, 12 times',
    obstacles: [
      { nom: 'Arcade Cabinet', blague: 'Favorite game: “Dino Runner”. Taken.' },
      { nom: 'Summer 1987 Mixtape', blague: 'The same one, 12 times. Guaranteed hit.' },
      { nom: 'Magic Synth', blague: 'Runs on 3 batteries. One is missing.' },
      { nom: 'Block Boombox', blague: 'Volume: “dainty”.' },
      { nom: '1987 VR Headset', blague: 'Released too early. It pinches.' },
    ],
    airs: [
      { nom: 'Nighttime DJ Drone', blague: 'Drops the mixtape. On loop.' },
      { nom: 'Neon Frisbee', blague: 'Nobody ever catches it.' },
    ],
    obstaclesNuit: [
      { nom: 'Night Lava Lamp', blague: 'It mutters synth in bubbles.' },
      { nom: 'Synth Ghost', blague: 'Haunts the decks. In playback.' },
    ],
    airsNuit: [{ nom: 'Goth Bat', blague: 'Loves the 1986 music videos.' }],
    anachros: [
      'ANACHRONISM DETECTED: this VR headset came out in 1987. It pinches the temples a little.',
      'The mixtape already had the same song 12 times. It was a hit.',
      'The magic synth runs on three batteries. One is always missing.',
    ],
    morts: [
      'The neon years have one flaw: it\'s slippery.',
      'The DJ drone dedicates this crash to your memory.',
      'Your tape stops dead. Like you.',
    ] },
  { nom: 'PRESENT DAY', nomCourt: 'TODAY', titre: 'Ordinary Metropolis', sous: 'roadworks since 2003, nearly done',
    obstacles: [
      { nom: 'Badly Parked Car', blague: 'On the dino. Obviously.' },
      { nom: 'Chatty Lamppost', blague: 'It blinks in Morse: “run”.' },
      { nom: '“Wraps of the Future” Truck', blague: 'Closed. Reopens yesterday.' },
      { nom: 'Sorting Bin', blague: 'Sorting is life. Yours too.' },
      { nom: 'Bike Station', blague: 'No wheels left. No frame. Nothing.' },
    ],
    airs: [
      { nom: 'Pigeon in a Suit', blague: 'Rush hour. Meeting on the 12th floor.' },
      { nom: 'Delivery Drone', blague: 'Your parcel: late. As usual.' },
    ],
    obstaclesNuit: [
      { nom: 'Trendy Urban Rat', blague: 'At night it rides helmet-free. Bike-free too.' },
      { nom: 'Wi-Fi Alley Cat', blague: 'Streams its night hunts. 3 subscribers.' },
    ],
    airsNuit: [{ nom: 'City Bat', blague: 'Squats the balconies. Rent: insects.' }],
    anachros: [
      'ANACHRONISM DETECTED: this pigeon in a suit has been waiting for its meeting for three hours.',
      'The bike station has no bikes. Nor wheels. Nor frames.',
      'The “Roadworks since 2003” site is nearly done. No joke.',
    ],
    morts: [
      'The city forgives everything except hurried pigeons.',
      'You found the town\'s only active construction site.',
      'The pigeon in a suit overtook you. Sharply.',
    ] },
  { nom: 'NEAR FUTURE', nomCourt: 'FUTURE', titre: 'Neo-City 2199', sous: 'the drones grade your run. Out of 20.',
    obstacles: [
      { nom: 'Patrol Robot', blague: '“Grumpy mode” activated.' },
      { nom: 'Holographic Barrier', blague: 'Solid. Still.' },
      { nom: 'Transport Capsule', blague: 'Card declined: expired in 2098.' },
      { nom: 'Soda Machine 2061', blague: 'No longer takes bitcoins. A shame.' },
      { nom: 'Colosseum Holo-ad', blague: '“Visit the Colosseum!” — departs 2199.' },
    ],
    airs: [
      { nom: 'Surveillance Drone', blague: 'It grades you. Out of 20.' },
      { nom: 'Flying Convertible', blague: 'Space license required. Not yours.' },
    ],
    obstaclesNuit: [
      { nom: 'Night Holo-sign', blague: '“NO FINISHING THE NIGHT HERE.”' },
      { nom: 'Materialized Bug', blague: 'Reboot scheduled: never.' },
    ],
    airsNuit: [{ nom: 'Night Drone KP-9', blague: 'Scans everything. Even your dreams.' }],
    anachros: [
      'ANACHRONISM DETECTED: the holo-ad sells holidays to the ancient Colosseum. Departure 2199.',
      'Delivery drones are paid in pixels. They demand bytes.',
      'The patrol robot grades your running style. Out of 20.',
    ],
    morts: [
      '2199: the drones film everything. Especially this.',
      'Your run was graded 8/20 by the robot.',
      'The holographic Colosseum is sturdier than expected.',
    ] },
  { nom: 'MAGIC KINGDOM', nomCourt: 'KINGDOM', titre: 'The Unicorns\' Rainbow', sous: 'the toll was not optional',
    obstacles: [
      { nom: 'Giant Mushroom', blague: 'Not edible. Deeply offended.' },
      { nom: 'Giant Sherbet Stick', blague: 'Cavities guaranteed by the kingdom.' },
      { nom: '12-Layer Cake', blague: 'Whose birthday? A mystery.' },
      { nom: 'Sheep-cloud', blague: 'Do not shear. It holds grudges.' },
      { nom: 'Rainbow Tollgate', blague: 'Cards accepted. Since forever.' },
    ],
    airs: [
      { nom: 'Competing Unicorn', blague: 'She\'s a little lost too, admit it.' },
      { nom: 'Giant Butterfly', blague: 'Hatch date: yesterday.' },
    ],
    obstaclesNuit: [
      { nom: 'Glowing Spotted Mushroom', blague: 'Tasting strongly discouraged by the kingdom.' },
      { nom: 'Glowing Prankster Spirit', blague: 'It lights. It tickles. Two jobs.' },
    ],
    airsNuit: [{ nom: 'Enchanting Bat', blague: 'Its wings shed glitter. Cute, and slippery.' }],
    anachros: [
      'ANACHRONISM DETECTED: the rainbow tollgate takes bank cards. Since forever, in fact.',
      'The competing unicorn has a flight license. The dino does not. THAT is the paradox.',
      'The 12-layer cake has been awaiting a birthday for quite a while.',
    ],
    morts: [
      'The kingdom is soft. The mushroom, slightly less.',
      'The competing unicorn salutes you, looking sorry.',
      'The rainbow toll was not optional.',
    ] },
  { nom: 'ORIGINAL GAME', nomCourt: 'ORIGINAL', titre: 'The 2014 Desert', sous: 'straight from the browser, offline',
    obstacles: [
      { nom: 'Small cactus', blague: 'The absolute classic.' },
      { nom: 'Cactus', blague: 'This picnic ends badly.' },
      { nom: 'Tall cactus', blague: 'Its reputation precedes its height.' },
      { nom: 'Rock', blague: 'Here since version zero.' },
    ],
    airs: [
      { nom: 'Pterodactyl', blague: 'Low altitude: jump!' },
      { nom: 'Pterodactyl', blague: 'Flies high: go underneath.' },
    ],
    obstaclesNuit: [],
    airsNuit: [],
    anachros: [],
    morts: [
      'GAME OVER. The desert never knew mercy.',
      'No Wi-Fi, no mercy.',
      'This cactus was already winning in 2014.',
    ] },
];

/* Enregistrements hors-ERAS */
const DINO_SKINS_EN = [
  { nom: 'REX', sous: 'Classic T-Rex. Green, proud, and punctual.' },
  { nom: 'PIROLETTE', sous: 'Pink pterodactyl. Flaps her wings while spinning. In theory.' },
  { nom: 'BLUB', sous: 'Lagoon blue velociraptor. Has never actually seen the sea.' },
  { nom: 'CARAMEL', sous: 'Golden orange triceratops. Three horns, zero reverse gear.' },
  { nom: 'MENTHE', sous: 'Pastel turquoise stegosaurus. Cool even mid-Egypt.' },
  { nom: 'NOUGAT', sous: 'Candy violet ankylosaurus. Mysterious, and packing a tail club.' },
];
const ITEMS_EN = {
  piece: { nom: 'Coin' },
  ailes: { nom: 'Pegasaur Wings' },
  feu: { nom: 'Pyro-Rex Breath' },
  cornes: { nom: 'Dracosaur Horns' },
  licorne: { nom: 'Starlit Unicorn' },
  sablier: { nom: 'Chrono-Nap' },
  palette: { nom: 'Magic Palette' },
};
const ACH_EN = [
  { nom: 'One small hop for a dino', sous: 'One giant leap for time' },
  { nom: '1,000 points', sous: 'Now it counts' },
  { nom: 'Alleged Collector', sous: '100 coins in total' },
  { nom: 'A flying dino', sous: 'Certified Pegasaur' },
  { nom: 'Prehistoric Pyromaniac', sous: 'Fire, but done properly' },
  { nom: 'Racing Bull', sous: 'Breaking stuff is easy' },
  { nom: 'That\'s not a dino, is it?', sous: 'Full transformation' },
  { nom: 'Nap Time', sous: 'Siesta approved' },
  { nom: 'Time Tourist', sous: 'Finish level 5' },
  { nom: 'Paradox Solved', sous: 'Adventure complete! ENDLESS mode unlocked' },
  { nom: 'Turbo Pompon', sous: 'Finish a level at 1.5× speed' },
  { nom: 'Mammoth Heart', sous: 'Finish a level on FURY difficulty' },
  { nom: 'Golden Bat', sous: 'Survive a full night in one run' },
  { nom: 'Paradox Pilot', sous: 'Reach 800 m in a 3D race' },
  { nom: 'Bottomless Time', sous: '3,000 m in endless mode' },
  { nom: 'Kaleidoscope', sous: '6 palettes in one run' },
  { nom: 'Marathon of Time', sous: 'Finish a complete endless run (one full lap of eras)' },
  { nom: 'Reader of the Distance', sous: 'Find the 6 hidden words painted in the scenery' },
  { nom: 'Era Keeper', sous: 'Meet an end-of-era boss (and outlive him)' },
];
const DIFFICULTES_EN = [
  { nom: 'STROLL', court: 'Stroll', sous: 'Obstacles far apart — perfect for sightseeing' },
  { nom: 'NORMAL', court: 'Normal', sous: 'The official pace of the time continuum' },
  { nom: 'ATHLETIC', court: 'Athletic', sous: 'Tight obstacles — mind your little knees!' },
  { nom: 'FURY', court: 'Fury', sous: 'Ultra tight — even the T-Rex sweats' },
];
const CYCLES_EN = [
  { nom: 'DYNAMIC', court: 'Dynamic', sous: 'Day turns to night, then rises again' },
  { nom: 'ALWAYS DAY', court: 'Fixed day', sous: 'Permanent sunshine, no changes' },
  { nom: 'ALWAYS NIGHT', court: 'Fixed night', sous: 'Permanent night, nocturnal population guaranteed' },
];
const STYLES_EN = [
  { nom: 'CARTOON', court: 'Cartoon', sous: 'The official look of the time continuum' },
  { nom: 'PIXEL ART', court: 'Pixel art', sous: 'Chunky retro pixels, straight from 1987' },
  { nom: 'REALISTIC', court: 'Realistic', sous: 'Painted light, muted colors' },
  { nom: 'PHOTOREALISM', court: 'Photoreal.', sous: 'Depth of field, bloom and grain' },
  { nom: "KID'S DRAWING", court: "Kid's drawing", sous: 'Felt pens, grainy paper, wobbly lines' },
  { nom: 'PHOTO ANIMÉ', court: 'Photo animé', sous: 'Cut-out digitized photos, Mortal Kombat style' },
  { nom: 'STYLE ROULETTE', court: 'Roulette', sous: 'Bonus palettes repaint the world mid-run' },
];
const RESOLUTIONS_EN = [
  { nom: 'AUTO', court: 'Auto', sous: 'Native full screen — your display\'s own resolution' },
  { nom: '1080p', court: '1080p', sous: 'Good quality, lighter than auto on big screens' },
  { nom: '720p', court: '720p', sous: 'Softer image — for modest machines' },
  { nom: '540p', court: '540p', sous: 'Fluidity first — proudly blurry' },
];

/* clé d'instance : la table EN utilise les mêmes compléments hors-ERAS */
I18N._en_data = { eras: ERAS_EN, dinos: DINO_SKINS_EN, items: ITEMS_EN, ach: ACH_EN, difficultes: DIFFICULTES_EN, cycles: CYCLES_EN, styles: STYLES_EN, resolutions: RESOLUTIONS_EN };
