/* DINOCHRONO — interface : écrans, menus à un bouton, HUD, bandeaux, cartes */
'use strict';

/* v1.10 — CODES SECRETS : libellés du menu caché (ouvert en frappant
   « cheat » au clavier). Les toggles vivent dans CHEATS (util.js) :
   tant qu'un code est actif, records et succès sont suspendus. */
const CHEATS_LIB = [
  { k: 'invincible', nom: 'DIEU LOCAL', sous: 'Aucune collision ne tue (les pouvoirs licorne/cornes gardent leurs effets)' },
  { k: 'lune', nom: 'GRAVITÉ LUNAIRE', sous: 'Le grand saut du petit dino des étoiles' },
  { k: 'saut', nom: 'SUPER SAUT', sous: 'Impulsion ×1,5 — vérifie le plafond avec ta tête' },
  { k: 'lent', nom: 'RALENTI', sous: 'Le monde à ×0,6 — pour admirer les anachronismes' },
  { k: 'pluie', nom: 'PLUIE DE PIÈCES', sous: 'Une pièce tombe toutes les ~1 s (non comptabilisée)' },
  { k: 'infinis', nom: 'POUVOIRS INFINIS', sous: 'Ailes, feu, cornes… ne s\'épuisent plus' },
  { k: 'seance', nom: 'SÉANCE DE FIN', sous: 'Déclenche la cinématique de fin tout de suite (course infinie)' },
  /* v1.11 — CODES DÉCO : déverrouillés en trouvant les MOTS CACHÉS peints
     dans les décors (course infinie) — purement cosmétiques : records et
     succès restent valides (ils ne figurent pas dans CHEATS.triche()). */
  { k: 'tete', nom: 'GROSSE TÊTE', sous: 'Cerveau surdimensionné (argument massue)', mot: 'GRRR', ere: 'prehistoire', deco: true },
  { k: 'lunettes', nom: 'LUNETTES DE SOLEIL', sous: 'Le look « holiday » du coureur temporel', mot: 'SPHINX', ere: 'egypte', deco: true },
  { k: 'chapeau', nom: 'CHAPEREAU MELON', sous: 'Dignement coiffé, même en chute', mot: 'CHAT', ere: 'farwest', deco: true },
  { k: 'geant', nom: 'DINO GÉANT', sous: '×1,35 visuel — la boîte de collision ne suit pas (lâche)', mot: 'DRAGON', ere: 'moyenage', deco: true },
  { k: 'minus', nom: 'DINO MINUS', sous: '×0,7 visuel — la boîte de collision non plus (franc)', mot: 'ROBOT', ere: 'usines', deco: true },
  { k: 'disco', nom: 'BOÎTE DE NUIT', sous: 'Le monde passe en piste de danse, teinte qui tourne', mot: 'BOUM', ere: 'neon', deco: true },
];

/* v1.11 — MOQUERIES de la cinématique de défaite : chaque obstacle parleur
   reçoit SA réplique (nom injecté) ; tueur = réplique spéciale. */
const MOQUERIES = [
  (n) => '« ' + n + T(' : tu m\'as vu arriver, quand même ? »'),
  (n) => '« ' + n + T(' : c\'est LUI, le grand coureur du temps ? »'),
  (n) => '« ' + n + T(' : il a raté SON PROPRE saut. »'),
  (n) => '« ' + n + T(' : même pas mal. Enfin si, un peu. »'),
  (n) => '« ' + n + T(' : on te l\'avait dit ! »'),
  (n) => '« ' + n + T(' : réessaye… non, reste couché. »'),
];
const MOQUERIE_TUEUR = (n) => '« ' + n + T(' : hé oui, c\'est moi. »');

const UI = {
  focus: 0, bas: false, maintienT: 0, dejaValide: false, repeteT: 0,
  zones: [], toasts: [],
  bandeauTxt: '', bandeauT: 0, bandeauTmax: 0,
  accueilT: 0,
  ongBestiaire: 0,   // v1.7 : époque affichée dans le BESTIAIRE
  _retourCheats: 'menu',   // v1.10 : état d'où le menu des codes secrets a été ouvert

  /* ---------- Navigation un bouton ---------- */
  entrer(etat, focus) {
    /* v1.9 : retour au menu = fin de course DÉLIRE GRAPHIQUE → on restitue
       le style graphique choisi par le joueur (no-op sinon) */
    if (etat === 'menu' && typeof Jeu !== 'undefined') Jeu.restaurerStyle();
    Jeu.etat = etat;
    this.focus = focus || 0; this.bas = false; this.maintienT = 0; this.dejaValide = false;
    Au.clic();
  },

  espaceBas() {
    const e = Jeu.etat;
    if (e === 'titre') { Au.ensure(); this.entrer('menu'); return; }
    if (e === 'intro') { Jeu.introT = 99; return; }
    if (e === 'joue') return; // géré par Jeu
    if (e === 'cinematique') return;   /* v1.10 : tap = passer (via tap()) */
    if (e === 'mort' && Jeu.mortT < 0.9) return;
    this.bas = true; this.maintienT = 0; this.dejaValide = false; this.repeteT = 0;
  },

  espaceHaut() {
    if (!this.bas) return;
    const court = this.maintienT < 0.42;
    this.bas = false; this.maintienT = 0;
    if (!this.dejaValide && court) this.tap();
  },

  majMaintien(dt) {
    if (Jeu.etat === 'joue' || !this.bas) return;
    this.maintienT += dt;
    if (!this.dejaValide && this.maintienT >= 0.42) {
      this.dejaValide = true; this.repeteT = 0;
      this.valider();
    } else if (this.dejaValide && this.ligneRepetable()) {
      this.repeteT += dt;
      if (this.repeteT > 0.3) { this.repeteT = 0; this.valider(); }
    }
  },

  tap() {
    const e = Jeu.etat;
    if (e === 'mort') {
      /* v1.11 : pendant la mini-parade moqueuse, un tap court = PASSER
         la parade (elle est plus courte que la cinématique de fin, mais
         on n'enferme personne) — puis la carte OH NON ! s'affiche. */
      if (Jeu.defaiteCine && !Jeu.defaiteCine.fini && Jeu.mortT < Jeu.defaiteCine.duree) {
        Jeu.defaiteCine.fini = true; Au.clic(); return;
      }
      this.rejouer(); return;
    }
    if (e === 'finNiveau') { this.niveauSuivant(); return; }
    if (e === 'victoire') { Jeu.demarrer('infini', undefined, Jeu.mode3d); return; }
    if (e === 'aide' || e === 'succes') { this.entrer('menu'); return; }
    if (e === 'cinematique') { Jeu.cineSkip(); return; }   /* v1.10 : passer la cinématique */
    /* v1.7 BESTIAIRE : un petit tap d'ESPACE fait défiler les époques */
    if (e === 'obstacles') { this.ongBestiaire = (this.ongBestiaire + 1) % 10; Au.clic(); return; }
    const n = this.nbItems();
    if (n > 0) { this.focus = (this.focus + 1) % n; Au.clic(); }
  },

  valider() {
    const e = Jeu.etat;
    if (e === 'mort') { this.entrer('menu'); return; }
    if (e === 'finNiveau') { this.entrer('menu'); return; }
    if (e === 'victoire') { this.entrer('menu'); return; }
    if (e === 'menu') {
      const lvl = this.prochainNiveau();
      switch (this.focus) {
        case 0: Jeu.demarrer(Save.data.aventureFinie ? 'infini' : lvl); break;
        case 1: Jeu.demarrer(Save.data.aventureFinie ? 'infini' : lvl, undefined, true); break; /* COURSE 3D */
        case 2: Jeu.demarrer('original'); break; /* v1.7 : JEU ORIGINAL */
        case 3: this.entrer('niveaux'); break;
        case 4: this.entrer('obstacles'); break; /* v1.7 : BESTIAIRE */
        case 5: this.entrer('dinos', Save.data.dino | 0); break;
        case 6: this.entrer('options'); break;
        case 7: this.entrer('succes'); break;
        case 8: this.entrer('aide'); break;
        case 9: quitterJeu(); break;
        /* v1.10 : le DÉLIRE GRAPHIQUE n'est plus une entrée du menu — c'est
           le 7e style du menu GRAPHISMES (OPTIONS), valable partout */
      }
      return;
    }
    if (e === 'dinos') {
      if (this.focus < DINO_SKINS.length) {
        Save.data.dino = this.focus;
        Save.save();
        Au.pouvoir();
        this.bandeau(DINO_SKINS[this.focus].nom + T(' est de la partie !'), 2.4);
      } else this.entrer('menu');
      return;
    }
    if (e === 'options') {
      const o = Save.data.opts;
      switch (this.focus) {
        case 0: o.vitesse = Math.round((o.vitesse + 0.1) * 10) / 10; if (o.vitesse > 1.5) o.vitesse = 0.5; Save.save(); Au.clic(); break;
        /* v1.7 : ACCÉLÉRATION PROGRESSIVE — la vitesse grimpe au fil de la
           course, comme dans le jeu original (rampe ×1,5 jusqu'au portail) */
        case 1: o.accel = !o.accel; Save.save(); Au.clic(); break;
        case 2: o.difficulte = (((o.difficulte | 0) + 1) % DIFFICULTES.length + DIFFICULTES.length) % DIFFICULTES.length; Save.save(); Au.clic(); break;
        case 3: o.cycle = (((o.cycle | 0) + 1) % CYCLES.length + CYCLES.length) % CYCLES.length; Jeu.nuit = Jeu.facteurNuit(); Jeu.calculerPalette(true); Save.save(); Au.clic(); break;
        case 4: o.style = (((o.style | 0) + 1) % STYLES.length + STYLES.length) % STYLES.length; Jeu.construireCouches(); Jeu.calculerPalette(true); Save.save(); Au.clic(); break;
        case 5: o.res = (((o.res | 0) + 1) % RESOLUTIONS.length + RESOLUTIONS.length) % RESOLUTIONS.length; Jeu.redim(); Save.save(); Au.clic(); break;
        case 6: o.volume = (o.volume + 1) % 11; Au.setVolume(o.volume); Save.save(); Au.clic(); break;
        case 7: o.langue = (o.langue === 'en') ? 'fr' : 'en'; I18N.set(o.langue); Save.save(); Au.clic(); break;
        case 8: o.plein = !o.plein; pleinEcran(o.plein); Save.save(); Au.clic(); break;
        case 9: Save.effacer(); this.bandeau(T('Mémoire effacée. Qui étions-nous, déjà ? Ah oui : personne.'), 3.4); Au.clic(); break;
        case 10: this.entrer('menu'); break;
      }
      return;
    }
    if (e === 'cheats') {
      /* v1.10 : CODES SECRETS — basculer un code, ou revenir d'où l'on vient */
      if (this.focus >= CHEATS_LIB.length) { this.fermerCheats(); return; }
      const c = CHEATS_LIB[this.focus];
      /* v1.11 : CODE DÉCO vérouillé — le MOT CACHÉ d'abord (peint dans le
         décor de l'époque indiquée ; pas de mode d'emploi du mot, il faut
         EXPLORER le lointain en course infinie) */
      if (c.deco && !((Save.data.mots || {})[c.mot])) {
        const era = ERAS.find((er2) => er2.id === c.ere);
        this.bandeau(T('CODE VÉROUILLÉ — un mot est peint dans le décor de ') + (era ? era.nom : '?') + T('… (course infinie : regarde le lointain)'), 4);
        Au.clic();
        return;
      }
      CHEATS[c.k] = !CHEATS[c.k];
      Au.pouvoir();
      if (c.k === 'seance') { CHEATS[c.k] = false; this.fermerCheats(); Jeu.seanceFin(); return; }
      if (CHEATS[c.k]) this.bandeau(T('Code activé : records et succès en pause !'), 2.2);
      return;
    }
    if (e === 'cinematique') { Jeu.quitterCine(); return; }   /* v1.10 : ESPACE maintenu = sortir */
    if (e === 'niveaux') {
      if (this.focus >= 10) {
        if (Save.data.aventureFinie) Jeu.demarrer('infini');
        else { this.bandeau(T("Termine d'abord l'aventure, explorateur du temps !"), 2.6); Au.clic(); }
      } else {
        const n = this.focus + 1;
        if (n <= Save.data.debloque) Jeu.demarrer(n);
        else { this.bandeau(T('Ce tableau est encore dans la brume temporelle…'), 2.6); Au.clic(); }
      }
      return;
    }
    if (e === 'succes') { this.entrer('menu'); return; }
    if (e === 'aide') { this.entrer('menu'); return; }
    /* v1.7 BESTIAIRE : le maintien (ou le bouton RETOUR) ramène au menu */
    if (e === 'obstacles') { this.entrer('menu'); return; }
    if (e === 'pause') {
      switch (this.focus) {
        case 0: Jeu.etat = 'joue'; Au.ensure(); this.bas = false; break;
        case 1: Jeu.demarrer(Jeu.original ? 'original' : (Jeu.delire && Jeu.infini ? 'delire' : (Jeu.infini ? 'infini' : Jeu.niveau)), undefined, Jeu.mode3d); break;
        case 2: Au.musiqueStop(); this.entrer('menu'); break;
      }
    }
  },

  ligneRepetable() {
    // appui maintenu : vitesse, difficulté, cycle, graphismes, résolution, volume
    // (l'ACCÉLÉRATION v1.7 est un bouton on/off : pas de répétition)
    // v1.10 : codes secrets — on peut enchaîner les bascules d'un coup de molette
    if (Jeu.etat === 'cheats') return true;
    return Jeu.etat === 'options' && this.focus <= 6 && this.focus !== 1;
  },

  nbItems() {
    switch (Jeu.etat) {
      case 'menu': return 10;     // v1.10 : retour à 10 entrées (le DÉLIRE est un STYLE désormais)
      case 'dinos': return DINO_SKINS.length + 1; // 6 dinos + RETOUR
      case 'options': return 11; // v1.15 : VOIX DICTÉES retirées (retour à 11 — v1.7 : + ACCÉLÉRATION, + LANGUE)
      case 'niveaux': return 11;
      case 'succes': return ACH.length + 1; // succès + RETOUR
      case 'pause': return 3;
      case 'cheats': return CHEATS_LIB.length + 1;   // v1.10 : codes + RETOUR
    }
    return 0;
  },

  prochainNiveau() { return U.clamp(Save.data.debloque, 1, 10); },

  /* v1.5.3 : rejouer conserve le mode 3D de la partie perdue ;
     v1.7 : rejouer conserve AUSSI le JEU ORIGINAL ;
     v1.10 : le DÉLIRE GRAPHIQUE — style désormais — se réactive de lui-même
     (restauré par demarrer) ; le lancement debug 'delire' est explicitement
     relancé comme course infinie délire pour conserver le comportement. */
  rejouer() { Jeu.demarrer(Jeu.original ? 'original' : (Jeu.delire && Jeu.infini ? 'delire' : (Jeu.infini ? 'infini' : Jeu.niveau)), undefined, Jeu.mode3d); },
  niveauSuivant() {
    if (Jeu.niveau >= 10) this.entrer('menu');
    else Jeu.demarrer(Jeu.niveau + 1, undefined, Jeu.mode3d);
  },

  /* clic souris/tactile : zone → action */
  clic(x, y) {
    const e = Jeu.etat;
    if (e === 'titre') { Au.ensure(); this.entrer('menu'); return; }
    if (e === 'joue') return;
    for (const z of this.zones) {
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
        if (z.action === 'valider') { this.focus = z.idx; this.valider(); }
        else if (z.action === 'tap') { this.focus = z.idx || 0; this.tap(); }
        /* v1.7 BESTIAIRE : flèches ◀/▶ de changement d'époque */
        else if (z.action === 'eraPrev') { this.ongBestiaire = (this.ongBestiaire + 9) % 10; Au.clic(); }
        else if (z.action === 'eraNext') { this.ongBestiaire = (this.ongBestiaire + 1) % 10; Au.clic(); }
        return;
      }
    }
  },

  fleche(dir) {
    if (Jeu.etat === 'niveaux') {
      const n = 11;
      this.focus = (this.focus + (dir > 0 ? 1 : n - 1)) % n;
      Au.clic();
    } else if (['menu', 'options', 'dinos', 'succes', 'pause', 'cheats'].includes(Jeu.etat)) {
      const n = this.nbItems();
      this.focus = (this.focus + (dir > 0 ? 1 : n - 1)) % n;
      Au.clic();
    } else if (Jeu.etat === 'obstacles') {
      /* v1.7 BESTIAIRE : ←/→ change d'époque */
      this.ongBestiaire = (this.ongBestiaire + (dir > 0 ? 1 : 9)) % 10;
      Au.clic();
    }
  },

  retour() {
    const e = Jeu.etat;
    if (e === 'joue') { Jeu.etat = 'pause'; this.focus = 0; return; }
    if (e === 'pause') { Jeu.etat = 'joue'; return; }
    if (e === 'cheats') { this.fermerCheats(); return; }   /* v1.10 */
    if (e === 'cinematique') { Jeu.quitterCine(); return; }   /* v1.10 */
    if (['menu', 'options', 'dinos', 'niveaux', 'succes', 'aide', 'obstacles'].includes(e)) this.entrer('menu');
  },

  /* ---------- v1.10 : CODES SECRETS — ouverture/fermeture ----------
     Le menu s'ouvre en frappant « cheat » au clavier (main.js tâte les
     touches) : si une partie est en cours, elle passe d'abord en PAUSE. */
  ouvrirCheats() {
    if (Jeu.etat === 'cheats') return;
    this._retourCheats = (Jeu.etat === 'joue') ? 'pause' : Jeu.etat;
    if (Jeu.etat === 'joue') Jeu.etat = 'pause';
    Jeu.etat = 'cheats';
    this.focus = 0; this.bas = false; this.maintienT = 0; this.dejaValide = false;
    Au.pouvoir();
    this.bandeau(T('CODES SECRETS : ici, on ne juge pas.'), 2.6);
  },
  fermerCheats() {
    const e = this._retourCheats || 'menu';
    if (e === 'pause') { Jeu.etat = 'pause'; this.focus = 0; Au.clic(); }
    else this.entrer(e === 'cheats' ? 'menu' : e);
  },

  /* ---------- Bandeaux & toasts ---------- */
  bandeau(txt, duree) {
    this.bandeauTxt = txt; this.bandeauT = duree || 3.6; this.bandeauTmax = this.bandeauT;
  },
  toastSucces(a) {
    this.toasts.push({ a, vie: 3.4, tmax: 3.4 });
  },

  maj(dt) {
    if (this.bandeauT > 0) this.bandeauT -= dt;
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const t = this.toasts[i];
      t.vie -= dt;
      if (t.vie <= 0) this.toasts.splice(i, 1);
    }
    this.majMaintien(dt);
  },

  /* ============================================================= */
  rendu(ctx, sansMonde) {
    const J = Jeu, W = J.W, H = J.H, s = J.s;
    this.zones.length = 0;
    this.accueilT += 1 / 60;

    /* v1.4 : le monde est rendu par la boucle principale AVANT le
       post-traitement de style, l'interface reste NETTE par-dessus. */
    if (!sansMonde) J.renduMonde();
    const e = J.etat;
    if (e === 'titre') this.rTitre(ctx, s);
    else if (e === 'menu') this.rMenu(ctx, s);
    else if (e === 'niveaux') this.rNiveaux(ctx, s);
    else if (e === 'obstacles') this.rObstacles(ctx, s);
    else if (e === 'dinos') this.rDinos(ctx, s);
    else if (e === 'options') this.rOptions(ctx, s);
    else if (e === 'succes') this.rSucces(ctx, s);
    else if (e === 'aide') this.rAide(ctx, s);
    else if (e === 'cheats') this.rCheats(ctx, s);         /* v1.10 */
    else if (e === 'cinematique') this.rCinematique(ctx, s); /* v1.10 */
    else if (e === 'intro') this.rIntro(ctx, s);
    else if (e === 'joue') this.rHUD(ctx, s);
    else if (e === 'pause') { this.rVoile(ctx); this.rPause(ctx, s); }
    else if (e === 'mort') this.rMort(ctx, s);
    else if (e === 'finNiveau') this.rFinNiveau(ctx, s);
    else if (e === 'victoire') this.rVictoire(ctx, s);

    this.rBandeau(ctx, s);
    this.rToasts(ctx, s);
  },

  panneau(ctx, x, y, w, h, alpha) {
    Art.rr(ctx, x, y, w, h, 22, `rgba(20,14,38,${alpha || .82})`, '#241D33', 4);
  },

  /* ---------- Titre ----------
     v1.15.2 (retour client) : « l'affiche de film » fait office
     d'ÉCRAN TITRE — en style PHOTO ANIMÉ, la grande affiche (le dino
     melon-lunettes face à son casting hostile) remplace le décor défilant
     derrière le logo : zoom avant très lent (effet « bande-annonce »),
     logo et consigne par-dessus. Les autres styles gardent le décor
     défilant classique (l'affiche EST une photo du style 5). */
  rTitre(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    const affiche = typeof Photos !== 'undefined' && Photos.ok && Photos.img.affiche
      && styleIdx() === 5;
    if (affiche) {
      const im = Photos.img.affiche;
      /* zoom avant très lent, en boucle sur ~75 s : de 1.18 à 1.0 puis
         retour imperceptible (breathing de générique) */
      const cyc = (J.t % 75) / 75;
      const zoom = 1.18 - .18 * (cyc < .85 ? (cyc / .85) : (1 - cyc) / .15 * 0);
      const sc = Math.max(W / im.width, H / im.height) * zoom;
      const dw = im.width * sc, dh = im.height * sc;
      ctx.drawImage(im, (W - dw) / 2 + Math.sin(J.t * .35) * 10 * s,
        (H - dh) / 2 + Math.cos(J.t * .27) * 7 * s, dw, dh);
    } else {
      ctx.fillStyle = 'rgba(18,10,34,0.35)'; ctx.fillRect(0, 0, W, H);
    }
    /* v1.15.2 : sur l'affiche, le museau du dino star occupe le haut-centre
       (retour du contrôle visuel : le logo recouvrait ses lunettes) — le
       logo remonte sur le ciel de l'affiche, la consigne descend sous le
       ventre, la vedette reste dégagée */
    const cy = affiche ? H * 0.13 : H * 0.34;
    const taille = Logo.texte(ctx, W / 2, cy, s, J.t, W);
    Logo.sousTitre(ctx, W / 2, cy + taille * 0.72, s, J.t);
    // dino qui court déjà dans le décor
    const pulse = 1 + Math.sin(J.t * 3.2) * .05;
    const yAction = affiche ? H * .80 : H * .66;
    Art.txt(ctx, T('APPUIE SUR  ESPACE'), W / 2, yAction, { police: F_LOGO, size: 46 * pulse, fill: '#FFFFFF', lw: 11 * s, contour: '#241D33', s });
    Art.txt(ctx, T('pour entrer dans la brèche temporelle'), W / 2, yAction + 48 * s, { police: F_UI, gras: true, size: 27, fill: '#FFF6E3', lw: 5 * s, contour: 'rgba(20,14,38,0.6)', s });
    Art.txt(ctx, 'v1.15.8 — ' + T('ESPACE : sauter (+ flèches en course 3D)'), W / 2, H - 40 * s, { police: F_UI, size: 22, fill: 'rgba(255,246,227,0.75)', s });
  },

  /* ---------- Élément de menu générique ---------- */
  itemMenu(ctx, s, cx, y, w, idx, label, sous, opts) {
    opts = opts || {};
    const J = Jeu, H = J.H;
    const actif = this.focus === idx && !opts.sansFocus;
    const h = (opts.h || 92) * s;
    const k = actif ? 1 + Math.sin(J.t * 6) * .006 : 1;
    const ww = w * (actif ? 1.02 : .94) * k;
    const x = cx - ww / 2;
    // fond
    Art.rr(ctx, x, y, ww, h, 20 * s, actif ? 'rgba(46,32,72,0.92)' : 'rgba(28,20,48,0.78)', actif ? J.pal.accent : '#3A2E58', actif ? 5 : 3);
    // pastèche gauche
    if (opts.pastille) {
      Art.rr(ctx, x + 14 * s, y + h / 2 - 26 * s, 52 * s, 52 * s, 14 * s, opts.pastille, null);
      Art.circ(ctx, x + 40 * s, y + h / 2, 10 * s, 'rgba(255,255,255,0.35)', null);
    }
    const tx = opts.pastille ? x + 92 * s : x + 34 * s;
    /* (v1.6.2 : plus de lw:0 — le label hérite du contour automatique du
       PHOTO ANIMÉ ; dans les autres styles, aucun contour dessiné) */
    Art.txt(ctx, label, tx, y + h / 2 - (sous ? 12 * s : 0), { police: F_LOGO, size: 34, fill: actif ? '#FFF6E3' : '#C9BEE0', align: 'left', s });
    if (sous) Art.txt(ctx, sous, tx, y + h / 2 + 22 * s, { police: F_UI, size: 21, fill: actif ? '#FFE9B8' : '#B8A8D0', align: 'left', s });
    // valeur à droite (pour les options)
    if (opts.valeur !== undefined) {
      Art.txt(ctx, opts.valeur, x + ww - 30 * s, y + h / 2, { police: F_LOGO, size: 32, fill: '#FFF6E3', align: 'right', s });
    }
    // flèche du focus
    if (actif) {
      const ax = cx - w / 2 - 44 * s;
      const bounce = Math.sin(J.t * 7) * 6 * s;
      Art.poly(ctx, [[ax + 16 * s, y + h / 2 - 12 * s], [ax + 16 * s, y + h / 2 + 12 * s], [ax - 6 * s, y + h / 2]], J.pal.accent, null);
      // barre de maintien
      if (this.bas && !this.dejaValide) {
        const p = U.clamp(this.maintienT / .42, 0, 1);
        Art.rr(ctx, x + 10 * s, y + h - 9 * s, (ww - 20 * s) * p, 6 * s, 3 * s, '#FFD23F', null);
      } else if (this.bas && this.dejaValide) {
        Art.rr(ctx, x + 10 * s, y + h - 9 * s, ww - 20 * s, 6 * s, 3 * s, '#4DE1A0', null);
      }
    }
    this.zones.push({ x, y, w: ww, h, idx, action: 'valider' });
  },

  hintBas(ctx, s) {
    const J = Jeu;
    Art.txt(ctx, T('ESPACE : choisir un item   —   ESPACE MAINTENU : valider'), J.W / 2, J.H - 36 * s, { police: F_UI, size: 21, fill: 'rgba(255,246,227,0.8)', s });
  },

  /* v1.11 : rappel PARTAGE sur l'écran de mort de la course infinie —
     la carte récapitulative (distance + style + dino) se tape en S */
  hintPartage(ctx, s) {
    const J = Jeu;
    Art.txt(ctx, T('S : carte de partage — distance + style + dino, prête pour les réseaux'), J.W / 2, J.H - 66 * s, { police: F_UI, gras: true, size: 20, fill: 'rgba(126,224,255,0.95)', lw: 4 * s, contour: 'rgba(20,14,38,0.6)', s });
  },

  rMenu(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    ctx.fillStyle = 'rgba(18,10,34,0.45)'; ctx.fillRect(0, 0, W, H);
    Art.txt(ctx, 'DINOCHRONO', W / 2, 66 * s, { police: F_LOGO, size: 52, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });
    const w = Math.min(640 * s, W * .8);
    const h = 62, gap = 9; // v1.10 : retour à 10 entrées (le DÉLIRE est dans GRAPHISMES)
    const total = 10 * (h + gap) - gap;
    const y0 = Math.max(H * .12, (H + 60 * s - total * s) / 2);
    const items = [
      [T('JOUER'), Save.data.aventureFinie ? T('Course infinie — paradoxe résolu !') : T('Tableau ') + this.prochainNiveau() + ' : ' + ERAS[this.prochainNiveau() - 1].nom, '#FF5E7E'],
      [T('COURSE 3D'), T('La même course, vue de face — flèches + saut'), '#9B7EFF'],
      [T('JEU ORIGINAL'), T('Le grand classique de 2014, sans connexion ni couleurs'), '#B8BDC4'],
      [T('TABLEAUX'), T('Choisir une époque'), '#FFB84D'],
      [T('OBSTACLES'), T('Le bestiaire illustré des 10 époques'), '#FF9E6B'],
      [T('MON DINO'), T('Adopter un compagnon (') + DINO_SKINS.length + T(' disponibles)'), peauDino().corps],
      [T('OPTIONS'), T('Vitesse, difficulté, 7 styles graphiques, résolution…'), '#7EE0FF'],
      [T('SUCCÈS'), Object.keys(Save.data.succes).length + ' / ' + ACH.length + T(' débloqués'), '#4DE1A0'],
      [T('AIDE'), T('Comment jouer (et pourquoi)'), '#C89BFF'],
      [T('QUITTER'), T('Sauvegarder et fermer le jeu'), '#FF6B6B'],
    ];
    items.forEach((it, i) => {
      this.itemMenu(ctx, s, W / 2, y0 + i * (h + gap) * s, w, i, it[0], it[1], { pastille: it[2], h });
    });
    this.hintBas(ctx, s);
  },

  /* ---------- Tableaux (niveaux) ---------- */
  rNiveaux(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    ctx.fillStyle = 'rgba(18,10,34,0.55)'; ctx.fillRect(0, 0, W, H);
    Art.txt(ctx, T('LES 10 TABLEAUX DU TEMPS'), W / 2, 80 * s, { police: F_LOGO, size: 52, fill: '#FFF6E3', lw: 10 * s, contour: '#243038', s });
    const cols = 5;
    const gapx = 18 * s, gapy = 26 * s;
    const cw = Math.min(230 * s, (W - 60 * s - (cols - 1) * gapx) / cols), ch = 150 * s;
    const gridW = cols * cw + (cols - 1) * gapx;
    const x0 = W / 2 - gridW / 2, y0 = H * .19;
    for (let i = 0; i < 10; i++) {
      const cx = x0 + (i % cols) * (cw + gapx), cy = y0 + Math.floor(i / cols) * (ch + gapy);
      const era = ERAS[i];
      const actif = this.focus === i;
      const ouvert = i + 1 <= Save.data.debloque;
      // carte
      Art.rr(ctx, cx, cy, cw, ch, 18 * s, actif ? 'rgba(46,32,72,.95)' : 'rgba(26,18,46,.85)', actif ? J.pal.accent : '#3A2E58', actif ? 5 : 3);
      // bandeau époque
      const g2 = ctx.createLinearGradient(0, cy, 0, cy + ch * .4);
      g2.addColorStop(0, era.pal.ciel[0]); g2.addColorStop(1, era.pal.ciel[1]);
      Art.rr(ctx, cx + 8 * s, cy + 8 * s, cw - 16 * s, ch * .32, 12 * s, g2, '#241D33', 2.5 * s);
      Art.circ(ctx, cx + cw - 30 * s, cy + 8 * s + ch * .16, 11 * s, era.pal.soleil, '#241D33', 1.5 * s);
      Art.txt(ctx, era.nomCourt || era.nom, cx + cw / 2 - 8 * s, cy + 8 * s + ch * .16, { police: F_UI, gras: true, size: 17, fill: '#241D33', align: 'center', s });
      Art.txt(ctx, String(i + 1), cx + cw / 2, cy + ch * .62, { police: F_LOGO, size: 46, fill: ouvert ? '#FFF6E3' : '#6E6088', s });
      const b = Save.data.best[i + 1];
      Art.txt(ctx, b ? T('Record : ') + U.fmt(b.pts) : T('Non visité'), cx + cw / 2, cy + ch - 20 * s, { police: F_UI, size: 16, fill: b ? '#FFE9B8' : '#C9BEE0', s });
      if (!ouvert) {
        ctx.globalAlpha = .92;
        Art.circ(ctx, cx + cw / 2, cy + ch * .62, 24 * s, '#3A2E58', '#241D33', 3 * s);
        Art.rr(ctx, cx + cw / 2 - 13 * s, cy + ch * .62 - 4 * s, 26 * s, 20 * s, 5 * s, '#241D33', null);
        Art.rr(ctx, cx + cw / 2 - 8 * s, cy + ch * .62 - 11 * s, 16 * s, 11 * s, 5 * s, '#241D33', null);
        Art.circ(ctx, cx + cw / 2, cy + ch * .62 + 5 * s, 3 * s, '#C9BEE0', null);
        ctx.globalAlpha = 1;
      }
      if (actif) {
        const p = this.bas && !this.dejaValide ? U.clamp(this.maintienT / .42, 0, 1) : (this.bas ? 1 : 0);
        Art.rr(ctx, cx + 10 * s, cy + ch - 7 * s, (cw - 20 * s) * p, 6 * s, 3 * s, '#FFD23F', null);
        Art.poly(ctx, [[cx + cw / 2 - 12 * s, cy - 14 * s], [cx + cw / 2 + 12 * s, cy - 14 * s], [cx + cw / 2, cy - 2 * s]], J.pal.accent, null);
      }
      this.zones.push({ x: cx, y: cy, w: cw, h: ch, idx: i, action: 'valider' });
    }
    // carte INFINI, centrée sous la grille
    {
      const i = 10;
      const cx = W / 2 - cw / 2, cy = y0 + 2 * (ch + gapy);
      const actif = this.focus === 10;
      const ouvert = Save.data.aventureFinie;
      Art.rr(ctx, cx, cy, cw, ch, 18 * s, actif ? 'rgba(46,32,72,.95)' : 'rgba(26,18,46,.85)', ouvert ? (actif ? '#FFD23F' : '#C89BFF') : '#3A2E58', actif ? 5 : 3);
      const g2 = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
      PAL_LICORNE.criniere.forEach((c, k) => g2.addColorStop(k / 4, c));
      Art.rr(ctx, cx + 8 * s, cy + 8 * s, cw - 16 * s, ch * .32, 12 * s, g2, '#241D33', 2.5 * s);
      Art.txt(ctx, T('MODE'), cx + cw / 2, cy + 8 * s + ch * .16, { police: F_UI, gras: true, size: 17, fill: '#FFFFFF', lw: 3 * s, contour: '#241D33', s });
      Art.txt(ctx, T('INFINI'), cx + cw / 2, cy + ch * .62, { police: F_LOGO, size: 40, fill: ouvert ? '#FFF6E3' : '#6E6088', s });
      Art.txt(ctx, ouvert ? T('Record : ') + U.fmt(Save.data.infiniRecord) + T(' m') : T("Fini l'aventure !"), cx + cw / 2, cy + ch - 20 * s, { police: F_UI, size: 16, fill: ouvert ? '#FFE9B8' : '#C9BEE0', s });
      if (actif) {
        const p = this.bas && !this.dejaValide ? U.clamp(this.maintienT / .42, 0, 1) : (this.bas ? 1 : 0);
        Art.rr(ctx, cx + 10 * s, cy + ch - 7 * s, (cw - 20 * s) * p, 6 * s, 3 * s, '#FFD23F', null);
      }
      this.zones.push({ x: cx, y: cy, w: cw, h: ch, idx: 10, action: 'valider' });
    }
    this.hintBas(ctx, s);
  },

  /* ---------- v1.7 : BESTIAIRE — la rubrique OBSTACLES ----------
     Chaque époque expose ses obstacles (sol, airs, population nocturne),
     chacun dessiné par SON propre peintre et accompagné de sa blague. */
  bestiaire(i) {
    const era = ERAS[i];
    const lst = [];
    (era.obstacles || []).forEach(d => lst.push({ def: d, nuit: false, air: false }));
    (era.airs || []).forEach(d => lst.push({ def: d, nuit: false, air: true }));
    (era.obstaclesNuit || []).forEach(d => lst.push({ def: d, nuit: true, air: false }));
    (era.airsNuit || []).forEach(d => lst.push({ def: d, nuit: true, air: true }));
    return lst;
  },

  rObstacles(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    ctx.fillStyle = 'rgba(18,10,34,0.62)'; ctx.fillRect(0, 0, W, H);
    const i = U.clamp(this.ongBestiaire | 0, 0, 9);
    const era = ERAS[i];
    Art.txt(ctx, T('LE BESTIAIRE DU TEMPS'), W / 2, 60 * s, { police: F_LOGO, size: 48, fill: '#FFF6E3', lw: 10 * s, contour: '#243038', s });
    // bandeau de l'époque courante + flèches ◀ ▶
    const bw = Math.min(620 * s, W * .72);
    const bx = W / 2 - bw / 2, by = 92 * s;
    Art.rr(ctx, bx, by, bw, 62 * s, 16 * s, 'rgba(46,32,72,0.92)', J.pal.accent, 4 * s);
    Art.txt(ctx, (i + 1) + ' · ' + era.nom + ' — ' + era.titre, W / 2, by + 22 * s, { police: F_UI, gras: true, size: 21, fill: '#FFF6E3', s });
    Art.txt(ctx, era.sous, W / 2, by + 44 * s, { police: F_UI, size: 15, fill: '#B8A8D0', s });
    const flecheOng = (ax, dir) => {
      Art.poly(ctx, [[ax - dir * 15 * s, by + 18 * s], [ax - dir * 15 * s, by + 44 * s], [ax + dir * 9 * s, by + 31 * s]], '#FFE9B8', '#241D33', 2.5 * s);
      this.zones.push({ x: ax - 34 * s, y: by, w: 68 * s, h: 62 * s, idx: 0, action: dir < 0 ? 'eraPrev' : 'eraNext' });
    };
    flecheOng(bx + 46 * s, -1);
    flecheOng(bx + bw - 46 * s, 1);
    // cartes 2 colonnes — v1.7 : grille élargie (900 unités) pour laisser
    // respirer nom + blague, vignettes et badges
    const lst = this.bestiaire(i);
    const w = Math.min(900 * s, W * .94);
    const cw = w / 2 - 10 * s, ch = 100 * s, gap = 12 * s;
    const x0 = W / 2 - w / 2, y0 = 170 * s;
    lst.forEach((en, j) => {
      const cx = x0 + (j % 2) * (cw + 20 * s), cy = y0 + Math.floor(j / 2) * (ch + gap);
      const def = en.def;
      Art.rr(ctx, cx, cy, cw, ch, 14 * s, en.nuit ? 'rgba(26,22,50,0.92)' : 'rgba(26,18,46,0.85)', en.nuit ? '#6E5AC8' : '#3A2E58', 3);
      // vignette : peintre de l'obstacle, mis à l'échelle par ctx.scale —
      // tout suit uniformément (enseignes comprises), filet de sécurité inclus
      const fn = EraArt.dessine[def.k];
      const k = Math.min(76 / def.w, 54 / def.h);
      ctx.save();
      ctx.translate(cx + 58 * s, cy + ch - 15 * s);
      /* v1.8 : même orientation qu'en jeu — les profils regardent le dino */
      const flip = EraArt.profilDroite && EraArt.profilDroite.has(def.k);
      ctx.scale(flip ? -k : k, k);
      try {
        if (fn) fn(ctx, def, era.pal, s, J.t);
        else Art.rr(ctx, -14 * s, -28 * s, 28 * s, 28 * s, 6 * s, era.pal.accent, '#241D33', 3 * s);
      } catch (e) {
        Art.rr(ctx, -14 * s, -28 * s, 28 * s, 28 * s, 6 * s, era.pal.accent, '#241D33', 3 * s);
      }
      ctx.restore();
      // badges NUIT / AIR — coin haut-droit, le nom rétrécit pour les éviter
      let bx2 = cx + cw - 10 * s;
      if (en.nuit) {
        Art.rr(ctx, bx2 - 56 * s, cy + 8 * s, 50 * s, 22 * s, 6 * s, '#6E5AC8', null);
        Art.txt(ctx, T('NUIT'), bx2 - 31 * s, cy + 19 * s, { police: F_UI, gras: true, size: 12, fill: '#FFFFFF', s });
        bx2 -= 62 * s;
      }
      if (en.air) {
        Art.rr(ctx, bx2 - 44 * s, cy + 8 * s, 38 * s, 22 * s, 6 * s, '#3D8FDF', null);
        Art.txt(ctx, T('AIR'), bx2 - 25 * s, cy + 19 * s, { police: F_UI, gras: true, size: 12, fill: '#FFFFFF', s });
        bx2 -= 50 * s;
      }
      // nom (rétréci puis tronqué si vraiment long) + blague (2 lignes max)
      const maxNom = (bx2 - 8 * s) - (cx + 108 * s);
      let nfs = 19;
      while (nfs > 12 && Art.mesure(ctx, def.nom, nfs, s, true, F_UI) > maxNom) nfs--;
      let nom = def.nom;
      if (Art.mesure(ctx, nom, nfs, s, true, F_UI) > maxNom) nom = nom.slice(0, Math.max(10, nom.length - 2)) + '…';
      Art.txt(ctx, nom, cx + 108 * s, cy + 26 * s, { police: F_UI, gras: true, size: nfs, fill: '#FFF6E3', align: 'left', s });
      const maxW = cw - 122 * s;
      let fs = 15;
      while (fs > 10 && Art.mesure(ctx, def.blague, fs, s, true, F_UI) > maxW * 2.1) fs--;
      const mots = def.blague.split(' ');
      let l1 = '';
      for (const m of mots) {
        const essai = (l1 + ' ' + m).trim();
        if (Art.mesure(ctx, essai, fs, s, true, F_UI) > maxW) break;
        l1 = essai;
      }
      const reste = def.blague.slice(l1.length).trim();
      Art.txt(ctx, l1, cx + 108 * s, cy + 54 * s, { police: F_UI, gras: true, size: fs, fill: '#B8A8D0', align: 'left', s });
      if (reste) Art.txt(ctx, reste.slice(0, 60), cx + 108 * s, cy + 74 * s, { police: F_UI, gras: true, size: fs, fill: '#B8A8D0', align: 'left', s });
    });
    // RETOUR + aide de navigation
    const rows = Math.ceil(lst.length / 2);
    this.itemMenu(ctx, s, W / 2, Math.min(y0 + rows * (ch + gap) + 10 * s, H - 60 * s), 430 * s, 0, T('RETOUR'), '', { h: 54 });
    Art.txt(ctx, T("ESPACE : époque suivante   —   ←/→ : changer d'époque"), W / 2, H - 22 * s, { police: F_UI, size: 17, fill: 'rgba(255,246,227,0.7)', s });
  },

  /* ---------- Choix du dinosaure ---------- */
  rDinos(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    ctx.fillStyle = 'rgba(18,10,34,0.55)'; ctx.fillRect(0, 0, W, H);
    Art.txt(ctx, T('ADOPTE TON DINO'), W / 2, 78 * s, { police: F_LOGO, size: 54, fill: '#FFF6E3', lw: 10 * s, contour: '#243038', s });
    const cols = 3;
    const gapx = 22 * s, gapy = 16 * s;
    const cw = Math.min(258 * s, (W - 60 * s - (cols - 1) * gapx) / cols), ch = 196 * s;
    const gridW = cols * cw + (cols - 1) * gapx;
    const x0 = W / 2 - gridW / 2, y0 = H * .185;
    const choisi = U.clamp(Save.data.dino | 0, 0, DINO_SKINS.length - 1);
    for (let i = 0; i < DINO_SKINS.length; i++) {
      const dk = DINO_SKINS[i];
      const cx = x0 + (i % cols) * (cw + gapx), cy = y0 + Math.floor(i / cols) * (ch + gapy);
      const actif = this.focus === i;
      const k = actif ? 1 + Math.sin(J.t * 6) * .008 : 1;
      const cwA = cw * k, chA = ch * k;
      const cxA = cx - (cwA - cw) / 2, cyA = cy - (chA - ch) / 2;
      // carte
      Art.rr(ctx, cxA, cyA, cwA, chA, 18 * s, actif ? 'rgba(46,32,72,.95)' : 'rgba(26,18,46,.85)',
        i === choisi ? '#FFD23F' : (actif ? J.pal.accent : '#3A2E58'), i === choisi ? 4.5 : (actif ? 5 : 3));
      // petit sol dans la carte
      Art.rr(ctx, cxA + 18 * s, cyA + chA - 46 * s, cwA - 36 * s, 8 * s, 4 * s, U.hexA(dk.corps, .35), null);
      // dino qui court sur place
      /* v1.6.2 PHOTO ANIMÉ : l'« acteur filmé » teinté par la peau du dino —
         en jeu comme au menu, c'est le MÊME jouet T-Rex (avant, le menu
         montrait le dino vectoriel alors que le jeu jouait la photo).
         v1.10 : lecture normalisée (le DÉLIRE GRAPHIQUE rend en cartoon). */
      ctx.save();
      ctx.translate(cxA + cwA / 2, cyA + chA - 44 * s);
      ctx.scale(.78, .78);
      if (styleIdx() === 5 && typeof Photos !== 'undefined' && Photos.ok) {
        /* v1.13 : chaque ESPÈCE a sa marionnette photo — le menu montre
           le vrai jouet du joueur (repli vectoriel intégré au routeur) */
        Photos.dinoDessine(ctx, s, { t: J.t, auSol: true, phase: J.t * 9 + i * 1.3, skin: dk,
          tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau });   /* v1.15.1 : le menu montre les codes déco */
      } else {
        Char.draw(ctx, s, { t: J.t, auSol: true, phase: J.t * 9 + i * 1.3, skin: dk,
          tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau });
      }
      ctx.restore();
      // nom
      Art.txt(ctx, dk.nom, cxA + cwA / 2, cyA + chA - 22 * s, { police: F_LOGO, size: 25, fill: actif ? '#FFF6E3' : '#C9BEE0', s });
      // étoile du dino choisi
      if (i === choisi) Art.star(ctx, cxA + cwA - 22 * s, cyA + 22 * s, 12 * s, J.t * 1.5, '#FFD23F', '#8A6A00', 2 * s);
      this.zones.push({ x: cx, y: cy, w: cw, h: ch, idx: i, action: 'valider' });
    }
    // description du dino affiché (ou bouton RETOUR)
    const sousY = y0 + 2 * (ch + gapy) + 26 * s;
    if (this.focus < DINO_SKINS.length) {
      const dk = DINO_SKINS[this.focus];
      Art.txt(ctx, dk.sous, W / 2, sousY, { police: F_UI, gras: true, size: 23, fill: '#FFE9B8', lw: 4.5 * s, contour: 'rgba(20,14,38,0.6)', s });
    }
    this.itemMenu(ctx, s, W / 2, sousY + 30 * s, Math.min(430 * s, W * .6), DINO_SKINS.length, T('RETOUR'), '', { h: 62 });
    this.hintBas(ctx, s);
  },

  /* ---------- Options ---------- */
  rOptions(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    const o = Save.data.opts;
    ctx.fillStyle = 'rgba(18,10,34,0.5)'; ctx.fillRect(0, 0, W, H);
    Art.txt(ctx, T('OPTIONS'), W / 2, 62 * s, { police: F_LOGO, size: 52, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });
    /* v1.15 : retour à 11 entrées — les VOIX DICTÉES (v1.14) sont
       retirées (retour client : « enlève les voix, finalement ce n'est
       pas terrible ») — rangées resserrées */
    const w = Math.min(700 * s, W * .84);
    const y0 = H * .148, h = 64 * s, gap = 8 * s;
    const vitesseTxt = 'x' + U.fmt1(o.vitesse) + (o.vitesse <= 0.8 ? T('  balade') : o.vitesse >= 1.3 ? T('  turbo !') : '');
    const d = DIFFICULTES[U.clamp(o.difficulte | 0, 0, DIFFICULTES.length - 1)];
    const cy = CYCLES[U.clamp(o.cycle | 0, 0, CYCLES.length - 1)];
    const st = STYLES[U.clamp(o.style | 0, 0, STYLES.length - 1)];
    const rr = resOpt();
    const langueTxt = (o.langue === 'en') ? T('ENGLISH') : T('FRANÇAIS');
    this.itemMenu(ctx, s, W / 2, y0, w, 0, T('VITESSE DE DÉFILEMENT'), T('La vitesse du monde sous les pattes'), { valeur: vitesseTxt, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + (h + gap), w, 1, T('ACCÉLÉRATION PROGRESSIVE'), T("Comme le jeu original : ça s'emballe en courant"), { valeur: o.accel ? T('Oui') : T('Non'), h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 2 * (h + gap), w, 2, T('DIFFICULTÉ'), T('Espacement des obstacles (maintiens pour régler)'), { valeur: d.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 3 * (h + gap), w, 3, T('CYCLE JOUR/NUIT'), T('La nuit tombe en douceur — et change les obstacles'), { valeur: cy.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 4 * (h + gap), w, 4, T('GRAPHISMES'), T('7 styles : cartoon, pixel, réalisme, photo, enfant, photo animé, délire graphique'), { valeur: st.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 5 * (h + gap), w, 5, T('RÉSOLUTION'), T('Auto / 1080p / 720p / 540p — à baisser si ça rame'), { valeur: rr.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 6 * (h + gap), w, 6, T('VOLUME'), T('Musique et effets (maintiens pour régler)'), { valeur: o.volume + '/10', h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 7 * (h + gap), w, 7, T('LANGUE'), T('Le jeu parle français ou anglais'), { valeur: langueTxt, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 8 * (h + gap), w, 8, T('PLEIN ÉCRAN'), T('Immersion maximale'), { valeur: o.plein ? T('Oui') : T('Non'), h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 9 * (h + gap), w, 9, T('AMNÉSIE TEMPORELLE'), T('Effacer records, pièces et succès'), { pastille: '#FF5E7E', h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 10 * (h + gap), w, 10, T('RETOUR'), '', { h: 64 });
    this.hintBas(ctx, s);
  },

  /* ---------- Succès ---------- */
  rSucces(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    ctx.fillStyle = 'rgba(18,10,34,0.6)'; ctx.fillRect(0, 0, W, H);
    Art.txt(ctx, T('SUCCÈS'), W / 2, 86 * s, { police: F_LOGO, size: 58, fill: '#FFD23F', lw: 12 * s, contour: '#243038', s });
    const w = Math.min(720 * s, W * .86);
    const rows = Math.ceil(ACH.length / 2), cols2 = 2;
    const cw = w / 2 - 10 * s, ch = 86 * s;
    const x0 = W / 2 - w / 2, y0 = H * .15;
    for (let i = 0; i < ACH.length; i++) {
      const a = ACH[i];
      const seul = i === ACH.length - 1 && ACH.length % 2 === 1;
      const cx = seul ? W / 2 - cw / 2 : x0 + (i % cols2) * (cw + 20 * s);
      const cy = y0 + Math.floor(i / cols2) * (ch + 12 * s);
      const actif = this.focus === i;
      const eu = !!Save.data.succes[a.id];
      Art.rr(ctx, cx, cy, cw, ch, 14 * s, actif ? 'rgba(46,32,72,.95)' : 'rgba(26,18,46,.8)', actif ? J.pal.accent : '#3A2E58', actif ? 4 : 2.5);
      Art.circ(ctx, cx + 36 * s, cy + ch / 2, 24 * s, eu ? '#4DE1A0' : '#3A2E58', eu ? '#1E7A4A' : '#241D33', 3 * s);
      if (eu) Art.poly(ctx, [[cx + 26 * s, cy + ch / 2], [cx + 34 * s, cy + ch / 2 + 9 * s], [cx + 48 * s, cy + ch / 2 - 10 * s]], '#1E4A2E', null, 5 * s);
      else Art.txt(ctx, '?', cx + 36 * s, cy + ch / 2 + 1, { police: F_LOGO, size: 28, fill: '#6E6088', s });
      Art.txt(ctx, eu ? a.nom : T('???'), cx + 72 * s, cy + ch / 2 - 13 * s, { police: F_UI, gras: true, size: 23, fill: eu ? '#FFF6E3' : '#8E80A8', align: 'left', s });
      Art.txt(ctx, eu ? a.sous : T('Succès mystérieux'), cx + 72 * s, cy + ch / 2 + 16 * s, { police: F_UI, size: 18, fill: '#8E80A8', align: 'left', s });
      if (actif) Art.rr(ctx, cx + 6 * s, cy + ch - 6 * s, cw - 12 * s, 4 * s, 2 * s, '#FFD23F', null);
    }
    this.itemMenu(ctx, s, W / 2, y0 + rows * (ch + 12 * s) + 30 * s, w, ACH.length, T('RETOUR'), '', {});
    this.hintBas(ctx, s);
  },

  /* ---------- Aide ---------- */
  rAide(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    ctx.fillStyle = 'rgba(18,10,34,0.6)'; ctx.fillRect(0, 0, W, H);
    Art.txt(ctx, T('COMMENT JOUER'), W / 2, 80 * s, { police: F_LOGO, size: 54, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });
    const w = Math.min(780 * s, W * .9), x = W / 2 - w / 2, y = H * .13;
    const hPan = H * .73;
    this.panneau(ctx, x, y, w, hPan, .8);
    const dy = 44 * s;
    let yy = y + 42 * s;
    const ligne = (t, taille, couleur, gras, tx) => {
      Art.txt(ctx, t, tx === undefined ? W / 2 : tx, yy, { police: F_UI, gras: gras !== false, size: taille, fill: couleur, s, align: tx === undefined ? 'center' : 'left' });
      yy += dy;
    };
    ligne(T('ESPACE : sauter — COURT = petit bond, LONG = grand saut'), 22, '#FFD23F');
    ligne(T("Un seul contrôle. Les obstacles volants du haut : ne saute pas !"), 23, '#FFF6E3');
    ligne(T('P : pause — Échap : menu (bonus, pas obligatoire)'), 23, '#FFF6E3');
    ligne(T('COURSE 3D : flèches ←/→ = esquiver, V = caméra 1re/3e pers.'), 21, '#C9BEE0', false);
    ligne(T('AILES/LICORNE en 3D : ESPACE fait battre des ailes !'), 21, '#C9BEE0', false);
    ligne(T('JEU ORIGINAL (menu) : le classique de 2014, monochrome et sans pitié'), 21, '#C9BEE0', false);
    ligne(T('DÉLIRE GRAPHIQUE (OPTIONS → GRAPHISMES) : les palettes changent le style — partout, même en 3D'), 21, '#C9BEE0', false);
    ligne(T('COURSE INFINIE : un tour complet des époques ouvre le PORTAIL DE FIN et sa cinématique'), 21, '#C9BEE0', false);
    ligne(T('MON DINO : 6 compagnons à adopter (menu principal)'), 21, '#C9BEE0', false);
    ligne(T('OPTIONS : la DIFFICULTÉ espace plus ou moins les obstacles'), 21, '#C9BEE0', false);
    ligne(T('RÉSOLUTION (OPTIONS) : baisse-la si ta machine peine — gain de fluidité'), 21, '#C9BEE0', false);
    ligne(T('QUITTER : depuis le menu principal (plus besoin d\'Alt+F4)'), 21, '#C9BEE0', false);
    yy += 8 * s;
    ligne(T('LES ITEMS BONUS'), 28, '#7EE0FF');
    const items = [['piece', T('Pièce : +50 points')], ['ailes', T('Ailes : vole avec ESPACE (8 s)')], ['feu', T('Feu : crache des boules de feu (8 s)')],
    ['cornes', T('Cornes : fonce et brise les obstacles (8 s)')], ['licorne', T('Licorne : vol + invincible + pièces aimantées (10 s)')], ['sablier', T('Sablier : le temps fait une sieste (6 s)')],
    ['palette', T('Palette : change le style graphique (mode DÉLIRE GRAPHIQUE)')]];
    items.forEach(([k, t]) => {
      ctx.save(); ctx.translate(W / 2 - 200 * s, yy); ctx.scale(.5, .5);
      ItemsArt.icone(ctx, k, s, J.t); ctx.restore();
      Art.txt(ctx, t, W / 2 - 160 * s, yy, { police: F_UI, size: 22, fill: '#FFF6E3', align: 'left', s });
      yy += 40 * s;
    });
    yy += 6 * s;
    ligne(T('Avance d\'époque en époque jusqu\'au Royaume des Licornes,'), 21, '#C9BEE0', false);
    ligne(T('puis défie la Course Infinie. Anachronismes garantis.'), 21, '#C9BEE0', false);
    ligne(T('Polices : Luckiest Guy & Baloo 2 (OFL, Google Fonts)'), 18, '#9E90B8', false);
    this.itemMenu(ctx, s, W / 2, Math.min(y + hPan + 16 * s, H - 70 * s), 420 * s, 0, T('RETOUR'), '', {});
  },

  /* ---------- Intro de niveau ----------
     v1.15.1 (instruction 1.txt) : AFFICHE DE FILM — en style PHOTO ANIMÉ,
     l'intro ouvre sur la grande affiche (assets/photos/affiche.png) : le
     dino melon-lunettes face à son casting hostile. Zoom avant léger,
     logo du jeu par-dessus, cartouche du tableau qui monte du bas.
     Les autres styles gardent l'intro classique (le monde dessiné reste
     dessiné ; l'affiche EST une photo du style 5). */
  rIntro(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    if (typeof Photos !== 'undefined' && Photos.ok && Photos.img.affiche
      && styleIdx() === 5 && !J.original) {
      const t = J.introT;
      const k = U.clamp(t * 1.4, 0, 1);                      // entrée
      const sort = U.clamp((2.7 - t) / .45, 0, 1);           // sortie en fondu
      const im = Photos.img.affiche;
      ctx.save();
      ctx.globalAlpha = sort * U.clamp(k * 2.5, 0, 1);
      /* zoom avant 1.14 → 1.0 : l'affiche « s'avance » vers le spectateur */
      const zoom = 1.14 - .14 * U.clamp(t / 2.7, 0, 1);
      const sc = Math.max(W / im.width, H / im.height) * zoom;
      const dw = im.width * sc, dh = im.height * sc;
      ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2 + Math.sin(t * .8) * 6 * s, dw, dh);
      /* bandes de pellicule haut/bas — façon bande-annonce */
      ctx.fillStyle = 'rgba(8,10,28,0.5)';
      ctx.fillRect(0, 0, W, H * .07);
      ctx.fillRect(0, H * .93, W, H * .07);
      /* LE TITRE, énorme, en haut — comme sur une vraie affiche */
      const taille = Logo.texte(ctx, W / 2, H * .17, s * .92, J.t, W);
      Logo.sousTitre(ctx, W / 2, H * .17 + taille * .62, s * .8, J.t);
      /* cartouche du tableau : glisse du bas */
      const montee = U.back(U.clamp((t - .45) * 1.6, 0, 1));
      const cy = H - 20 * s - montee * 118 * s;
      const w = Math.min(720 * s, W * .86);
      ctx.save();
      ctx.translate(W / 2, cy);
      ctx.globalAlpha = sort * U.clamp((t - .4) * 3, 0, 1);
      this.panneau(ctx, -w / 2, -96 * s, w, 118 * s, .88);
      if (J.infini) {
        Art.txt(ctx, J.mode3d ? T('COURSE INFINIE 3D') : T('COURSE INFINIE'), 0, -62 * s, { police: F_LOGO, size: 44, fill: '#FFD23F', lw: 9 * s, contour: '#243038', s });
        Art.txt(ctx, J.mode3d ? T('Les époques défilent vers toi. Bonne chance.') : T('Les époques s\'enchaînent. Bonne chance.'), 0, -16 * s, { police: F_UI, size: 24, fill: '#FFF6E3', s });
      } else {
        Art.txt(ctx, J.mode3d ? T('COURSE 3D — TABLEAU ') + J.niveau + T(' / 10') : T('TABLEAU ') + J.niveau + T(' / 10'), 0, -74 * s, { police: F_UI, gras: true, size: 26, fill: '#FFE9B8', s });
        Art.txt(ctx, J.era.nom, 0, -40 * s, { police: F_LOGO, size: 44, fill: '#FFF6E3', lw: 10 * s, contour: '#243038', s });
        Art.txt(ctx, T('Objectif : ') + U.fmt(J.cible) + T(' m'), 0, -2 * s, { police: F_UI, gras: true, size: 26, fill: J.pal.accent, s });
      }
      Art.txt(ctx, J.mode3d ? T('ESPACE : sauter — ←/→ : esquiver — V : caméra') : T('ESPACE pour commencer plus vite'), 0, 34 * s, { police: F_UI, size: 19, fill: '#C9BEE0', s });
      ctx.restore();
      ctx.restore();
      return;
    }
    const k = U.clamp(J.introT * 1.8, 0, 1);
    const ease = U.back(k);
    const cx = W / 2, cy = H * .42;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(ease, ease);
    ctx.globalAlpha = U.clamp((2.7 - J.introT) / .5, 0, 1) * U.clamp(k * 2, 0, 1);
    const w = Math.min(760 * s, W * .9);
    this.panneau(ctx, -w / 2, -170 * s, w, 340 * s, .9);
    if (J.original) {
      Art.txt(ctx, T('JEU ORIGINAL'), 0, -118 * s, { police: F_LOGO, size: 54, fill: '#FFF6E3', lw: 10 * s, contour: '#243038', s });
      Art.txt(ctx, T('Le grand classique de 2014, sans connexion ni couleurs'), 0, -46 * s, { police: F_UI, size: 26, fill: '#FFF6E3', s });
      Art.txt(ctx, 'HI  ' + U.fmt(J.recordPts), 0, 16 * s, { police: F_UI, gras: true, size: 30, fill: '#C9BEE0', s });
      Art.txt(ctx, T('ESPACE pour commencer plus vite'), 0, 96 * s, { police: F_UI, size: 20, fill: '#8E80A8', s });
    } else if (J.infini) {
      Art.txt(ctx, J.mode3d ? T('COURSE INFINIE 3D') : T('COURSE INFINIE'), 0, -110 * s, { police: F_LOGO, size: 56, fill: '#FFD23F', lw: 10 * s, contour: '#243038', s });
      Art.txt(ctx, J.mode3d ? T('Les époques défilent vers toi. Bonne chance.') : T('Les époques s\'enchaînent. Bonne chance.'), 0, -40 * s, { police: F_UI, size: 26, fill: '#FFF6E3', s });
    } else {
      Art.txt(ctx, J.mode3d ? T('COURSE 3D — TABLEAU ') + J.niveau + T(' / 10') : T('TABLEAU ') + J.niveau + T(' / 10'), 0, -120 * s, { police: F_UI, gras: true, size: 30, fill: '#FFE9B8', s });
      Art.txt(ctx, J.era.nom, 0, -58 * s, { police: F_LOGO, size: 62, fill: '#FFF6E3', lw: 12 * s, contour: '#243038', s });
      Art.txt(ctx, J.era.titre + ' — ' + J.era.sous, 0, 6 * s, { police: F_UI, size: 26, fill: '#C9BEE0', s });
      Art.txt(ctx, T('Objectif : ') + U.fmt(J.cible) + T(' m'), 0, 64 * s, { police: F_UI, gras: true, size: 28, fill: J.pal.accent, s });
      Art.txt(ctx, J.mode3d ? T('ESPACE : sauter — ←/→ : esquiver — V : caméra') : T('ESPACE pour commencer plus vite'), 0, 120 * s, { police: F_UI, size: 20, fill: '#8E80A8', s });
    }
    ctx.restore();
  },

  /* ---------- HUD ---------- */
  rHUD(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    /* v1.15.7 — JEU ORIGINAL : LE HUD DU CLASSIQUE — le score et le record
       « HI 00000 00000 » en POLICE PIXEL, en haut à droite, comme en 2014.
       Plus aucun habillage Dinochrono (POINTS/DISTANCE/pièces/indicateur
       de cycle) : le classique n'affichait que ça. Peint par ORIG2014 sur
       le calque net, dans l'encre du classique (sombre le jour, clair la
       nuit — l'inversion l'atteint comme au bon vieux temps). */
    if (J.original && typeof ORIG2014 !== 'undefined' && ORIG2014.hud) {
      ORIG2014.hud(ctx, s);
      return;
    }
    // points (gauche)
    Art.txt(ctx, T('POINTS'), 30 * s, 34 * s, { police: F_UI, gras: true, size: 19, fill: 'rgba(255,246,227,0.9)', lw: 4 * s, contour: 'rgba(20,14,38,0.65)', align: 'left', s });
    Art.txt(ctx, U.fmt(J.pts), 30 * s, 74 * s, { police: F_LOGO, size: 50, fill: '#FFF6E3', lw: 9 * s, contour: '#243038', align: 'left', s });
    // pièces
    ctx.save(); ctx.translate(46 * s, 122 * s); ctx.scale(.62, .62); ItemsArt.icone(ctx, 'piece', s, J.t); ctx.restore();
    Art.txt(ctx, String(Save.data.pieces), 74 * s, 122 * s, { police: F_UI, gras: true, size: 28, fill: '#FFD23F', lw: 5 * s, contour: 'rgba(20,14,38,0.6)', align: 'left', s });
    // pouvoir actif
    if (J.pouvoir) {
      const it = ITEMS[J.pouvoir.type];
      const p = J.pouvoir.t / J.pouvoir.tmax;
      const y = 168 * s;
      Art.rr(ctx, 28 * s, y - 24 * s, 290 * s, 48 * s, 13 * s, 'rgba(20,14,38,0.8)', it.couleur, 3 * s);
      Art.rr(ctx, 28 * s, y + 16 * s, 290 * s * p, 8 * s, 4 * s, it.couleur, null);
      ctx.save(); ctx.translate(58 * s, y - 1 * s); ctx.scale(.44, .44); ItemsArt.icone(ctx, J.pouvoir.type, s, J.t); ctx.restore();
      Art.txt(ctx, it.nom, 84 * s, y - 3 * s, { police: F_UI, gras: true, size: 22, fill: '#FFF6E3', align: 'left', lw: 4 * s, contour: 'rgba(20,14,38,0.5)', s });
    }
    // tableau + progression
    const milieu = W / 2;
    Art.txt(ctx, J.original ? T('JEU ORIGINAL') : (J.delire ? (J.infini ? T('DÉLIRE GRAPHIQUE') : T('DÉLIRE — TABLEAU ') + J.niveau) : (J.infini ? T('COURSE INFINIE') : T('TABLEAU ') + J.niveau + ' - ' + J.era.nom)), milieu, 42 * s, { police: F_UI, gras: true, size: 25, fill: '#FFF6E3', lw: 6 * s, contour: '#243038', s });
    /* v1.9 : DÉLIRE — le style courant + les palettes ramassées, en clair */
    if (J.delire) {
      const stTxt = T('STYLE : ') + styleOpt().court + '  ×  ' + (J.palettesRun || 0);
      Art.txt(ctx, stTxt, W - 30 * s, 196 * s, { police: F_UI, gras: true, size: 22, fill: '#FF7AD9', lw: 4.5 * s, contour: 'rgba(20,14,38,0.6)', align: 'right', s });
    }
    /* v1.10 : CODES SECRETS actifs → pastille TRICHE (records suspendus) */
    if (typeof CHEATS !== 'undefined' && CHEATS.triche()) {
      Art.rr(ctx, milieu - 92 * s, 92 * s, 184 * s, 38 * s, 10 * s, 'rgba(255,90,110,0.92)', '#FFD23F', 3 * s);
      Art.txt(ctx, T('TRICHE'), milieu, 111 * s, { police: F_LOGO, size: 22, fill: '#FFFFFF', lw: 4 * s, contour: '#7A2030', s });
    }
    if (!J.infini && !J.original) {
      const bw = Math.min(430 * s, W * .4);
      const k = U.clamp(J.dist / J.cible, 0, 1);
      Art.rr(ctx, milieu - bw / 2, 62 * s, bw, 15 * s, 7.5 * s, 'rgba(20,14,38,0.7)', '#241D33', 2.5 * s);
      Art.rr(ctx, milieu - bw / 2 + 2 * s, 64 * s, (bw - 4 * s) * k, 11 * s, 5.5 * s, J.pal.accent, null);
      Art.circ(ctx, milieu - bw / 2 + (bw - 4 * s) * k, 69.5 * s, 11 * s, '#FFF6E3', '#241D33', 3 * s);
    }
    // distance + record (droite)
    Art.txt(ctx, T('DISTANCE'), W - 30 * s, 34 * s, { police: F_UI, gras: true, size: 19, fill: 'rgba(255,246,227,0.9)', lw: 4 * s, contour: 'rgba(20,14,38,0.65)', align: 'right', s });
    Art.txt(ctx, U.fmt(J.dist) + T(' m'), W - 30 * s, 74 * s, { police: F_LOGO, size: 42, fill: '#FFE9B8', lw: 8 * s, contour: '#243038', align: 'right', s });
    const rec = J.original ? 'HI  ' + U.fmt(Math.max(J.recordPts, Save.data.originalRecord || 0))
      : J.infini ? T('Record : ') + U.fmt(Save.data.infiniRecord) + T(' m') : T('Record : ') + U.fmt(J.recordPts) + T(' pts');
    Art.txt(ctx, rec, W - 30 * s, 120 * s, { police: F_UI, gras: true, size: 22, fill: 'rgba(255,246,227,0.95)', lw: 4.5 * s, contour: 'rgba(20,14,38,0.6)', align: 'right', s });
    // vitesse + difficulté + style + vue en bas à droite
    const dTxt = T('Vitesse ×') + U.fmt1(Save.data.opts.vitesse) + ((Save.data.opts.accel || J.original) && J.vFact ? '  ·  ' + T('accél. ×') + U.fmt1(J.vFact) : '') + '  ·  ' + difficulte().nom + '  ·  ' + styleOpt().court
      + (J.mode3d && typeof M3D !== 'undefined' ? '  ·  ' + (M3D.vue ? T('vue 1re pers.') : T('vue 3e pers.')) : '');
    Art.txt(ctx, dTxt, W - 26 * s, H - 34 * s, { police: F_UI, gras: true, size: 21, fill: 'rgba(255,246,227,0.9)', lw: 4 * s, contour: 'rgba(20,14,38,0.55)', align: 'right', s });
    // indicateur cycle jour/nuit (en haut à droite, sous le record)
    {
      const n = J.nuit, ix = W - 52 * s, iy = 158 * s, ir = 15 * s;
      // badge sombre : distingue l'indicateur HUD d'un astre du décor
      ctx.fillStyle = 'rgba(20,14,38,0.55)';
      ctx.beginPath(); ctx.arc(ix, iy, ir + 8 * s, 0, Math.PI * 2); ctx.fill();
      if (n < .97) {
        ctx.save(); ctx.globalAlpha = 1 - n;
        Art.glow(ctx, ix, iy, ir * 2.2, '#FFD23F', .5);
        Art.circ(ctx, ix, iy, ir, '#FFD23F', null);
        ctx.restore();
      }
      if (n > .03) {
        ctx.save(); ctx.globalAlpha = n;
        Art.circ(ctx, ix, iy, ir, '#E6ECFC', null);
        Art.circ(ctx, ix - ir * .3, iy - ir * .2, ir * .24, '#C9D4EE', null);
        ctx.restore();
      }
      // arc de progression du cycle autour de l'indicateur
      if (cycleOpt() === CYCLES[0] && n > .01 && n < .99) {
        const k = J.cycleT % 96 / 96;
        ctx.beginPath();
        ctx.arc(ix, iy, ir + 7 * s, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,246,227,0.55)'; ctx.lineWidth = 3 * s; ctx.stroke();
      }
    }
    // astuce pause / contrôles 3D
    if (J.mode3d) {
      if (J.dist < 360) Art.txt(ctx, T('←/→ : esquiver — V : caméra — P : pause'), 26 * s, H - 34 * s, { police: F_UI, gras: true, size: 21, fill: 'rgba(255,246,227,0.9)', lw: 4 * s, contour: 'rgba(20,14,38,0.55)', align: 'left', s });
    } else {
      if (J.dist < 260) Art.txt(ctx, T('P : pause'), 26 * s, H - 34 * s, { police: F_UI, gras: true, size: 21, fill: 'rgba(255,246,227,0.9)', lw: 4 * s, contour: 'rgba(20,14,38,0.55)', align: 'left', s });
    }
  },

  rVoile(ctx) {
    ctx.fillStyle = 'rgba(12,8,26,0.6)';
    ctx.fillRect(0, 0, Jeu.W, Jeu.H);
  },

  /* ---------- Pause ---------- */
  rPause(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    Art.txt(ctx, T('PAUSE TEMPORELLE'), W / 2, H * .22, { police: F_LOGO, size: 56, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });
    Art.txt(ctx, T("(le temps attend. il a l'habitude.)"), W / 2, H * .22 + 54 * s, { police: F_UI, size: 23, fill: '#C9BEE0', s });
    const w = Math.min(520 * s, W * .8);
    const y0 = H * .36, h = 92 * s, gap = 18 * s;
    this.itemMenu(ctx, s, W / 2, y0, w, 0, T('REPRENDRE'), T("On continue l'aventure"), { pastille: '#4DE1A0' });
    this.itemMenu(ctx, s, W / 2, y0 + h + gap, w, 1, T('RECOMMENCER'), J.infini ? T('Nouvelle course infinie') : T('Rejouer le tableau ') + J.niveau, { pastille: '#FFB84D' });
    this.itemMenu(ctx, s, W / 2, y0 + 2 * (h + gap), w, 2, T('MENU'), T('Retour au grand menu'), { pastille: '#FF5E7E' });
    this.hintBas(ctx, s);
  },

  /* ---------- Cartes de fin ---------- */
  carte(ctx, s, titre, sousTitre, lignes, actions) {
    const J = Jeu, W = J.W, H = J.H;
    const w = Math.min(780 * s, W * .92), h = 480 * s;
    const x = W / 2 - w / 2, y = H / 2 - h / 2;
    const pop = U.back(U.clamp((J.carteT || 0) * 1.4, 0, 1));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(pop, pop); ctx.translate(-W / 2, -H / 2);
    this.panneau(ctx, x, y, w, h, .92);
    Art.txt(ctx, titre, W / 2, y + 76 * s, { police: F_LOGO, size: 58, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });
    if (sousTitre) Art.txt(ctx, sousTitre, W / 2, y + 128 * s, { police: F_UI, gras: true, size: 25, fill: '#FFD23F', s });
    let yy = y + 186 * s;
    for (const [t, c] of lignes) {
      Art.txt(ctx, t, W / 2, yy, { police: F_UI, size: 24, fill: c || '#FFF6E3', s });
      yy += 44 * s;
    }
    // actions
    const ay = y + h - 66 * s;
    Art.txt(ctx, actions[0], W / 2 - 26 * s, ay, { police: F_UI, gras: true, size: 25, fill: '#4DE1A0', align: 'right', s });
    Art.txt(ctx, actions[1], W / 2 + 26 * s, ay, { police: F_UI, gras: true, size: 25, fill: '#FF9BB0', align: 'left', s });
    // barre de maintien au centre
    const p = this.bas && !this.dejaValide ? U.clamp(this.maintienT / .42, 0, 1) : (this.bas ? 1 : 0);
    if (p > 0) Art.rr(ctx, W / 2 + 60 * s, ay - 14 * s, 180 * s * p, 10 * s, 5 * s, '#FF5E7E', null);
    this.zones.push({ x: 0, y: 0, w: W / 2, h: H, idx: 0, action: 'tap' }); // moitié gauche = tap
    this.zones.push({ x: W / 2, y: 0, w: W / 2, h: H, idx: 0, action: 'valider' }); // moitié droite = hold
    ctx.restore();
  },

  rMort(ctx, s) {
    const J = Jeu;
    if (J.mortT < 0.85) return;
    /* v1.11 : d'abord la MINI-PARADE MOQUEUSE (courte, skippable) —
       cf. rParadeDefaite ; la carte OH NON ! n'arrive qu'après. */
    if (J.defaiteCine && !J.defaiteCine.fini && J.mortT < J.defaiteCine.duree) {
      this.rParadeDefaite(ctx, s);
      return;
    }
    this.rVoile(ctx);
    const lignes = [
      [J.causeMort ? T('Cause : ') + J.causeMort : '', '#FF9BB0'],
      ['« ' + J.ligneMort + ' »', '#C9BEE0'],
      [T('Distance : ') + U.fmt(J.dist) + T(' m') + T(' — Points : ') + U.fmt(J.pts), '#FFF6E3'],
    ];
    this.carte(ctx, s, J.original ? T('GAME OVER') : T('OH NON !'), null, lignes, [T('ESPACE court : rejouer'), T('ESPACE maintenu : menu')]);
    /* v1.11 : en course infinie, S (ou clic PARTAGER) génère la carte de
       partage récapitulative (distance + style + dino) — cf. partage.js */
    if (J.infini && !J.original && typeof Partage !== 'undefined') this.hintPartage(ctx, s);
  },

  /* ---------- v1.11 : CINÉMATIQUE DE DÉFAITE — la mini-parade ----------
     « Les obstacles se moquent de toi » : le tueur en tête, puis les
     derniers rencontrés de l'époque, défilent devant le dino étalé, chacun
     avec SA bulle moqueuse. Courte (~5 s), skippable (ESPACE court / clic).
     En DÉLIRE GRAPHIQUE, chaque figurant est peint dans un style différent :
     la défaite aussi mélange un peu tous les styles. */
  rParadeDefaite(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    const c = J.defaiteCine;
    if (!c) return;
    const era = ERAS[c.eraIdx] || J.era;
    const st = styleIdx();
    const pal = J.ajusterStyle(era.pal, st) || J.pal;
    const gy = H * .8;
    /* fond : ciel + sol de l'époque — v1.12 : PLUS DE VOILE DE DÉFAITE.
       Retour client : « après un échec, le tableau redémarre avec des
       couleurs sombres, je n'aime pas ça » — la scène qui revient après
       la mort gardait un voile gris (0,45) hérité du deuil. La parade
       reste FÊTE : les vainqueurs célèbrent dans la lumière du jour de
       l'époque (palette jour, même si la mort a eu lieu de nuit). */
    StylesArt.ciel(ctx, W, gy + 4, s, pal, st);
    /* v1.12 : en cartoon, StylesArt.sol ne repeint RIEN (le rendu normal
       repasse par un fillRect de pal.sol) — sans lui, la parade laissait
       voir le sol NOCTURNE du monde 3D sous-jacent après une mort de
       nuit. On remplit donc le sol en palette jour, comme renduMonde. */
    ctx.fillStyle = pal.sol;
    ctx.fillRect(0, gy, W, H - gy);
    StylesArt.sol(ctx, W, H, s, gy, pal, st);
    /* deux confettis de fête discrets flottent : la défaite est un
       spectacle, pas un enterrement */
    for (let i = 0; i < 6; i++) {
      const cf = ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF', '#C89BFF'][i];
      const cx = (i * 173 + 61) % W;
      const cy = (gy - 40 * s) - ((J.t * 24 + i * 97) % (gy * .8));
      ctx.globalAlpha = .5;
      Art.circ(ctx, cx, cy, 4.5 * s, cf, null);
      ctx.globalAlpha = 1;
    }
    /* le dino étalé à gauche (yeux en croix, petit nuage de honte) */
    ctx.save();
    ctx.translate(W * .15, gy);
    const peauD = (J.pouvoir && J.pouvoir.type === 'licorne') ? PAL_LICORNE : peauDino();
    /* v1.13 : cinématique = dino en jeu — en PHOTO ANIMÉ, c'est le MÊME
       acteur articulé qui s'étale (retour client), pas un dino vectoriel */
    if (st === 5 && typeof Photos !== 'undefined' && Photos.ok)
      Photos.dinoDessine(ctx, s, { t: J.t, auSol: true, phase: 0, skin: peauD, mort: true, style: st,
      tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau });   /* v1.15.1 : codes déco suivis jusque dans la défaite */
    else
      Char.draw(ctx, s, { t: J.t, auSol: true, phase: 0, skin: peauD, mort: true, style: st,
      tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau });
    ctx.restore();
    const tueur = c.liste[0];
    if (tueur) {
      Art.txt(ctx, T('HA HA'), W * .15 + 60 * s, gy - 190 * s + Math.sin(J.t * 4) * 6 * s,
        { police: F_LOGO, size: 26, fill: 'rgba(255,255,255,0.75)', lw: 4 * s, contour: 'rgba(36,29,51,0.8)', s });
    }
    /* le défilé : le tueur ouvre, les autres suivent, tous face au dino */
    /* v1.12 : espacement 150 → 230 px (échelle) — à cadence lente, les
       voisins ne doivent pas se marcher dessus (bulles jusqu'à ~420 px
       de large) ; l'écart vertical alterné évite que deux bulles voisines
       se recouvrent quand les hauteurs d'obstacles se ressemblent. */
    const n = c.liste.length;
    const esp = Math.max(230 * s, (W - W * .34) / Math.max(1, n - 1));
    const dureeAvance = c.duree - 0.8;
    const vx = (W + 320 * s + (n - 1) * esp - W * .1) / dureeAvance;
    for (let j = 0; j < n; j++) {
      const e = c.liste[j];
      const x = W + 160 * s + j * esp - vx * Math.max(0, J.mortT - 0.35);
      if (x < -220 * s || x > W + 320 * s) continue;
      const bob = Math.sin(J.t * 6 + j * 1.7) * 5 * s;   /* fière marche */
      const stj = c.delire ? (j % 6) : st;                 /* mélange délire */
      const palj = (stj !== st) ? (J.ajusterStyle(era.pal, stj) || era.pal) : pal;
      const fn = EraArt.dessine[e.def.k];
      ctx.save();
      ctx.translate(x, gy + bob);
      ctx.scale(.78, .78);
      try {
        if (fn) {
          /* ils regardent le perdant, comme en jeu */
          if (EraArt.profilDroite && EraArt.profilDroite.has(e.def.k)) ctx.scale(-1, 1);
          fn(ctx, e.def, palj, s, J.t);
        } else Art.rr(ctx, -e.def.w * s / 2, -e.def.h * s, e.def.w * s, e.def.h * s, 8 * s, palj.accent, '#241D33', 3 * s);
      } catch (err) { /* filet : la parade ne meurt jamais avec un peintre */ }
      ctx.restore();
      /* bulle moqueuse au-dessus du figurant présent à l'écran — le texte
         est REPLIÉ SUR DEUX LIGNES : la moquerie tient toujours entière.
         v1.13.3 (retour client, fichier 2.txt du dossier « Instructions ») :
         POLICE AGRANDIE pour la lecture — 15,5 → 21 px ; boîte, queue et
         interlignes passent à la même échelle (×~1,35), le repli deux
         lignes absorbe les moqueries longues, FR comme EN. */
      if (x > 190 * s && x < W - 150 * s) {
        /* v1.13.4 : étagement v1.12 ±30·s → ±90·s — les boîtes agrandies
           en v1.13.3 (78/108·s de haut, jusqu'à 313·s de large contre ~211·s
           d'espacement) se recouvraient et TRONQUAIENT le texte de la bulle
           voisine (revue VLM : « text is cut off »). À 90·s, même le pire
           cas (voisin plus haut de 38·s + boîte deux lignes de 62·s)
           reste séparé : 38+90 = 128·s > 46+62 = 108·s. */
        const by = gy - 224 * s - Math.min(e.def.h, 110) * s - (j % 2) * 90 * s;
        const bw = Math.min(500 * s, W * .44);
        ctx.save();
        ctx.font = `700 ${24 * s}px ${F_UI}`;
        const mots = e.moquerie.split(' ');
        let l1 = '', l2 = '';
        for (const m2 of mots) {
          const test = (l1 + ' ' + m2).trim();
          if (!l1 || ctx.measureText(test).width < bw - 44 * s) l1 = test;
          else l2 = (l2 + ' ' + m2).trim();
        }
        ctx.globalAlpha = U.clamp((W - x) / (140 * s), 0, 1) * U.clamp((x - W * .1) / (140 * s), 0, 1);
        /* v1.13.4 (retour client) : BULLES À FOND PLAT HAUT CONTRASTE.
           Art.rr/Art.poly passent par MAT.shape : en PHOTO ANIMÉ le crème
           devenait une TEXTURE DE PIERRE teintée + modelé sombre (revue
           VLM v1.13.3 : lisibilité 3/10 — le texte bleu nuit se noyait
           dans la matière), en réalisme/photo le modelé clippé striait la
           boîte, en feutre les hachures recouvraient le texte. La parade
           est une INTERFACE : boîte et queue sont peintes EN DIRECT —
           crème uni à 97 %, liseré bleu nuit 3·s, ombre portée douce —
           contraste identique dans les 6 styles ; polices 21 px et repli
           deux lignes de la v1.13.3 inchangés.
           v1.15.5 (retour client : « certaines bulles encore illisibles,
           police trop petite ») : 21 → 24 px, boîtes 78/108 → 86/118·s,
           étagement ±90·s inchangé (marge 38+90=128 > 46+62+12=120
           conservée). */
        const bh = (l2 ? 118 : 86) * s, bx2 = x - bw / 2, byB = by - 46 * s;
        const rr2 = 12 * s;
        ctx.beginPath();
        ctx.moveTo(bx2 + rr2, byB);
        ctx.arcTo(bx2 + bw, byB, bx2 + bw, byB + bh, rr2);
        ctx.arcTo(bx2 + bw, byB + bh, bx2, byB + bh, rr2);
        ctx.arcTo(bx2, byB + bh, bx2, byB, rr2);
        ctx.arcTo(bx2, byB, bx2 + bw, byB, rr2);
        ctx.closePath();
        ctx.save();
        ctx.shadowColor = 'rgba(20,14,40,0.35)';
        ctx.shadowBlur = 10 * s;
        ctx.shadowOffsetY = 4 * s;
        ctx.fillStyle = 'rgba(255,246,227,0.97)';
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#241D33';
        ctx.lineWidth = 3 * s;
        ctx.lineJoin = 'round';
        ctx.stroke();
        /* queue de la bulle : pointe 15·s sous la boîte, couture invisible
           (le remplissage recouvre le liseré du bas au centre) */
        const qy = byB + bh;
        ctx.beginPath();
        ctx.moveTo(x - 10 * s, qy);
        ctx.lineTo(x + 10 * s, qy);
        ctx.lineTo(x, qy + 15 * s);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,246,227,0.97)';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 10 * s, qy);
        ctx.lineTo(x, qy + 15 * s);
        ctx.lineTo(x + 10 * s, qy);
        ctx.stroke();
        Art.txt(ctx, l1, x, by - 20 * s, { police: F_UI, gras: true, size: 24, fill: '#241D33', align: 'center', s });
        if (l2) Art.txt(ctx, l2, x, by + 14 * s, { police: F_UI, gras: true, size: 24, fill: '#241D33', align: 'center', s });
        ctx.restore();
      }
    }
    /* titre + consigne */
    const a = U.clamp(J.mortT * 3, 0, 1) * U.clamp((c.duree - J.mortT) / .5, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    Art.txt(ctx, T('LA PARADE DES VAINQUEURS'), W / 2, 62 * s, { police: F_LOGO, size: 44, fill: '#FF9BB0', lw: 9 * s, contour: '#241D33', s });
    Art.txt(ctx, T('(les obstacles se moquent de toi. ils ont le temps.)'), W / 2, 112 * s, { police: F_UI, size: 20, fill: '#FFF6E3', s });
    Art.txt(ctx, T('ESPACE court : passer'), W / 2, H - 30 * s, { police: F_UI, gras: true, size: 19, fill: 'rgba(255,246,227,0.8)', s });
    ctx.restore();
    /* clic n'importe où = passer aussi */
    this.zones.push({ x: 0, y: 0, w: W, h: H, idx: 0, action: 'tap' });
  },

  rFinNiveau(ctx, s) {
    const J = Jeu;
    this.rVoile(ctx);
    const lignes = [
      [T('Distance : ') + U.fmt(J.dist) + T(' m'), '#FFF6E3'],
      [T('Points : ') + U.fmt(J.pts) + T('  (bonus portail +100)'), '#FFD23F'],
      [T('Prochain arrêt : ') + (J.niveau < 10 ? ERAS[J.niveau].nom : '???'), '#C9BEE0'],
    ];
    this.carte(ctx, s, T('PORTAIL ATTEINT !'), T('Tableau ') + J.niveau + T(' terminé'), lignes,
      [T('ESPACE court : suivant'), T('ESPACE maintenu : menu')]);
  },

  rVictoire(ctx, s) {
    const J = Jeu;
    this.rVoile(ctx);
    const lignes = [
      [T('Les 10 époques ont été traversées sans perdre'), '#FFF6E3'],
      [T('la licence de voyageur temporel. Impressionnant.'), '#FFF6E3'],
      [T('Anachronismes collectés : trop pour compter.'), '#FFD23F'],
    ];
    this.carte(ctx, s, T('PARADOXE RÉSOLU !'), T('Aventure terminée'), lignes,
      [T('ESPACE court : course infinie'), T('ESPACE maintenu : menu')]);
  },

  /* ---------- v1.10 : CODES SECRETS — le menu caché ----------
     v1.11 : + les CODES DÉCO (GROSSE TÊTE, LUNETTES…), déverrouillés en
     trouvant les mots cachés peints dans les décors — vérouillés sinon
     (cadenas + époque à explorer) ; une fois trouvés : bascules libres,
     records et succès INTACTS (codes purement décoratifs). */
  rCheats(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    this.rVoile(ctx);
    Art.txt(ctx, T('CODES SECRETS'), W / 2, 44 * s, { police: F_LOGO, size: 44, fill: '#FF7AD9', lw: 10 * s, contour: '#241D33', s });
    Art.txt(ctx, T('(on ne juge pas. enfin, si, un peu.)'), W / 2, 84 * s, { police: F_UI, size: 18, fill: '#C9BEE0', s });
    const w = Math.min(760 * s, W * .9);
    const compact = CHEATS_LIB.length > 8;   /* v1.11 : 13 codes → rangées compactes */
    const y0 = compact ? 102 * s : 140 * s, h = (compact ? 50 : 62) * s, gap = (compact ? 6 : 7) * s;
    CHEATS_LIB.forEach((c, i) => {
      const actif = this.focus === i;
      const on = !!CHEATS[c.k];
      const debloque = !c.deco || !!(Save.data.mots && Save.data.mots[c.mot]);
      const era = c.ere ? ERAS.find((er2) => er2.id === c.ere) : null;
      const y = y0 + i * (h + gap);
      Art.rr(ctx, W / 2 - w / 2, y, w, h, 16 * s,
        actif ? 'rgba(46,32,72,.95)' : (debloque ? 'rgba(26,18,46,.85)' : 'rgba(18,12,32,.7)'),
        actif ? J.pal.accent : (debloque ? '#3A2E58' : '#2A2038'), actif ? 4.5 : 2.5);
      Art.txt(ctx, T(c.nom), W / 2 - w / 2 + 34 * s, y + h * .38,
        { police: F_LOGO, size: compact ? 21 : 24, fill: debloque ? (actif ? '#FFF6E3' : '#C9BEE0') : '#6E6088', align: 'left', s });
      /* sous-titre : la blague du code… ou l'INDICE du mot caché */
      const sous = debloque ? T(c.sous) : (T('MOT CACHÉ — à lire dans le décor de ') + (era ? era.nom : '?'));
      Art.txt(ctx, sous, W / 2 - w / 2 + 34 * s, y + h * .74,
        { police: F_UI, size: compact ? 14 : 16, fill: debloque ? '#B8A8D0' : '#8E80A8', align: 'left', s });
      /* valeur à droite : bascule, bouton immédiat… ou CADENAS */
      if (c.k === 'seance') {
        Art.txt(ctx, T('LANCER !'), W / 2 + w / 2 - 34 * s, y + h / 2, { police: F_LOGO, size: 26, fill: '#FFD23F', align: 'right', s });
      } else if (!debloque) {
        const lx = W / 2 + w / 2 - 90 * s, ly = y + h / 2;
        /* petit cadenas : l'exploration paiera */
        ctx.strokeStyle = '#8E80A8'; ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.arc(lx + 8 * s, ly - 6 * s, 7 * s, Math.PI, 0); ctx.stroke();
        Art.rr(ctx, lx - 2 * s, ly - 6 * s, 20 * s, 18 * s, 4 * s, '#3A2E58', '#8E80A8', 2.6 * s);
        Art.circ(ctx, lx + 8 * s, ly + 2 * s, 2.4 * s, '#8E80A8', null);
        Art.txt(ctx, T('vérouillé'), W / 2 + w / 2 - 120 * s, y + h / 2, { police: F_UI, gras: true, size: 14, fill: '#8E80A8', align: 'right', s });
      } else {
        Art.rr(ctx, W / 2 + w / 2 - 120 * s, y + h / 2 - 16 * s, 96 * s, 32 * s, 16 * s, on ? '#4DE1A0' : '#3A2E58', on ? '#1E7A4A' : '#241D33', 3 * s);
        Art.circ(ctx, W / 2 + w / 2 - 120 * s + (on ? 64 : 32) * s, y + h / 2, 12 * s, on ? '#FFFFFF' : '#8E80A8', null);
        Art.txt(ctx, on ? T('ON') : T('OFF'), W / 2 + w / 2 - 130 * s, y + h / 2, { police: F_UI, gras: true, size: 16, fill: on ? '#4DE1A0' : '#8E80A8', align: 'right', s });
      }
      if (actif) {
        const p = this.bas && !this.dejaValide ? U.clamp(this.maintienT / .42, 0, 1) : (this.bas ? 1 : 0);
        if (p > 0) Art.rr(ctx, W / 2 - w / 2 + 10 * s, y + h - 8 * s, (w - 20 * s) * p, 6 * s, 3 * s, '#FFD23F', null);
      }
      this.zones.push({ x: W / 2 - w / 2, y, w, h, idx: i, action: 'valider' });
    });
    /* RETOUR + avertissements (records + exploration) */
    const ry = y0 + CHEATS_LIB.length * (h + gap) + 8 * s;
    this.itemMenu(ctx, s, W / 2, ry, 430 * s, CHEATS_LIB.length, T('RETOUR'), '', { h: 54 });
    const trouves = Object.keys(Save.data.mots || {}).length;
    Art.txt(ctx, T('Tant qu\'un code est actif : records et succès suspendus — la pastille TRICHE veille'), W / 2, ry + 76 * s, { police: F_UI, size: 15, fill: 'rgba(255,155,175,0.9)', s });
    Art.txt(ctx, T('Mots cachés trouvés : ') + trouves + ' / ' + (typeof MOTS !== 'undefined' ? MOTS.length : 6) + T(' — les codes déco ne touchent ni records ni succès'), W / 2, ry + 98 * s, { police: F_UI, size: 15, fill: 'rgba(126,224,255,0.9)', s });
    this.hintBas(ctx, s);
  },

  /* ---------- v1.10 : CINÉMATIQUE DE FIN de la course infinie ----------
     Étape 0 : le dino franchit le PORTAIL DE FIN en gloire.
     Étape 1 : la PARADE — pour chaque époque traversée, les obstacles et
       personnages RENCONTRÉS défilent (journal Jeu.vusList), dessinés par
       leurs peintres dans le style graphique choisi. En DÉLIRE GRAPHIQUE,
       le style change à chaque vignette : la cinématique MÉLANGE un peu
       tous les styles (post-traitement compris).
     Étape 2 : carte MERCI — les 6 dinosaures défilent à leur tour.
     ESPACE court : passer — ESPACE maintenu : retour au menu. */
  rCinematique(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    const c = J.cine;
    if (!c) return;
    const gy = H * .8;
    const eras = J._cineEras();
    const st = styleIdx();
    const pal = J.ajusterStyle((J.era && J.era.pal) || ERAS[0].pal, st) || J.pal;

    if (c.etape === 0) {
      /* — ouverture : portail de fin, dino qui le franchit — */
      StylesArt.ciel(ctx, W, gy + 4, s, pal, st);
      StylesArt.sol(ctx, W, H, s, gy, pal, st);
      const k = U.clamp(c.t / 3.2, 0, 1);
      const px = W / 2 - 260 * s + k * 520 * s;   /* le dino court vers le portail */
      Portail.draw(ctx, W / 2 + 140 * s, gy, s, J.era, J.t);
      ctx.save();
      ctx.translate(Math.min(px, W / 2 + 60 * s), gy);
      if (st === 5 && typeof Photos !== 'undefined' && Photos.ok)
        Photos.dinoDessine(ctx, s, { t: J.t, auSol: true, phase: J.t * 9, skin: peauDino(), style: st });
      else Char.draw(ctx, s, { t: J.t, auSol: true, phase: J.t * 9, skin: peauDino(), style: st });
      ctx.restore();
      const a = U.clamp((3.2 - c.t) / .6, 0, 1) * U.clamp(c.t * 3, 0, 1);
      ctx.save(); ctx.globalAlpha = a;
      Art.txt(ctx, T('COURSE INFINIE TERMINÉE !'), W / 2, H * .3, { police: F_LOGO, size: 62, fill: '#FFD23F', lw: 12 * s, contour: '#241D33', s });
      Art.txt(ctx, T('Un tour complet des époques — ') + U.fmt(c.dist) + T(' m'), W / 2, H * .3 + 62 * s, { police: F_UI, gras: true, size: 27, fill: '#FFF6E3', s });
      Art.txt(ctx, T('Le temps tient à te féliciter. Fais-le mariner.'), W / 2, H * .3 + 104 * s, { police: F_UI, size: 21, fill: '#FFF6E3', lw: 4 * s, contour: 'rgba(20,14,38,0.55)', s });
      ctx.restore();
      J.particules.dessine(ctx, s);
      return;
    }

    if (c.etape === 1) {
      /* — la parade des époques/obstacles rencontrés — */
      StylesArt.ciel(ctx, W, gy + 4, s, pal, st);
      StylesArt.sol(ctx, W, H, s, gy, pal, st);
      /* bande de sol défilante (repère de vitesse) */
      ctx.fillStyle = U.hexA(pal.tache, .8);
      const bw = 160 * s;
      let off = (c.scroll * .8) % bw;
      for (let x = -off; x < W; x += bw) Art.ell(ctx, x + bw / 2, gy + 6 * s, 26 * s, 5 * s, pal.tache, null);
      /* le dino « mene le défilé », en place à gauche */
      ctx.save();
      ctx.translate(W * .16, gy);
      if (st === 5 && typeof Photos !== 'undefined' && Photos.ok)
        Photos.dinoDessine(ctx, s, { t: J.t, auSol: true, phase: J.t * 9, skin: peauDino(), style: st });
      else Char.draw(ctx, s, { t: J.t, auSol: true, phase: J.t * 9, skin: peauDino(), style: st });
      ctx.restore();
      /* vignettes : une par époque, largeur fixe, défilement continu */
      const BW = 2.6 * 340 * s;   /* = durée d'une époque × vitesse du défilé */
      eras.forEach((ei, i) => {
        const cx = W * .58 + i * BW - c.scroll;
        if (cx < -BW || cx > W + BW) return;   /* hors écran */
        const era = ERAS[ei];
        const epal = J.ajusterStyle(era.pal, st) || era.pal;
        /* panneau nom de l'époque */
        const entr = Math.min(1, Math.max(0, (W + BW * .4 - cx) / (BW * .5)));
        ctx.save();
        ctx.globalAlpha = entr;
        Art.rr(ctx, cx - 210 * s, gy - 300 * s, 420 * s, 58 * s, 16 * s, 'rgba(20,14,38,0.85)', epal.accent, 3.5 * s);
        Art.txt(ctx, (i + 1) + ' · ' + era.nom, cx, gy - 271 * s, { police: F_LOGO, size: 27, fill: '#FFF6E3', lw: 5 * s, contour: 'rgba(20,14,38,0.7)', s });
        /* obstacles rencontrés dans cette époque (journal de course) */
        const vus = (c.vus && c.vus[ei]) || [];
        const lst = vus.length ? vus : (era.obstacles || []).slice(0, 2).map((d) => ({ def: d, alt: null }));
        const nb = Math.min(4, lst.length);
        const esp = 150 * s;
        for (let j = 0; j < nb; j++) {
          const e = lst[j];
          const ox = cx - ((nb - 1) * esp) / 2 + j * esp;
          const sc = .8;
          const fn = EraArt.dessine[e.def.k];
          ctx.save();
          ctx.translate(ox, gy + 2 * s);
          ctx.scale(sc, sc);
          try {
            if (fn) {
              /* ils regardent le dino, comme en jeu (miroir des profils) */
              if (EraArt.profilDroite && EraArt.profilDroite.has(e.def.k)) ctx.scale(-1, 1);
              fn(ctx, e.def, epal, s, J.t);
            } else Art.rr(ctx, -e.def.w * s / 2, -e.def.h * s, e.def.w * s, e.def.h * s, 8 * s, epal.accent, '#241D33', 3 * s);
          } catch (err) { /* filet : un peintre défaillant ne brise pas la parade */ }
          ctx.restore();
          /* petit nom sous chaque figurant */
          if (j < 3) Art.txt(ctx, e.def.nom, ox, gy + 34 * s, { police: F_UI, gras: true, size: 15, fill: 'rgba(255,246,227,0.85)', s });
        }
        ctx.restore();
      });
      /* compteur époque (banière du haut) */
      const iEra = U.clamp(Math.floor((c.scroll + W * .42) / BW), 0, eras.length - 1);
      const era = ERAS[eras[iEra]];
      Art.txt(ctx, T('LA PARADE DU TEMPS — ') + era.nom, W / 2, 46 * s, { police: F_LOGO, size: 34, fill: '#FFD23F', lw: 8 * s, contour: '#241D33', s });
      Art.txt(ctx, T('ESPACE court : passer'), W / 2, H - 30 * s, { police: F_UI, size: 18, fill: 'rgba(255,246,227,0.7)', s });
      J.particules.dessine(ctx, s);
      return;
    }

    /* — étape 2 : carte MERCI + les 6 dinos + la licorne — */
    StylesArt.ciel(ctx, W, gy + 4, s, pal, st);
    StylesArt.sol(ctx, W, H, s, gy, pal, st);
    const pop = U.back(U.clamp(c.t * 1.6, 0, 1));
    ctx.save(); ctx.translate(W / 2, H * .42); ctx.scale(pop, pop); ctx.translate(-W / 2, -H * .42);
    this.panneau(ctx, W / 2 - 460 * s, H * .18, 920 * s, 330 * s, .92);
    Art.txt(ctx, T('MERCI D\'AVOIR COURU !'), W / 2, H * .18 + 90 * s, { police: F_LOGO, size: 60, fill: '#FFD23F', lw: 12 * s, contour: '#241D33', s });
    Art.txt(ctx, T('Distance : ') + U.fmt(c.dist) + T(' m') + '  ·  ' + T('Points : ') + U.fmt(c.pts)
      + (c.palettes ? '  ·  ' + T('Palettes : ') + c.palettes : ''), W / 2, H * .18 + 160 * s, { police: F_UI, gras: true, size: 26, fill: '#FFF6E3', s });
    Art.txt(ctx, c.delire ? T('Le délire graphique te salue — les styles se sont donné la peine.') : T('Le continuum temporel te salue, champion des époques.'), W / 2, H * .18 + 205 * s, { police: F_UI, size: 21, fill: '#C9BEE0', s });
    ctx.restore();
    /* les 6 dinos + la licorne traversent l'écran EN FILE, sans empilement */
    const n = DINO_SKINS.length + 1;
    const vitesseD = 330 * s;   /* la licorne entre avant la 4e s de la carte */
    const espD = 170 * s;
    for (let i = 0; i < n; i++) {
      const entree = U.clamp((c.t - .4 - i * .12) * 2, 0, 1);
      const dx = W + 140 * s + i * espD - c.t * vitesseD;
      if (dx < -140 * s) continue;   /* déjà sorti à gauche */
      ctx.save();
      ctx.globalAlpha = entree;
      ctx.translate(dx, gy);
      ctx.scale(.9, .9);
      /* v1.13 : la file des 6 ESPÈCES en marionnette photo (licorne comprise) */
      const oD = { t: J.t, auSol: true, phase: J.t * 8 + i * 1.1, skin: DINO_SKINS[i], style: st };
      if (i === n - 1) { oD.forme = 'licorne'; oD.skin = PAL_LICORNE; oD.phase = J.t * 8; }
      if (st === 5 && typeof Photos !== 'undefined' && Photos.ok) Photos.dinoDessine(ctx, s, oD);
      else Char.draw(ctx, s, oD);
      ctx.restore();
    }
    J.particules.dessine(ctx, s);
    const sortie = U.clamp((9 - c.t) / 1.2, 0, 1);
    if (sortie < 1) {
      ctx.fillStyle = 'rgba(18,10,34,' + ((1 - sortie) * .9) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    /* v1.11 : la carte de partage se tape en S (réseaux sociaux, gloire) */
    if (typeof Partage !== 'undefined' && sortie > .2)
      Art.txt(ctx, T('S : carte de partage — poste ta course'), W / 2, H - 56 * s, { police: F_UI, gras: true, size: 18, fill: 'rgba(126,224,255,0.9)', s });
    Art.txt(ctx, T('ESPACE court : rejouer la parade — ESPACE maintenu : menu'), W / 2, H - 30 * s, { police: F_UI, size: 18, fill: 'rgba(255,246,227,' + sortie.toFixed(2) + ')', s });
  },

  /* ---------- Bandeau anachronisme ---------- */
  rBandeau(ctx, s) {
    if (this.bandeauT <= 0) return;
    if (Jeu.etat !== 'joue' && Jeu.etat !== 'intro') return; // pas au-dessus des cartes de fin
    if (Jeu.etat === 'cinematique') return;   /* v1.10 : cinématique propre */
    const J = Jeu, W = J.W;
    const k = this.bandeauT;
    const entree = U.clamp((this.bandeauTmax - k) * 4, 0, 1);
    const sortie = U.clamp(k * 2.2, 0, 1);
    const alpha = Math.min(entree, sortie);
    const w = Math.min(700 * s, W * .9);
    const h = 96 * s;
    const y = 186 * s + (1 - entree) * -120 * s;
    const x = W / 2 - w / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    Art.rr(ctx, x, y, w, h, 18 * s, 'rgba(255,246,227,0.96)', J.pal ? J.pal.contour : '#241D33', 4 * s);
    // chip
    Art.rr(ctx, x + 16 * s, y + 14 * s, 150 * s, 30 * s, 8 * s, (J.pal && J.pal.accent) || '#FF5E7E', null);
    Art.txt(ctx, T('ANACHRONISME'), x + 91 * s, y + 29 * s, { police: F_UI, gras: true, size: 17, fill: '#FFFFFF', s });
    // texte (2 lignes max)
    const txt = this.bandeauTxt;
    const fs = 20;
    ctx.font = `700 ${fs * s}px ${F_UI}`;
    const mots = txt.split(' ');
    let l1 = '', l2 = '';
    for (const m of mots) {
      const test = (l1 + ' ' + m).trim();
      if (ctx.measureText(test).width < w - 220 * s) l1 = test;
      else l2 = (l2 + ' ' + m).trim();
    }
    Art.txt(ctx, l1, x + 196 * s, y + h / 2 - 10 * s, { police: F_UI, gras: true, size: fs, fill: '#241D33', align: 'left', s });
    if (l2) Art.txt(ctx, l2, x + 196 * s, y + h / 2 + 14 * s, { police: F_UI, size: fs, fill: '#4A3A58', align: 'left', s });
    ctx.restore();
  },

  /* ---------- Toast succès ---------- */
  rToasts(ctx, s) {
    const J = Jeu, W = J.W, H = J.H;
    if (J.etat === 'cinematique') return;   /* v1.10 : cinématique propre — les toasts n'y débordent plus */
    let yy = H - 215 * s;
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const t = this.toasts[i];
      const k = U.clamp(t.vie / .5, 0, 1) * U.clamp((t.tmax - t.vie) * 5, 0, 1);
      ctx.save(); ctx.globalAlpha = k;
      const w = 460 * s;
      Art.rr(ctx, W / 2 - w / 2, yy - 30 * s, w, 64 * s, 14 * s, 'rgba(30,74,46,0.95)', '#4DE1A0', 3.5 * s);
      Art.star(ctx, W / 2 - w / 2 + 34 * s, yy + 2 * s, 14 * s, J.t, '#FFD23F', null);
      Art.txt(ctx, T('SUCCÈS : ') + t.a.nom, W / 2 + 20 * s, yy - 8 * s, { police: F_UI, gras: true, size: 21, fill: '#FFFFFF', s });
      Art.txt(ctx, t.a.sous, W / 2 + 20 * s, yy + 16 * s, { police: F_UI, size: 17, fill: '#B8E8C9', s });
      ctx.restore();
      yy -= 78 * s;
    }
  },
};

/* Plein écran (NW.js ou navigateur) */
function pleinEcran(on) {
  try {
    if (window.nw && window.nw.Window) {
      const win = window.nw.Window.get();
      if (on) win.enterFullscreen(); else win.leaveFullscreen();
      return;
    }
    /* v1.15.8 : les promesses Fullscreen sont rattrapées — un rejet (onglet
       non actif, document masqué) ne doit jamais remonter en erreur non
       interceptée */
    if (on && document.documentElement.requestFullscreen) {
      const p = document.documentElement.requestFullscreen();
      if (p && p.catch) p.catch(() => { });
    } else if (!on && document.exitFullscreen) {
      const p = document.exitFullscreen();
      if (p && p.catch) p.catch(() => { });
    }
  } catch (e) { }
}

/* v1.5 — QUITTER : sauvegarde puis fermeture propre (NW.js d'abord,
   replis navigateur). Depuis l'entrée QUITTER du menu principal. */
function quitterJeu() {
  try { if (typeof Jeu !== 'undefined') Jeu.restaurerStyle(); } catch (e) { }   // v1.9 : le style du joueur ne doit jamais rester « cartoon forcé »
  try { Au.musiqueStop(); } catch (e) { }
  try { Au.clic(); } catch (e) { }
  Save.save();
  try {
    if (window.nw && window.nw.Window) { window.nw.Window.get().close(); return; }
  } catch (e) { }
  try {
    if (window.nw && window.nw.App && window.nw.App.quit) { window.nw.App.quit(); return; }
  } catch (e) { }
  window.close();
}
