/* DINOCHRONO — cœur du jeu : états, physique, pouvoirs, progression */
'use strict';

/* ---------- Petites usines à couleurs (retournent toujours du #hex) ---------- */
function _h2n(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function _n2h(r, g, b) {
  const c = (v) => U.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
function hmix(a, b, t) { const A = _h2n(a), B = _h2n(b); return _n2h(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function hshade(h, f) {
  const [r, g, b] = _h2n(h);
  if (f >= 0) return _n2h(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
  return _n2h(r * (1 + f), g * (1 + f), b * (1 + f));
}
function hdesat(h, k) { const [r, g, b] = _h2n(h); const l = r * .3 + g * .59 + b * .11; return _n2h(r + (l - r) * k, g + (l - g) * k, b + (l - b) * k); }
function hpop(h, k, mul) {
  const [r, g, b] = _h2n(h); const l = r * .3 + g * .59 + b * .11;
  return _n2h((r + (r - l) * k) * mul, (g + (g - l) * k) * mul, (b + (b - l) * k) * mul);
}
/* applique une teinte à tous les champs hex d'une peau (contour préservé) */
function teinterPeau(peau, fn) {
  const p = {};
  for (const k in peau) {
    const v = peau[k];
    p[k] = (typeof v === 'string' && v[0] === '#' && k !== 'contour') ? fn(v) : v;
  }
  return p;
}

const Jeu = {
  canvas: null, ctx: null,
  W: 0, H: 0, s: 1, gy: 0, t: 0,
  mode3d: false, original: false,

  etat: 'titre',
  eraIdx: 0, era: null, pal: null, couche: null,
  niveau: 1, infini: false, cible: 0, recordPts: 0,

  scrollX: 0, v: 0, dist: 0, pts: 0, bonusPts: 0, piecesRun: 0,
  cycleT: 6, nuit: 0, palJour: null, aVuNuit: false,
  dino: null, obstacles: [], items: [],
  particules: null, textes: null, boules: null, etiquettes: null,
  prochObst: 1.4, prochItem: 4, prochainFeu: 0, prochainAmb: 0, ambType: 'feuilles',
  anachroQueue: [], ligneMort: '', mortT: 0, introT: 0, carteT: 0,
  pouvoir: null, portail: null, secousse: 0, flashEre: 0, tempsSansSauv: 0,
  frames: 0, errsImage: 0,   /* v1.15.8 : images rendues / incidents interceptés (journal) */
  /* v1.9 : DÉLIRE GRAPHIQUE (course infinie + palettes qui changent le style)
     et transitions PROGRESSIVES entre tableaux (course infinie) ;
     v1.10 : obstacles/PERSONNAGES rencontrés (pour la cinématique de fin) */
  delire: false, trans: null, palettesRun: 0, prochPalette: 0, _styleAvant: undefined,
  vus: {}, vusList: {}, botAppui: 0,
  /* v1.11 : CINÉMATIQUE DE DÉFAITE — mini-parade où les obstacles
     rencontrés se moquent du dino (courte, skippable) ; construite dans
     mort(), dessinée par UI.rParadeDefaite. null = pas de parade. */
  defaiteCine: null,
  /* v1.10 : distance d'un TOUR COMPLET des époques en course infinie —
     passé ce portique, le PORTAIL DE FIN apparaît et la cinématique
     récompense la course. */
  FIN_DIST: 0,

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particules = new Particules();
    this.textes = new TextesFlottants();
    this.boules = new BoulesFeu();
    this.etiquettes = new Etiquettes();
    this.dino = {
      x: 0, y: 0, vy: 0, auSol: true, phase: 0, sq: 0, maintien: 0,
      coyote: 0, tampon: 0, vol: false, mort: false, cligne: 0, battement: 0, monter: false,
      zw: 0, alt: 0,   /* v1.5 : latéral + altitude du mode 3D (unités monde) */
    };
    this.redim();
    this.setEre(DBG.era || 0);
    this.dino.x = this.W * CFG.DINO_X;
    this.dino.y = this.gy;
    if (DBG.etat) {
      this.etat = DBG.etat === 'joue' ? 'intro' : DBG.etat;
      if (DBG.etat === 'joue') this.demarrer(DBG.delire ? 'delire' : (DBG.infini ? 'infini' : (DBG.original ? 'original' : (DBG.era !== undefined ? DBG.era + 1 : 1))), DBG.dist, DBG.mode3d);
      if (DBG.pouvoir) { setTimeout(() => { this.donnerPouvoir(DBG.pouvoir); }, 800); }
    }
    /* v1.10 : debug ?cine=1 — saute directement dans la CINÉMATIQUE DE FIN
       (course infinie virtuelle peuplée du bestiaire : cf. seanceFin) */
    if (DBG.cine) { setTimeout(() => { this.seanceFin(); }, 500); }
  },

  redim() {
    /* v1.4 : photo-réalisme plafonne à 1.25 (le bloom plein écran est
       coûteux en rendu logiciel sur écrans HiDPI) — la douceur photo assume
       (v1.10 : lecture via styleIdx() — le DÉLIRE GRAPHIQUE rend en cartoon) */
    const stOpt = styleIdx();
    let dpr = Math.min(window.devicePixelRatio || 1, stOpt === 3 ? 1.25 : 1.75);
    /* v1.5 : option RÉSOLUTION — plafonne la définition interne du canvas
       (1080p/720p/540p) : l'image reste étirée plein écran, mais le rendu
       coûte moins cher — à baisser sur machine peu puissante. */
    const res = U.clamp((Save.data && Save.data.opts && (Save.data.opts.res | 0)) || 0, 0, 3);
    const w = window.innerWidth, h = window.innerHeight;
    if (res > 0) {
      const maxH = [0, 1080, 720, 540][res];
      dpr = Math.max(0.4, Math.min(dpr, maxH / h));
    }
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.W = w; this.H = h;
    this.s = h / CFG.REF;
    this.gy = Math.round(h * 0.82);
    if (this.era) this.setEre(this.eraIdx);
    if (this.dino) {
      this.dino.x = Math.max(w * CFG.DINO_X, 120);
      if (this.dino.y) this.dino.y = Math.min(this.dino.y, this.gy);
    }
  },

  setEre(i) {
    this.eraIdx = ((i % ERAS.length) + ERAS.length) % ERAS.length;
    this.era = ERAS[this.eraIdx];
    this.palJour = this.era.pal;
    this.construireCouches();
    this.calculerPalette(true);
    this.ambType = { prehistoire: 'feuilles', egypte: 'sable', rome: 'feuilles', moyenage: 'feuilles', farwest: 'sable', usines: 'fumee', neon: 'etoiles', ville: 'feuilles', cyberpunk: 'pluie', magique: 'etoiles' }[this.era.id] || 'feuilles';
  },

  /* v1.9 — transition PROGRESSIVE entre tableaux (course infinie, 2D et 3D).
     Fini le flash blanc + changement sec : on garde les couches de l'ancienne
     époque pendant ~2,6 s pendant que celles de la nouvelle fondent par-dessus
     (cross-fade), et la palette interpole clé par clé — ciel, sol, brume,
     décors 3D et murets glissent d'un tableau à l'autre. */
  setEreProgressif(i) {
    const cible = ((i % ERAS.length) + ERAS.length) % ERAS.length;
    if (cible === this.eraIdx) return;
    this.trans = {
      eraIdx: this.eraIdx,
      couche: this.couche, coucheNuit: this.coucheNuit,
      coucheFlou: this.coucheFlou, coucheFlouNuit: this.coucheFlouNuit,
      palJour: this.palJour,
      murets: (typeof DECORS3D !== 'undefined' && DECORS3D.MURETS)
        ? (DECORS3D.MURETS[this.era.id] || DECORS3D.MURETS.prehistoire) : null,
      t: 0, duree: 2.6,
    };
    this.setEre(i);
  },
  /* avancement de la transition 0→1 (borné, avant easing) */
  transK() { return this.trans ? U.clamp(this.trans.t / this.trans.duree, 0, 1) : 1; },

  /* mélange deux palettes jour (hex par hex) pour la transition */
  melangerPal(a, b, k) {
    const p = {};
    for (const cle in a) {
      const va = a[cle];
      const vb = (b && b[cle] !== undefined) ? b[cle] : va;
      if (Array.isArray(va)) p[cle] = va.map((x, j) => hmix(x, Array.isArray(vb) ? vb[j] : x, k));
      else p[cle] = hmix(va, vb, k);
    }
    return p;
  },

  /* ---------- Cycle jour/nuit (v1.3) ---------- */
  /* Période du cycle : 96 s en tableau (rythme d'origine). En COURSE INFINIE
     (v1.5.1), cycle resserré à 64 s : les runs y sont plus courts (la
     difficulté grimpe vite) et chaque redémarrage repart du matin — avec le
     rythme 96 s, la nuit ne tombait qu'après ~28 s de survie et semblait
     absente du mode. À 64 s, le crépuscule arrive vers 8-15 s et la nuit
     pleine vers 17-24 s : le cycle reste lisible sur des runs courts. */
  cyclePeriode() {
    return this.infini ? 64 : 96;
  },
  /* Facteur nuit 0→1 : transitions GRADUELLES (crépuscule puis aube). */
  facteurNuit() {
    if (DBG.nuit !== undefined) return U.clamp(DBG.nuit, 0, 1);
    /* v1.7 JEU ORIGINAL : alternance jour/nuit toutes les 700 points —
       le grand classique inverse les couleurs (bascule rapide ~35 pts). */
    if (this.original) {
      const seg = Math.floor(this.pts / 700);
      const k = (this.pts - seg * 700) / 35;
      let n;
      if (seg % 2 === 1) n = U.clamp(k, 0, 1);
      else n = U.clamp(1 - k, 0, 1);
      if (this.pts < 35) n = 0;
      return n;
    }
    const c = cycleOpt();
    if (c === CYCLES[1]) return 0;
    if (c === CYCLES[2]) return 1;
    const P = this.cyclePeriode();                   // cycle complet : 96 s (tableau) / 64 s (infini)
    const k = (this.cycleT % P) / P;
    const J = .31, C = .44, N = .79, A = .92;       // jour / crépuscule / nuit / aube
    if (k < J) return 0;
    if (k < C) return U.easeInOut((k - J) / (C - J));
    if (k < N) return 1;
    if (k < A) return 1 - U.easeInOut((k - N) / (A - N));
    return 0;
  },

  /* Palette nue = palette jour + fondu nuit uniquement (pas de style). */
  paletteNue(n) {
    /* v1.7 JEU ORIGINAL : inversion jour↔nuit nette, les deux palettes
       étant prêtes (le fondu court de facteurNuit fait la transition). */
    if (this.era && this.era.id === 'original' && this.era.palNuit) {
      const p = {};
      const nuit = n > .5 ? this.era.palNuit : this.era.pal;
      for (const cle in this.era.pal) p[cle] = nuit[cle];
      return p;
    }
    const src0 = this.palJour || (this.era && this.era.pal);
    if (!src0) return null;
    /* v1.9 : pendant une transition d'époque, la palette glisse de
       l'ancienne (jour) vers la nouvelle — ciel, sol, brume, accent… */
    const src = (this.trans && this.trans.palJour && this.trans.eraIdx !== this.eraIdx)
      ? this.melangerPal(this.trans.palJour, this.palJour, U.easeInOut(this.transK()))
      : src0;
    const p = {};
    for (const cle in src) {
      const v = src[cle];
      if (Array.isArray(v)) p[cle] = [hmix(v[0], '#0D1735', .84 * n), hmix(v[1], '#28325E', .84 * n)];
      else if (cle === 'soleil') p[cle] = hmix(v, '#EAF0FF', n);
      else if (cle === 'brume') p[cle] = hmix(v, '#43507E', .58 * n);
      else if (cle === 'tache') p[cle] = hmix(v, '#23284E', .5 * n);
      else if (cle === 'accent') p[cle] = n > 0 ? hshade(v, -.12 * n) : v;
      else if (cle === 'contour') p[cle] = v;
      else if (cle.indexOf('loin') === 0) p[cle] = hmix(v, '#242C50', .74 * n);
      else if (cle.indexOf('mi') === 0) p[cle] = hmix(v, '#212A4E', .7 * n);
      else if (cle.indexOf('sol') === 0) p[cle] = hmix(v, '#2B3054', .6 * n);
      else p[cle] = v;
    }
    return p;
  },

  /* Teinte du style graphique appliquée à une palette (v1.4 : refonte totale —
     le style agit sur les COULEURS, les formes suivent via MAT dans Art.*).
     v1.13.1 — CORRECTIF COULEURS APRÈS DÉFAITE (retour client : « j'ai encore
     eu le bug : après avoir perdu une partie, la partie suivante démarre avec
     des couleurs altérées »). La fonction est désormais PURE : elle travaille
     sur une COPIE et ne mute JAMAIS la palette reçue. Avant, la parade de
     défaite (UI.rParadeDefaite), la cinématique de fin (UI.rCinematique) et
     la carte de partage (Partage.carte) passaient la palette CONSTANTE de
     l'époque (era.pal) : chaque frame ré-appliquait la teinte du style sur
     le MÊME objet partagé — quantification/assombrissement CUMULÉS à chaque
     rafraîchissement, et la course suivante démarrait avec des couleurs
     dérivées (pire en DÉLIRE, où chaque figurant ré-applique son style).
     Avec la copie, era.pal reste intact d'une partie à l'autre. */
  ajusterStyle(p, st) {
    if (!p) return p;
    const q = {};   /* copie profonde : jamais muter la palette d'entrée */
    for (const cle in p) {
      const v = p[cle];
      q[cle] = Array.isArray(v) ? v.slice() : v;
    }
    if (st === 1) {
      /* PIXEL ART : rampe rétro 6 niveaux + saturation punchy (v1.4) */
      for (const cle in q) {
        if (Array.isArray(q[cle])) q[cle] = q[cle].map((x) => hpop(MAT.quant(x), .16, 1.03));
        else q[cle] = hpop(MAT.quant(q[cle]), .16, 1.03);
      }
    } else if (st === 2 || st === 3) {
      const lum = st === 3 ? .82 : .84, desat = st === 3 ? .25 : .24;
      for (const cle in q) {
        if (cle === 'contour') continue;
        if (Array.isArray(q[cle])) q[cle] = q[cle].map((x) => hdesat(hshade(x, lum - 1), desat));
        else q[cle] = hdesat(hshade(q[cle], lum - 1), desat);
      }
    } else if (st === 5) {
      /* PHOTO ANIMÉ : palette légèrement assombrie/désaturée (mood borne
         d'arcade) — la posterisation écran fait le reste */
      for (const cle in q) {
        if (cle === 'contour') continue;
        if (Array.isArray(q[cle])) q[cle] = q[cle].map((x) => hdesat(hshade(x, .95 - 1), .12));
        else q[cle] = hdesat(hshade(q[cle], .95 - 1), .12);
      }
    } else if (st === 4) {
      /* DESSIN D'ENFANT : palette = boîte de 14 feutres (v1.4) */
      for (const cle in q) {
        if (Array.isArray(q[cle])) q[cle] = q[cle].map((x) => MAT.crayon(x));
        else q[cle] = MAT.crayon(q[cle]);
      }
    }
    return q;
  },

  /* Palette effective = palette nue + teinte du style. */
  calculerPalette(force) {
    const st = styleIdx();
    if (!force && !this.trans && this._palEff && this._palN === this.nuit && this._palSt === st) { this.pal = this._palEff; return; }
    this._palEff = this.ajusterStyle(this.paletteNue(this.nuit), st) || this.palJour;
    this._palN = this.nuit; this._palSt = st;
    this.pal = this._palEff;
  },

  /* Couches de parallaxe : version JOUR + version NUIT pré-rendues.
     Le fondu se fait par transparence (aucun ctx.filter, rapide partout).
     Photo-réalisme : versions floutées (réduction puis agrandissement lissé). */
  flouter(tuile) {
    if (!tuile) return tuile;
    const k = 7;
    const sw = Math.max(2, Math.floor(tuile.w / k)), sh = Math.max(2, Math.floor(tuile.h / k));
    const petit = document.createElement('canvas'); petit.width = sw; petit.height = sh;
    petit.getContext('2d').drawImage(tuile.cv, 0, 0, sw, sh);
    const cv = document.createElement('canvas'); cv.width = tuile.w; cv.height = tuile.h;
    cv.getContext('2d').drawImage(petit, 0, 0, sw, sh, 0, 0, tuile.w, tuile.h);
    return { cv, w: tuile.w, h: tuile.h };
  },

  construireCouches() {
    const st = styleIdx();
    const pJour = this.ajusterStyle(this.paletteNue(0), st);
    const pNuit = this.ajusterStyle(this.paletteNue(1), st);
    this.couche = EraArt.construire(this.era, this.s, pJour) || this.couche;
    this.coucheNuit = EraArt.construire(this.era, this.s, pNuit);
    /* v1.4 : MATIÈRE du style appliquée aux décors pré-rendus (rampe rétro,
       profondeur atmosphérique, recolorage feutres) */
    if (this.couche && st) for (const k of ['loin', 'mi', 'sol'])
      if (this.couche[k]) TraitementTuiles.appliquer(this.couche[k], st);
    if (this.coucheNuit && st) for (const k of ['loin', 'mi', 'sol'])
      if (this.coucheNuit[k]) TraitementTuiles.appliquer(this.coucheNuit[k], st);
    if (st === 3 && this.couche) {
      this.coucheFlou = { loin: this.flouter(this.couche.loin), mi: this.flouter(this.couche.mi), sol: this.couche.sol };
      this.coucheFlouNuit = this.coucheNuit ? { loin: this.flouter(this.coucheNuit.loin), mi: this.flouter(this.coucheNuit.mi), sol: this.coucheNuit.sol } : null;
    } else { this.coucheFlou = this.coucheFlouNuit = null; }
  },

  /* ---------- Lancement ---------- */
  demarrer(niv, distDepart, mode3d) {
    /* v1.9 — DÉLIRE GRAPHIQUE : la course infinie qui démarre en CARTOON
       et change de look : les PALETTES ramassées font tourner les 6 styles
       (cartoon → pixel → réalisme → photo → enfant → photo animé →…).
       v1.10 : le DÉLIRE est désormais un STYLE (7e du menu GRAPHISMES) —
       sélectionnable pour TOUS les modes (aventure, course infinie, 3D).
       Le style du joueur est mis de côté au départ puis restitué à la fin. */
    this.restaurerStyle();
    /* v1.7 — JEU ORIGINAL : le classique monochrome de 2014 (2D uniquement,
       vitesse progressive, nuit alternée toutes les 700 points, sans
       items ni étiquettes — la passe de rendu dédiée est dans main.js). */
    this.original = (niv === 'original');
    if (this.original) mode3d = false;
    this.mode3d = !!mode3d;
    if (this.mode3d && typeof M3D !== 'undefined') M3D.reset();
    const stSel = (Save.data.opts.style | 0);
    /* le DÉLIRE s'active si on a demandé le mode 'delire' (debug) OU si le
       style GRAPHIQUE sélectionné est le 7e (DÉLIRE GRAPHIQUE) — dans tous
       les modes sauf le JEU ORIGINAL (épuré par principe) */
    this.delire = !this.original && (niv === 'delire' || stSel === DELIRE_IDX);
    this.infini = niv === 'infini' || niv === 'delire';
    if (this.delire) {
      /* le run démarre TOUJOURS en cartoon, quel que soit le style choisi :
      _styleAvant mémorise 6 (le méta-style délire) pour qu'après la course,
      le menu GRAPHISMES reste sur DÉLIRE GRAPHIQUE */
      this._styleAvant = stSel;
      Save.data.opts.style = 0;
    }
    this.niveau = (this.infini || this.original) ? 0 : U.clamp(niv, 1, 10);
    this.setEre(this.original ? 10 : (this.infini ? 0 : this.niveau - 1));
    const d = this.dino;
    d.y = this.gy; d.vy = 0; d.auSol = true; d.mort = false; d.vol = false; d.maintien = 0; d.sq = 0;
    d.zw = 0; d.alt = 0;
    this.scrollX = 0; this.dist = distDepart || 0; this.bonusPts = 0; this.piecesRun = 0;
    this.obstacles.length = 0; this.items.length = 0; this.boules.liste.length = 0;
    this.etiquettes.liste.length = 0; this.textes.liste.length = 0;
    this.particules.liste.length = 0;
    this.pouvoir = null; this.portail = null; this.secousse = 0;
    this.trans = null; this.palettesRun = 0; this.prochPalette = U.rand(3.5, 6);
    this.vus = {};
    this.vusList = {};
    this.defaiteCine = null;   /* v1.11 : nouvelle course, plus de parade de défaite */
    if (typeof Secrets !== 'undefined') Secrets.reset(this);   /* v1.11 : mots cachés */
    if (typeof BOSS !== 'undefined') BOSS.reset();   /* v1.11 : boss de fin d'époque */
    if (typeof GAGS !== 'undefined' && GAGS.resetEpoque) GAGS.resetEpoque();   /* v1.12 : gags premium */
    /* v1.10 : le portique de fin de course infinie = un TOUR COMPLET des
       époques (11 × 2 600 m). Codé ici car ERAS peut s'allonger. */
    this.FIN_DIST = ERAS.length * 2600;
    /* v1.5.1 : départ de l'horloge jour/nuit — tableau : matinée (comme
       toujours) ; course infinie : en fin de matinée du cycle resserré
       (64 s), pour que le crépuscule tombe vite (≈ 8-15 s) même sur un run
       court. */
    this.cycleT = this.original ? 2 : (this.infini ? U.rand(5, 12) : U.rand(4, 10));
    this.aVuNuit = false;
    this.nuit = this.facteurNuit();
    this.calculerPalette(true);
    this.cible = (this.infini || this.original) ? Infinity : this.era.dist;
    this.recordPts = this.original ? (Save.data.originalRecord || 0)
      : this.infini ? (Save.data.infiniRecord || 0) : ((Save.data.best[this.niveau] || {}).pts || 0);
    this.prochObst = 1.7; this.prochItem = U.rand(2.5, 5); this.prochainFeu = 0;
    this.anachroQueue = this.original ? [] : (this.infini
      ? [500, 1150, 1800, 2450]
      : [this.cible * .18, this.cible * .5, this.cible * .8]);
    this.etat = 'intro'; this.introT = 0;
    if (this.original) Au.musiqueStop();
    else Au.musique(this.eraIdx);
    Au.ambStop(); Au.foule(false);   /* v1.13 : une course, une ambiance — on repart propre */
    if (DBG.vitesse) Save.data.opts.vitesse = U.clamp(DBG.vitesse, .5, 1.5);
    if (DBG.difficulte !== undefined) Save.data.opts.difficulte = U.clamp(DBG.difficulte, 0, 3);
    if (DBG.accel !== undefined) Save.data.opts.accel = !!DBG.accel;
    if (this.delire && typeof UI !== 'undefined') UI.bandeau(T('DÉLIRE GRAPHIQUE : ramasse les palettes !'), 3.6);
    /* v1.15.8 : jalon du journal d'incidents (cf. journal.js) */
    try { Journal.marqueur('départ ' + (this.mode3d ? 'COURSE 3D ' : '') + (this.original ? 'JEU ORIGINAL'
      : this.infini ? 'COURSE INFINIE' : 'tableau ' + this.niveau + ' (' + (this.era && this.era.id) + ')')
      + (this.mode3d && typeof M3D !== 'undefined' ? ' — caméra ' + (M3D.vue ? '1re personne' : '3e personne') : '')); } catch (e) { }
  },

  /* v1.9 — restitue le style graphique choisi par le joueur après un run
     DÉLIRE GRAPHIQUE (appelé au lancement de toute autre partie, au retour
     au menu et à la fermeture du jeu : le cartoon forcé ne "colle" jamais).
     v1.10 : _styleAvant vaut souvent 6 (le méta-style DÉLIRE) — le menu
     GRAPHISMES reste ainsi sur DÉLIRE GRAPHIQUE d'une partie à l'autre. */
  restaurerStyle() {
    if (this._styleAvant === undefined) return;
    Save.data.opts.style = this._styleAvant;
    this._styleAvant = undefined;
    this.delire = false;
    if (this.era) { this.construireCouches(); this.calculerPalette(true); }
  },

  /* ---------- Pouvoirs ---------- */
  donnerPouvoir(type) {
    if (!ITEMS[type]) return;
    if (type === 'palette') { this.changerStyle(); return; }
    if (type === 'piece') {
      this.piecesRun++; Save.data.pieces++;
      const gain = this.pouvoir && this.pouvoir.type === 'licorne' ? 100 : 50;
      this.bonusPts += gain;
      const p = this.mode3d && typeof M3D !== 'undefined' ? M3D.proj(this.dino.zw, this.dino.alt + 90, 0) : null;
      this.textes.add('+' + gain, p ? p.x : this.dino.x + 70 * this.s, p ? p.y : this.dino.y - 150 * this.s, '#FFD23F', 42);
      Au.piece();
      if (Save.data.pieces >= 100) this.succes('pieces100');
      return;
    }
    const dur = ITEMS[type].duree;
    this.pouvoir = { type, t: dur, tmax: dur };
    Au.pouvoir();
    const p = this.mode3d && typeof M3D !== 'undefined' ? M3D.proj(this.dino.zw, this.dino.alt + 120, 0) : null;
    this.particules.etincelle(p ? p.x : this.dino.x, p ? p.y : this.dino.y - 60 * this.s, 14, this.s, ITEMS[type].couleur);
    this.textes.add(ITEMS[type].nom + ' !', p ? p.x + 40 * this.s : this.dino.x + 40 * this.s, p ? p.y - 90 * this.s : this.dino.y - 190 * this.s, ITEMS[type].couleur, 40);
    const d = this.dino;
    if (type === 'ailes' || type === 'licorne') {
      d.vol = true; d.auSol = false;
      Au.envolDoux();   /* v1.13 : le décollage s'entend (en douceur) */
      /* v1.9 : en 3D, le coup de vol au ramassage est en unités monde
         (assez franc pour décoller — le 2D garde ses pixels × s) */
      if (d.vy > 0) d.vy = this.mode3d ? -520 : -200 * this.s;
    } else { d.vol = false; }
    if (!Save.data.pouvoirs[type]) { Save.data.pouvoirs[type] = 1; this.succes(type); }
    else Save.data.pouvoirs[type]++;
  },

  /* v1.9 — DÉLIRE GRAPHIQUE : une PALETTE ramassée fait tourner le style
     graphique ; couches re-rendues, palette recalculée, monde repeint.
     v1.10 : le cycle ne traverse QUE les 6 styles réels (le méta-style
     DÉLIRE, index 6, n'est jamais une étape du cycle). */
  changerStyle() {
    const st = ((((Save.data.opts.style | 0) % 6) + 1) % 6);
    Save.data.opts.style = st;
    this.construireCouches();
    this.calculerPalette(true);
    this.palettesRun = (this.palettesRun || 0) + 1;
    Au.pouvoir();
    const p = this.mode3d && typeof M3D !== 'undefined' ? M3D.proj(this.dino.zw, this.dino.alt + 110, 0) : null;
    const px = p ? p.x : this.dino.x, py = p ? p.y : this.dino.y - 150 * this.s;
    /* explosion multicolore : la palette repeint le monde sous vos yeux */
    for (let i = 0; i < 5; i++) {
      this.particules.etincelle(px + U.rand(-50, 50) * this.s, py + U.rand(-40, 40) * this.s, 4, this.s,
        PAL_LICORNE.criniere[i % PAL_LICORNE.criniere.length]);
    }
    this.textes.add(T('STYLE : ') + STYLES[st].nom + T(' !'), px + 40 * this.s, py - 60 * this.s, '#FF7AD9', 42);
    if (typeof UI !== 'undefined') UI.bandeau(T('STYLE : ') + STYLES[st].nom + T(' !'), 2.2);
    if (this.palettesRun >= 6) this.succes('kaleidoscope');
  },

  finPouvoir() {
    if (!this.pouvoir) return;
    const ty = this.pouvoir.type;
    this.pouvoir = null;
    Au.finPouvoir();
    this.particules.fumee(this.dino.x, this.dino.y - 60 * this.s, this.s);
    if (ty === 'ailes' || ty === 'licorne') { this.dino.vol = false; }
  },

  /* ---------- Contrôle espace ---------- */
  espaceBas() {
    if (this.etat !== 'joue') return;
    if (this.mode3d && typeof M3D !== 'undefined') { M3D.espaceBas(); return; }
    const d = this.dino;
    if (d.vol) {
      d.vy = CFG.VOL_IMPULSION * this.s;
      d.battement++; d.monter = true;
      Au.battement();
      this.particules.add({ x: d.x - 20 * this.s, y: d.y - 70 * this.s, vx: -120 * this.s, vy: 60 * this.s, vie: .4, tmax: .4, taille: 6 * this.s, couleur: '#FFFFFF', type: 'etoile' });
      return;
    }
    d.tampon = CFG.TAMPON;
    if (!d.auSol && d.coyote <= 0) return;
    this.saut();
  },

  saut() {
    const d = this.dino;
    /* v1.10 code secret SUPER SAUT : impulsion ×1,5 (physique recalibrée
       par le maintien — le plafond d'écran fait le reste) */
    d.vy = CFG.SAUT * this.s * (CHEATS.saut ? 1.5 : 1);
    d.auSol = false; d.coyote = 0; d.maintien = 0;
    d.sq = -0.14;
    Au.saut();
    this.particules.poussiere(d.x, this.gy, 6, this.s, '#E8DCC8');
    if (!Save.data.succes.premier_saut) this.succes('premier_saut');
  },

  espaceHaut() { /* le relâchement coupe le maintien */ },

  /* ---------- Succès ---------- */
  succes(id) {
    if (CHEATS.triche()) return;   /* v1.10 : pas de succès en cas de triche */
    if (Save.data.succes[id]) return;
    const a = ACH.find(x => x.id === id);
    if (!a) return;
    Save.data.succes[id] = true;
    Save.save();
    /* v1.15.7 — JEU ORIGINAL (épuré par principe) : le succès se débloque
       (compté, sauvegardé) mais reste INVISIBLE ET SILENCIEUX — aucun toast
       Dinochrono sur le désert de 2014 : le classique n'affichait que le
       score, et le toast, peint par les matériaux du style choisi, aurait
       fait repasser le choix du mode graphique par-dessus le classique. */
    if (this.original) return;
    Au.succes();
    if (typeof UI !== 'undefined' && UI.toastSucces) UI.toastSucces(a);
  },

  /* ---------- Boucle principale ---------- */
  maj(dt) {
    this.t += dt;
    if (this.secousse > 0) this.secousse = Math.max(0, this.secousse - dt * 2.2);
    if (this.flashEre > 0) this.flashEre = Math.max(0, this.flashEre - dt * 1.6);
    /* v1.9 : horloge de la transition progressive d'époque (2D et 3D) */
    if (this.trans) { this.trans.t += dt; if (this.trans.t >= this.trans.duree) this.trans = null; }

    // horloge du cycle jour/nuit (figée en pause / mort / fin de tableau)
    if (['titre', 'menu', 'niveaux', 'dinos', 'options', 'succes', 'aide', 'obstacles', 'intro', 'joue'].includes(this.etat)) {
      this.cycleT += dt;
      this.nuit = this.facteurNuit();
      this.calculerPalette(false);
    }

    switch (this.etat) {
      case 'titre': case 'menu': case 'niveaux': case 'dinos': case 'options': case 'succes': case 'aide': case 'obstacles':
        this.scrollX += 80 * this.s * dt;
        this.dino.phase += dt * 9;
        this.dino.y = this.gy; this.dino.auSol = true;
        this.dino.x = Math.max(this.W * CFG.DINO_X, 120);
        this.ambiance(dt);
        this.particules.maj(dt);
        break;
      case 'intro':
        this.introT += dt;
        this.ambiance(dt); this.particules.maj(dt);
        if (this.introT > 2.7) {
          this.etat = 'joue';
          /* v1.13 BRUITAGE : le dino RUGIT au départ et l'époque s'entend
             (JEU ORIGINAL épuré : ni l'un ni l'autre) */
          if (!this.original) { Au.rugissement(); Au.amb(this.era.id); }
        }
        break;
      case 'joue':
        this.mode3d && typeof M3D !== 'undefined' ? M3D.majPartie(dt) : this.majPartie(dt);
        this.bruitageCourse(dt);   /* v1.13 : pas, grognements, battements */
        /* v1.13 : filet de sécurité — l'ambiance démarre même si l'intro a
           été sautée (debug ?etat=joue) */
        if (!this.original && !Au.ambActive()) Au.amb(this.era.id);
        break;
      case 'pause': break;
      case 'cinematique':
      /* v1.10 : cinématique de fin de course infinie — cf. majCine */
        this.majCine(dt);
        break;
      case 'mort':
        this.mortT += dt; this.carteT += dt;
        this.particules.maj(dt);
        /* v1.13 : la foule de la parade s'en va avec elle (pas sous la carte) */
        if (this.defaiteCine && !this._fouleEteinte && this.mortT > this.defaiteCine.duree) {
          this._fouleEteinte = true; Au.foule(false);
        }
        break;
      case 'finNiveau': case 'victoire':
        this.carteT += dt;
        this.particules.maj(dt);
        if (this.etat === 'victoire' && U.chance(dt * 6)) this.confetti();
        break;
    }
    this.textes.maj(dt);
    this.etiquettes.maj(dt);
    /* v1.13 : les ambiances ne jouent qu'aux états qui les méritent */
    if (Au.ambActive() && !['intro', 'joue'].includes(this.etat)) Au.ambStop();
    if (Au.fouleActive() && !['mort', 'cinematique'].includes(this.etat)) Au.foule(false);
  },

  /* v1.13 — BRUITAGES DE COURSE DU DINO (2D comme 3D, hors JEU ORIGINAL) :
     - PAS au sol : un par demi-foulée, alternés gauche/droite, limités à
       ~7/s pour rester une texture et non un mitraillette ;
     - GROGNEMENT : rare (toutes les 11-22 s), très discret ;
     - BATTEMENTS D'AILES : le ptérodactyle bat un coup doux une fois sur
       deux en l'air (le pouvoir AILES garde ses battements à l'appui). */
  bruitageCourse(dt) {
    if (this.original) return;
    const d = this.dino;
    if (!d.mort) {
      if (d.auSol) {
        const ip = Math.floor(d.phase / Math.PI);
        if (d._pas !== ip) {
          d._pas = ip;
          const mtn = performance.now();
          if (mtn - (d._pasT || 0) > 140) { d._pasT = mtn; Au.pas((ip % 2) === 0); }
        }
      } else if (especeDe(peauDino()) === 'ptero') {
        const cyc = Math.floor(this.t * 11 / (Math.PI * 2));
        if (cyc !== d._bat && (cyc % 2) === 0) { d._bat = cyc; Au.battementDoux(); }
      }
      this._tGrogne = (this._tGrogne === undefined) ? U.rand(10, 18) : (this._tGrogne - dt);
      if (this._tGrogne <= 0) { this._tGrogne = U.rand(11, 22); Au.grogne(); }
    }
  },

  /* v1.13 — arrivée d'une nouvelle époque (2D et 3D) : rugissement +
     bascule de l'ambiance sonore sur la nouvelle époque */
  nouvelleEpoqueSonore(ei) {
    if (this.original) return;
    Au.rugissement();
    Au.amb(ERAS[ei] ? ERAS[ei].id : this.era.id);
  },

  vitesseCourante() {
    const o = Save.data.opts;
    let base, rampe;
    if (this.original) {
      /* v1.7 JEU ORIGINAL : accélération progressive fidèle — la vitesse
         grimpe sans arrêt puis se plafonne (l'équivalent du 6 → 13
         du classique, en unités Dinochrono). */
      base = 340 + 320 * U.clamp(this.dist / 2600, 0, 1);
      rampe = 1;
    } else if (this.infini) {
      /* v1.7 : ACCÉLÉRATION PROGRESSIVE — en course infinie, la croissance
         de la vitesse peut monter jusqu'à ×1,49 de la vitesse de départ. */
      base = 430 + Math.min(this.dist / 60, 140) * (o.accel ? 1.5 : 1);
      rampe = 1;
    } else {
      base = 400 + (this.niveau - 1) * 30;
      /* v1.7 : ACCÉLÉRATION PROGRESSIVE (comme le jeu original) — la course
         démarre doucement puis la vitesse grimpe sans arrêt jusqu'au
         portail : la rampe monte à ×1,5 au lieu de ×1,0. */
      rampe = 0.78 + (o.accel ? 0.72 : 0.22) * U.clamp(this.dist / this.cible, 0, 1);
    }
    let v = base * rampe * o.vitesse;
    if (this.pouvoir && this.pouvoir.type === 'sablier') v *= 0.55;
    if (CHEATS.lent) v *= 0.6;   /* v1.10 : code secret RALENTI */
    /* facteur d'accélération live (HUD) : vitesse actuelle / vitesse de départ */
    this.vRef = base * (this.original || this.infini ? 1 : 0.78) * o.vitesse;
    this.vFact = v / this.vRef;
    return v * this.s;
  },

  majPartie(dt) {
    const d = this.dino;
    this.v = this.vitesseCourante();
    this.scrollX += this.v * dt;
    this.dist += this.v * dt / (CFG.METRE * this.s);
    this.pts = Math.floor(this.dist) + this.bonusPts;

    // bot de test
    if (DBG.bot) this.bot(dt);

    // physique du dino
    d.phase += dt * (6 + this.v / (30 * this.s));
    if (d.vol) {
      const grav = CFG.VOL_GRAVITE * this.s;
      d.vy += grav * dt;
      d.monter = false;
      const plafond = this.H * 0.22;
      if (d.y - 120 * this.s < plafond && d.vy < 0) d.vy = 0;
    } else {
      const enMontee = d.vy < 0 && d.maintenu;
      if (enMontee && d.maintien < CFG.MAINTIEN_MAX) {
        d.maintien += dt; d.vy += CFG.GRAVITE_MAINTENU * this.s * dt;
        // petites étincelles : le dino « charge » son grand saut pendant l'appui
        if (U.chance(dt * 16)) this.particules.add({
          x: d.x + U.rand(-28, 46) * this.s, y: d.y - U.rand(0, 40) * this.s,
          vx: U.rand(-30, 50) * this.s, vy: -U.rand(120, 220) * this.s,
          vie: .38, tmax: .38, taille: U.rand(4, 7) * this.s,
          couleur: peauDino().corps, type: 'etoile',
        });
      }
      else d.vy += CFG.GRAVITE * this.s * dt * (CHEATS.lune ? 0.55 : 1);   /* v1.10 : GRAVITÉ LUNAIRE */
      if (d.vy > 0) d.maintenu = false;
      d.tampon -= dt; d.coyote -= dt;
      if (d.tampon > 0 && (d.auSol || d.coyote > 0)) { this.saut(); d.tampon = 0; }
    }
    d.y += d.vy * dt;
    if (d.y >= this.gy) {
      if (!d.auSol && d.vy > 400 * this.s) {
        d.sq = 0.2; Au.atterrissage();
        this.particules.poussiere(d.x, this.gy, 8, this.s);
      }
      d.y = this.gy; d.vy = 0; d.auSol = true; d.coyote = CFG.COYOTE;
    } else d.auSol = false;
    d.sq = U.lerp(d.sq, 0, dt * 9);
    d.battement += 0;

    // trainée arc-en-ciel / poussière
    if (this.pouvoir && this.pouvoir.type === 'licorne' && U.chance(dt * 30)) {
      const cols = PAL_LICORNE.criniere;
      this.particules.arcenciel(d.x - 30 * this.s, d.y - 50 * this.s - Math.random() * 60 * this.s, this.s, cols[U.randi(0, 4)]);
    }
    if (d.auSol && U.chance(dt * 7)) this.particules.poussiere(d.x - 40 * this.s, this.gy, 1, this.s, U.hexA(this.pal.tache, .8));

    // ambiances
    this.ambiance(dt);

    // pouvoirs
    if (this.pouvoir) {
      if (!CHEATS.infinis) this.pouvoir.t -= dt;   /* v1.10 : POUVOIRS INFINIS */
      if (this.pouvoir.t <= 0) this.finPouvoir();
      if (this.pouvoir && this.pouvoir.type === 'feu') {
        this.prochainFeu -= dt;
        if (this.prochainFeu <= 0) {
          this.prochainFeu = 0.55;
          this.boules.add(d.x + 60 * this.s, d.y - 80 * this.s, this.s);
          Au.bouleFeu();
        }
      }
    }
    this.boules.maj(dt, this.v, this.W, this.s);

    // apparitions
    this.apparitions(dt);

    /* v1.11 : mots cachés peints dans les décors + boss de fin d'époque
       (course infinie — cf. secrets.js / boss.js) */
    if (typeof Secrets !== 'undefined') Secrets.maj2D(this, dt);
    if (typeof BOSS !== 'undefined') BOSS.maj(this, dt);
    /* v1.12 : gags premium — l'interactif garanti de l'époque + les
       easter eggs tirés (course infinie uniquement, cf. gags.js) */
    if (typeof GAGS !== 'undefined' && GAGS.maj) GAGS.maj(this, dt, 0);

    // déplacement des obstacles & collisions
    const bd = this.boiteDino();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= this.v * dt;
      if (o.alt) o.bob = Math.sin(this.t * 3 + o.phase) * 8 * this.s;
      if (o.x + o.w * this.s < -80) { this.obstacles.splice(i, 1); continue; }
      if (o.briser) continue;
      const bo = this.boiteObstacle(o);
      // boules de feu
      for (const b of this.boules.liste) {
        if (!o.alt && b.x > o.x && b.x < o.x + o.w * this.s) { this.briserObstacle(o, i); break; }
      }
      if (o.briser) continue;
      if (seTouche(bd, bo)) {
        if (this.pouvoir && this.pouvoir.type === 'licorne') {
          this.particules.etincelle(o.x + o.w * this.s / 2, bo.y + bo.h / 2, 6, this.s, '#FFD23F');
        } else if (this.pouvoir && this.pouvoir.type === 'cornes' && !o.alt) {
          this.briserObstacle(o, i);
        } else if (this.pouvoir && this.pouvoir.type === 'sablier') {
          // le sablier ne protège pas, mais laisse une chance : petite secousse d'avertissement
          this.secousse = Math.max(this.secousse, .3);
          if (!DBG.dieu && !CHEATS.invincible) { this.mort(o); return; }
        } else {
          if (!DBG.dieu && !CHEATS.invincible) { this.mort(o); return; }
        }
      }
    }

    // items
    const magnet = this.pouvoir && this.pouvoir.type === 'licorne';
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= this.v * dt; it.t += dt;
      if (magnet) {
        const dx = d.x + 20 * this.s - it.x, dy = (d.y - 70 * this.s) - it.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < (300 * this.s) ** 2) { it.x += dx * dt * 6; it.y += dy * dt * 6; }
      }
      const bi = boite(it.x - 30 * this.s, it.y - 30 * this.s, 60 * this.s, 60 * this.s, .2);
      if (seTouche(bd, bi)) {
        this.donnerPouvoir(it.type);
        this.items.splice(i, 1); continue;
      }
      if (it.x < -60) this.items.splice(i, 1);
    }

    // portail de fin — v1.10 : en COURSE INFINIE, un PORTAIL DE FIN apparaît
    // après un TOUR COMPLET des époques : la course est « terminée » et la
    // cinématique de fin récompense le marathon.
    if (!this.portail && !this.original
      && ((this.infini && this.dist >= this.FIN_DIST) || (!this.infini && this.dist >= this.cible))) {
      this.portail = { x: this.W + 150 * this.s };
      try { Journal.marqueur('portail de fin apparu (2D) — distance ' + Math.round(this.dist) + ' m'); } catch (e) { }
      Au.portail();
      this.textes.add(this.infini ? T('LE PORTAIL DE FIN !') : T('LE PORTAIL !'), this.W / 2, this.gy - 260 * this.s, this.pal.accent, 46);
    }
    if (this.portail) {
      this.portail.x -= this.v * dt;
      if (this.portail.x <= d.x + 30 * this.s) {
        if (this.infini) this.finCourseInfinie(); else this.finNiveau();
        return;
      }
    }

    // succès « Chauve-souris d'or » : traverser une nuit complète d'une traite
    if (cycleOpt() === CYCLES[0] && DBG.nuit === undefined) {
      if (!this.aVuNuit && this.nuit > .85) this.aVuNuit = true;
      else if (this.aVuNuit && this.nuit < .12) { this.aVuNuit = false; this.succes('chauve_souris'); }
    }

    // mode infini : changement d'époque — v1.9 : PROGRESSIF (cross-fade des
    // couches + palette qui interpole ; plus de flash blanc sec)
    if (this.infini) {
      const ei = Math.floor(this.dist / 2600) % ERAS.length;
      if (ei !== this.eraIdx) {
        this.setEreProgressif(ei);
        Au.musique(ei);
        this.nouvelleEpoqueSonore(ei);   /* v1.13 : rugissement + ambiance */
        if (typeof UI !== 'undefined') UI.bandeau(T('ÉPOQUE ') + (ei + 1) + ' : ' + this.era.nom, 2.6);
      }
      if (this.dist >= 3000) this.succes('infini3000');
      if (!CHEATS.triche() && this.dist > (Save.data.infiniRecord || 0) && Math.floor(this.dist) % 500 === 0) Save.data.infiniRecord = Math.floor(this.dist);
    }

    /* popups d'anachronismes (espacés d'au moins 1,4 s) — v1.10 : l'époque
       JEU ORIGINAL n'en a PAS (undefined) : garde-fou, le bandeau n'a jamais
       reçu de texte indéfini (plantage rBandeau latent au-delà de 26 km) */
    if (this.anachroQueue.length && this.dist >= this.anachroQueue[0]
      && this.t - (this.dernierBandeau || 0) > 1.4
      && this.era.anachros && this.era.anachros.length) {
      this.dernierBandeau = this.t;
      this.anachroQueue.shift();
      const txt = this.era.anachros[this.anachroQueue.length % this.era.anachros.length];
      if (typeof UI !== 'undefined') UI.bandeau(txt, 4.6);
    }

    this.particules.maj(dt);
    this.etiquettes.maj(dt);

    // sauvegarde périodique
    this.tempsSansSauv += dt;
    if (this.tempsSansSauv > 6) { this.tempsSansSauv = 0; Save.save(); }
  },

  ambiance(dt) {
    /* JEU ORIGINAL : ciel parfaitement nu — aucune particule d'ambiance
       (le classique est épuré ; la poussière d'atterrissage reste). */
    if (this.era && this.era.id === 'original') return;
    this.prochainAmb -= dt;
    if (this.prochainAmb > 0) return;
    this.prochainAmb = 0.22;
    const s = this.s;
    switch (this.ambType) {
      case 'feuilles':
        if (U.chance(.8)) this.particules.ambiance(this.W + 20, U.rand(0, this.gy - 60 * s), s, 'rond', U.chance(.5) ? '#7FAF5A' : '#C9E08A');
        break;
      case 'sable':
        this.particules.ambiance(this.W + 20, this.gy - U.rand(6, 90) * s, s, 'rond', U.hexA(this.pal.tache, .7));
        break;
      case 'fumee':
        this.particules.fumee(U.rand(0, this.W), this.gy - U.rand(0, 30) * s, s, U.hexA('#B9B0A0', .35));
        break;
      case 'etoiles':
        if (U.chance(.7)) this.particules.ambiance(U.rand(0, this.W), U.rand(0, this.H * .6), s, 'etoile', U.chance(.5) ? '#FFE14D' : this.pal.accent);
        break;
      case 'pluie':
        this.particules.ambiance(U.rand(0, this.W), -10, s, 'pluie', U.hexA('#00D9FF', .5));
        break;
    }
    // lucioles nocturnes : dans toutes les époques, dès que la nuit tombe
    if (this.nuit > .35 && U.chance(.45)) {
      this.particules.ambiance(this.W + 20, this.gy - U.rand(20, 260) * s, s, 'luciole', '#D9FF8A');
    }
  },

  apparitions(dt) {
    // obstacles
    this.prochObst -= dt;
    if (this.prochObst <= 0 && (this.infini || this.original || !this.portail)) {
      if (this.mode3d && typeof M3D !== 'undefined') M3D.spawnObstacle();
      else this.spawnObstacle();
      const diff = (this.infini || this.original) ? Math.min(this.dist / 4000, 1) : this.niveau / 10;
      // la difficulté choisie dilate ou resserre l'espacement entre les obstacles
      const base = (U.rand(0.62, 1.25) - diff * 0.28) * difficulte().mult;
      this.prochObst = Math.max(0.48, base / Math.sqrt(Save.data.opts.vitesse));
    }
    // items (pas d'items en JEU ORIGINAL — l'original n'en avait pas)
    if (!this.original) {
      this.prochItem -= dt;
      if (this.prochItem <= 0) {
        this.prochItem = U.rand(4.5, 9);
        if (this.mode3d && typeof M3D !== 'undefined') M3D.spawnItem();
        else this.spawnItem();
      }
      /* v1.10 code secret PLUIE DE PIÈCES : une pièce tombe régulièrement */
      if (CHEATS.pluie) {
        this.prochPluie = (this.prochPluie || 0) - dt;
        if (this.prochPluie <= 0) {
          this.prochPluie = 0.55;   /* pluie dense : une pièce toutes les ~0,55 s */
          const s = this.s;
          if (this.mode3d && typeof M3D !== 'undefined') {
            const it = { type: 'piece', d: this.mode3d ? M3D.SPAWN_D : this.W, zw: U.rand(-.8, .8) * (this.mode3d ? M3D.TRACK_HW * .85 : 0), altW: U.rand(60, 300), t: Math.random() * 6, x: this.W + 80 * s, y: this.gy - U.rand(80, 380) * s };
            this.items.push(it);
          } else {
            const it = { type: 'piece', x: this.W + 80 * s, y: this.gy - U.rand(60, 380) * s, t: Math.random() * 6 };
            this.items.push(it);
          }
        }
      }
    }
    // v1.9 : PALETTES du DÉLIRE GRAPHIQUE — le bonus qui change le style
    if (this.delire) {
      this.prochPalette -= dt;
      if (this.prochPalette <= 0) {
        this.prochPalette = U.rand(6, 11);
        if (this.mode3d && typeof M3D !== 'undefined') M3D.spawnPalette();
        else this.spawnPalette();
      }
    }
  },

  spawnObstacle() {
    const era = this.era;
    const airsJour = era.airs, airsNuit = era.airsNuit || [];
    const solsJour = era.obstacles, solsNuit = era.obstaclesNuit || [];
    // la nuit, la population d'obstacles CHANGE (v1.3)
    const n = this.nuit;
    const pNuit = n > .8 ? .78 : n > .55 ? .6 : n > .3 ? .35 : 0;
    const air = U.chance(this.obstacles.length > 2 ? 0.3 : 0.22)
      && ((n > .55 && airsNuit.length) || airsJour.length);
    let def, alt = null;
    if (air) {
      const nocturne = n > .55 && airsNuit.length > 0 && U.chance(pNuit);
      const liste = nocturne ? airsNuit : airsJour;
      def = U.choice(liste); alt = def.alt;
    } else {
      const nocturne = solsNuit.length > 0 && U.chance(pNuit);
      const liste = nocturne ? solsNuit : solsJour;
      def = U.choice(liste);
      // pondération légère : l'anachronisme apparaît un peu moins souvent
      if (def.ana && U.chance(.5)) { const autres = liste.filter((o) => !o.ana); if (autres.length) def = U.choice(autres); }
    }
    const s = this.s;
    const o = {
      def, k: def.k, w: def.w, h: def.h, alt,
      x: this.W + 100 * s,
      y: alt ? this.gy - (alt === 'haut' ? CFG.HAUTEURS_AIR.haut : CFG.HAUTEURS_AIR.bas) * s : this.gy,
      phase: Math.random() * 6, briser: false,
    };
    this.obstacles.push(o);
    if (!this.original && !this.vus[def.k + (alt || '')]) {
      this.vus[def.k + (alt || '')] = true;
      if (alt === 'haut') this.etiquettes.add(o, def.nom, T('Ne saute pas : passe dessous !'));
      else this.etiquettes.add(o, def.nom, def.blague);
    }
    this.marquerVu(def, alt);
  },

  /* v1.10 — journal de la course : chaque obstacle rencontré est noté par
     époque (pour la CINÉMATIQUE DE FIN : « tous les personnages et obstacles
     rencontrés »). Partagé 2D/3D : appelé par les deux générateurs. */
  marquerVu(def, alt) {
    if (!def) return;
    const k = def.k + (alt || '');
    const lst = this.vusList[this.eraIdx] || (this.vusList[this.eraIdx] = []);
    if (lst.some((e) => e.k === k)) return;
    lst.push({ def, alt: alt || null });
  },

  spawnItem() {
    const s = this.s;
    let type;
    const r = Math.random();
    if (r < .5) type = 'piece';
    else if (r < .62) type = 'ailes';
    else if (r < .74) type = 'feu';
    else if (r < .85) type = 'cornes';
    else if (r < .92) type = 'sablier';
    else type = 'licorne';
    const haut = U.chance(.5);
    const it = {
      type,
      x: this.W + 80 * s,
      y: this.gy - (haut ? U.rand(230, 320) : U.rand(110, 170)) * s,
      t: Math.random() * 6,
    };
    // pas d'item dans un obstacle proche
    for (const o of this.obstacles) {
      if (Math.abs(o.x - it.x) < 260 * s) return;
    }
    this.items.push(it);
  },

  /* v1.9 — DÉLIRE GRAPHIQUE : la PALETTE, bonus qui fait tourner le style */
  spawnPalette() {
    const s = this.s;
    const it = {
      type: 'palette',
      x: this.W + 80 * s,
      y: this.gy - U.rand(120, 260) * s,
      t: Math.random() * 6,
    };
    for (const o of this.obstacles) {
      if (Math.abs(o.x - it.x) < 260 * s) return;
    }
    this.items.push(it);
  },

  boiteDino() {
    const d = this.dino, s = this.s;
    const w = 78 * s, h = (d.vol ? 100 : 112) * s;
    return boite(d.x + 6 * s, d.y - h, w, h, .3, .18);
  },
  boiteObstacle(o) {
    const s = this.s;
    const h = o.h * s, w = o.w * s;
    const bob = o.alt ? (o.bob || 0) : 0;
    return boite(o.x + w / 2, o.y + bob - h, w, h, .26, .3);
  },

  briserObstacle(o, idx) {
    o.briser = true;
    this.obstacles.splice(idx, 1);
    this.bonusPts += 20;
    Au.briser();
    this.secousse = Math.max(this.secousse, .35);
    const s = this.s;
    const p = this.mode3d && typeof M3D !== 'undefined' ? M3D.proj(o.zw, (o.altW || 0) + o.h / 2, o.d) : null;
    const cx = p ? p.x : o.x + o.w * s / 2, cy = p ? p.y : o.y - o.h * s / 2;
    this.particules.eclat(cx, cy, 12, s, this.pal.accent);
    this.particules.fumee(cx, cy, s);
    this.textes.add('+20', cx, cy - 30 * s, '#FFD23F', 30);
  },

  mort(o) {
    const d = this.dino;
    d.mort = true;
    Au.musiqueStop(); Au.impact(); Au.ambStop();   /* v1.13 : l'époque se tait */
    this.secousse = 1;
    this.etat = 'mort'; this.mortT = 0; this.carteT = 0;
    this.particules.eclat(d.x, d.y - 60 * this.s, 14, this.s, peauDino().corps);
    this.ligneMort = U.choice(this.era.morts);
    this.causeMort = o && o.def ? o.def.nom : '';
    /* v1.11 — CINÉMATIQUE DE DÉFAITE : la mini-parade « les obstacles se
       moquent de toi ». Le tueur ouvre le défilé, suivi des derniers
       obstacles/personnages rencontrés dans l'époque (journal vusList) —
       chacun reçoit SA moquerie peinte en bulle. Courte (~5 s) et
       skippable (ESPACE court). Pas en JEU ORIGINAL (épuré par principe). */
    this.defaiteCine = null;
    if (!this.original && typeof MOQUERIES !== 'undefined') {
      let liste = (this.vusList[this.eraIdx] || []).slice(-6);
      if (o && o.def) {
        const cle = o.def.k + (o.alt || o.def.alt || '');
        liste = [{ def: o.def, alt: (o.alt !== undefined ? o.alt : (o.def.alt || null)) }]
          .concat(liste.filter((e) => (e.def.k + (e.alt || '')) !== cle));
      }
      if (!liste.length)
        liste = (this.era.obstacles || []).slice(0, 3).map((dd) => ({ def: dd, alt: null }));
      liste = liste.slice(0, 6).map((e, j) => ({
        def: e.def, alt: e.alt || null,
        moquerie: (j === 0 && typeof MOQUERIE_TUEUR !== 'undefined')
          ? MOQUERIE_TUEUR(e.def.nom)
          : MOQUERIES[(j + Math.floor(Math.random() * MOQUERIES.length)) % MOQUERIES.length](e.def.nom),
      }));
      /* v1.12 — PARADE PLUS LENTE : retour client « la parade des
         vainqueurs défile trop rapidement, on n'a pas le temps de lire
         les gags dans les bulles ». La cadence est calibrée sur la
         ZONE LISIBLE de rParadeDefaite (W − 340·s px de large) pour
         garantir ~4,5 s de LECTURE par bulle, quelle que soit la
         taille d'écran (avant : ~2,7 s). La durée totale se déduit de
         la même géométrie que le rendu ; la parade reste skippable
         d'un tap. (5-6 figurants : ~10-11 s ; 1 figurant : ~5 s.) */
      const nbF = liste.length;
      const espM = Math.max(230 * this.s, (this.W - this.W * .34) / Math.max(1, nbF - 1));
      const zoneLisible = Math.max(1, this.W - 340 * this.s);
      const vxM = zoneLisible / 4.5;                      /* px/s — lecture garantie */
      const dureeM = .8 + (this.W + 320 * this.s + (nbF - 1) * espM - this.W * .1) / vxM;
      this.defaiteCine = { t: 0, duree: dureeM, fini: false, liste, eraIdx: this.eraIdx, delire: this.delire };
      this._fouleEteinte = false; Au.foule(true);   /* v1.13 : le public de la parade */
    }
    // record — v1.10 : AUCUN record en cas de triche (codes secrets actifs)
    if (CHEATS.triche()) { Save.save(); return; }
    if (this.original) {
      if (this.pts > (Save.data.originalRecord || 0)) Save.data.originalRecord = this.pts;
    } else if (this.infini) {
      if (this.dist > (Save.data.infiniRecord || 0)) Save.data.infiniRecord = Math.floor(this.dist);
    } else {
      const b = Save.data.best[this.niveau] || {};
      if (this.pts > (b.pts || 0)) Save.data.best[this.niveau] = { pts: this.pts, dist: Math.floor(this.dist) };
    }
    if (this.pts >= 1000) this.succes('mille_points');
    Save.save();
  },

  finNiveau() {
    /* v1.15.8 (retour client : « le jeu plante en 3D, tableau western, quand
       on arrive au portail de fin de tableau ») : LE DÉNOUEMENT D'ABORD —
       points, record, état et sauvegarde sont posés AVANT tout habillage.
       Avant, un incident dans un effet sonore ou un succès (aucun try/catch)
       laissait la partie « en jouant » les pieds dans le portail, l'exception
       relancée à chaque image par le même franchissement. Désormais chaque
       habillage est isolé, journalisé (journal.js) et ne peut rien casser ;
       et la boucle principale elle-même est protégée (main.js surErreur). */
    this.bonusPts += 100;
    this.pts = Math.floor(this.dist) + this.bonusPts;
    const b = Save.data.best[this.niveau] || {};
    if (this.pts > (b.pts || 0)) Save.data.best[this.niveau] = { pts: this.pts, dist: Math.floor(this.dist) };
    this.carteT = 0;
    const victoire = this.niveau >= 10;
    if (victoire) Save.data.aventureFinie = true;
    else Save.data.debloque = Math.max(Save.data.debloque, this.niveau + 1);
    this.etat = victoire ? 'victoire' : 'finNiveau';
    Save.save();
    try { Journal.marqueur('portail de fin FRANCHI — ' + (this.mode3d ? '3D ' : '2D ') + 'tableau ' + this.niveau
      + ' (' + (this.era && this.era.id) + ') terminé, ' + Math.round(this.dist) + ' m, ' + this.pts + ' pts'
      + (victoire ? ' — AVENTURE TERMINÉE' : '')); } catch (e) { }
    try { Au.musiqueStop(); Au.niveauFini(); Au.ambStop(); }
    catch (e) { try { Journal.erreur(e, 'finNiveau/son'); } catch (e2) { } }
    try {
      if (this.niveau >= 5) this.succes('ere5');
      if (Save.data.opts.vitesse >= 1.5) this.succes('turbo');
      if (Save.data.opts.difficulte >= 3) this.succes('furie');
      if (this.pts >= 1000) this.succes('mille_points');
      if (victoire) {
        this.succes('fin');
        Au.gagne();
        for (let i = 0; i < 40; i++) this.confetti();
      }
    } catch (e) { try { Journal.erreur(e, 'finNiveau/succès'); } catch (e2) { } }
  },

  /* v1.10 — FIN DE LA COURSE INFINIE : le portail de fin est franchi après
     un TOUR COMPLET des époques. Records figés, succès « marathonien »,
     puis CINÉMATIQUE DE FIN : la parade de tous les obstacles et personnages
     rencontrés, dans le style graphique choisi (en DÉLIRE GRAPHIQUE, la
     cinématique MÉLANGE un peu tous les styles). */
  finCourseInfinie() {
    if (!CHEATS.triche()) {
      if (this.dist > (Save.data.infiniRecord || 0)) Save.data.infiniRecord = Math.floor(this.dist);
      this.succes('marathonien');
    }
    Save.save();
    Au.musiqueStop();
    Au.portail();
    this.cine = {
      t: 0, etape: 0,
      styleBase: (Save.data.opts.style | 0),      /* restitué à la sortie */
      delire: this.delire,
      infini: true, mode3d: this.mode3d,
      dist: Math.floor(this.dist), pts: Math.floor(this.dist) + this.bonusPts,   /* v1.10 : recalculés (maj pas encore passée) */
      palettes: this.palettesRun || 0,
      vus: this.vusList,                          /* {eraIdx: [{def, alt}]} */
      scroll: 0,
    };
    this.etat = 'cinematique';
    try { Journal.marqueur('PORTAIL DE FIN de la course infinie franchi — ' + Math.floor(this.dist) + ' m, cinématique'); } catch (e) { }
    Au.foule(true);   /* v1.13 : le public de la parade du temps */
    this.portail = null;
    this.defaiteCine = null;   /* v1.11 : la course est finie en gloire, pas en défaite */
    this.obstacles.length = 0; this.items.length = 0;
    this.particules.liste.length = 0;
  },

  /* v1.10 — avancement de la cinématique (appelé par Jeu.maj) :
     étape 0 = carte d'ouverture (le dino franchit le portail en gloire),
     étape 1 = la parade des époques/obstacles, étape 2 = carte MERCI.
     En DÉLIRE GRAPHIQUE, la parade MÉLANGE un peu tous les styles : le style
     global avance d'un cran à chaque époque traversée (post-traitement et
     palettes suivent — le monde entier se repeint au fil du défilé). */
  majCine(dt) {
    const c = this.cine;
    if (!c) { this.etat = 'menu'; return; }
    c.t += dt;
    c.scroll += dt * 340 * this.s;
    if (c.etape === 0 && c.t > 3.2) { c.etape = 1; c.t = 0; c.scroll = 0; }
    else if (c.etape === 1) {
      const eras = this._cineEras();
      const BW = 2.6 * 340 * this.s;
      const iEra = U.clamp(Math.floor((c.scroll + this.W * .42) / BW), 0, eras.length - 1);
      /* changement de vignette → musique de l'époque + style suivant (délire) */
      if (c._iEra !== iEra) {
        c._iEra = iEra;
        Au.musique(eras[iEra]);
        if (c.delire) Save.data.opts.style = (iEra + 1) % 6;
      }
      const duree = 2.6 * eras.length + 1.6;
      if (c.t > duree) { c.etape = 2; c.t = 0; Au.musiqueStop(); Au.gagne(); }
    }
    else if (c.etape === 2 && c.t > 9) { this.quitterCine(); return; }
    if (U.chance(dt * 6)) this.confetti();
    this.particules.maj(dt);
  },

  /* époques traversées (dans l'ordre) pour la parade — v1.10 */
  _cineEras() {
    const c = this.cine || { vus: {} };
    const lst = [];
    for (let i = 0; i < ERAS.length; i++) {
      if (ERAS[i].id === 'original') continue;
      lst.push(i);
    }
    return lst;
  },

  /* sortie de la cinématique (fin automatique, ou ESPACE maintenu) :
     restitue le style du joueur puis revient au menu */
  quitterCine() {
    if (this.cine) Save.data.opts.style = this.cine.styleBase;
    this.cine = null;
    Au.foule(false);   /* v1.13 */
    if (typeof UI !== 'undefined') UI.entrer('menu');
    else this.etat = 'menu';
  },

  /* sauter la parade → carte finale (ESPACE court pendant la cinématique) */
  cineSkip() {
    const c = this.cine;
    if (!c) return;
    if (c.etape < 2) { c.etape = 2; c.t = 0; Au.gagne(); }
    else this.quitterCine();
  },

  /* v1.10 — code secret « SÉANCE DE FIN » : déclenche la cinématique
     immédiatement. Rejoue la course en cours si elle est infinie ; sinon,
     ouvre une course infinie virtuelle déjà peuplée du bestiaire (la parade
     « de tous les personnages et obstacles » sans 28 km de course). */
  seanceFin() {
    const estInfinie = this.infini && ['joue', 'pause'].includes(this.etat);
    if (!estInfinie) {
      this.demarrer('infini', undefined, this.mode3d);
      /* peupler le journal : 3 obstacles par époque (jour + air) */
      for (let i = 0; i < ERAS.length; i++) {
        const era = ERAS[i];
        if (era.id === 'original') continue;
        this.eraIdx = i; this.era = era;
        const pool = (era.obstacles || []).slice(0, 3);
        (era.airs || []).slice(0, 1).forEach((d) => { if (!pool.includes(d)) pool.push(d); });
        for (const def of pool) this.marquerVu(def, def.alt || null);
      }
      this.dist = this.FIN_DIST;
    } else {
      this.dist = Math.max(this.dist, this.FIN_DIST);
    }
    this.finCourseInfinie();
  },

  confetti() {
    const cols = ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF', '#C89BFF'];
    this.particules.add({
      x: U.rand(0, this.W), y: U.rand(-40, this.H * .3),
      vx: U.rand(-60, 60) * this.s, vy: U.rand(40, 160) * this.s,
      vie: U.rand(1.5, 3), tmax: 3, taille: U.rand(5, 10) * this.s,
      couleur: U.choice(cols), grav: 60 * this.s, type: 'carre', rot: U.rand(0, 6), vr: U.rand(-6, 6),
    });
  },

  /* ---------- Bot (tests visuels) ---------- */
  bot(dt) {
    const d = this.dino, s = this.s;
    if (this.botAppui > 0) { this.botAppui -= dt; this.espaceMaintenuBot(true); if (this.botAppui <= 0) this.espaceMaintenuBot(false); }
    const volant = d.vol;
    if (volant) {
      const cibleH = this.gy - 250 * s;
      if (d.y > cibleH + 40 * s && d.vy > 0) { d.vy = CFG.VOL_IMPULSION * s * .9; d.battement++; }
      return;
    }
    let prochain = null;
    for (const o of this.obstacles) {
      if (o.x + o.w * s < d.x) continue;
      if (!prochain || o.x < prochain.x) prochain = o;
    }
    if (!prochain) return;
    const dist = prochain.x - (d.x + 46 * s);
    const t = dist / Math.max(this.v, 1);
    if (t < 0.34 && prochain.alt !== 'haut' && d.auSol) {
      this.espaceBas(); this.botAppui = 0.22;
    }
  },
  espaceMaintenuBot(oui) { this.dino.maintenu = oui; },

  /* ---------- Rendu du monde (partagé par tous les états) ---------- */
  renduMonde() {
    /* v1.10 : la CINÉMATIQUE DE FIN peint SA PROPRE scène (parade des
       obstacles rencontrés) — pas de monde de jeu derrière */
    if (this.etat === 'cinematique') return;
    /* v1.15.7 — JEU ORIGINAL : LES VÉRITABLES GRAPHISMES DE 2014 (retour
       client : « concernant le jeu original de 2014, je veux les véritables
       graphismes du jeu original et qu'ils ne soient pas affectés par le
       choix du mode graphique »). Le classique est peint ENTIÈREMENT par le
       module dédié ORIG2014 — de vrais sprites pixel (T-Rex 44×47, cactus,
       ptérodactyle, rocher, nuages, lune, étoiles, ligne d'horizon et score
       « HI 00000 » en police pixel) — AVANT toute lecture de style
       (styleIdx, peintres d'époque, MAT, Photos) : aucun des 7 modes
       graphiques ne peut plus toucher au désert monochrome. Les boîtes de
       collision ne changent pas d'un pixel : chaque sprite est dessiné à
       la taille de sa boîte (le museau du T-Rex s'aligne sur le bord
       droit de la boîte du dino). */
    if (this.original && typeof ORIG2014 !== 'undefined' && ORIG2014.monde) {
      ORIG2014.monde(this.ctx, this);
      return;
    }
    /* v1.5 : mode 3D — route en perspective + billboards (M3D) */
    if (this.mode3d && typeof M3D !== 'undefined'
      && ['joue', 'intro', 'pause', 'mort', 'finNiveau', 'victoire'].includes(this.etat)) {
      M3D.rendu(this.ctx);
      return;
    }
    const ctx = this.ctx, W = this.W, H = this.H, s = this.s, gy = this.gy;
    const nuit = this.nuit;
    const st = styleIdx();
    // ciel — PEINTRE PAR STYLE (v1.4) : dégradé cartoon, bandes tramées pixel,
    // peinture atmosphérique réaliste, optique photo, aplat de feutre enfant
    StylesArt.ciel(ctx, W, gy + 4, s, this.pal, st);
    // étoiles scintillantes (apparaissent avec la nuit) — sauf époques
    // nocturnes ; v1.6.1 PHOTO ANIMÉ : dessinées sur le CALQUE NET
    // (renduTextes) sinon la posterisation 1/3 les effaçait ; v1.7 : pas
    // d'étoiles en JEU ORIGINAL (le classique est épuré)
    if (nuit > .06 && this.era.id !== 'neon' && this.era.id !== 'original' && st !== 5) {
      const n = nuit;
      for (let i = 0; i < 46; i++) {
        const sx = ((i * 823 + 511) % 1000) / 1000 * W;
        const sy = Math.pow(((i * 373 + 89) % 1000) / 1000, 1.6) * gy * .82;
        const tw = .35 + .65 * Math.abs(Math.sin(this.t * (.5 + (i % 5) * .3) + i * 2.1));
        ctx.globalAlpha = n * tw * .9;
        const r = (i % 7 === 0 ? 2.6 : 1.6) * s;
        ctx.fillStyle = i % 11 === 0 ? '#FFE9B8' : '#FFFFFF';
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }
      ctx.globalAlpha = 1;
    }
    // soleil / lune : fondu croisé progressif (pas d'astre en JEU ORIGINAL)
    if (this.era.id !== 'neon' && this.era.id !== 'original') {
      const sx = W * .74, sy = H * .17, r = 64 * s;
      if (nuit < .97) {          // soleil qui s'éteint
        ctx.save(); ctx.globalAlpha = 1 - nuit;
        if (st === 4) {
          /* DESSIN D'ENFANT : soleil de gamin avec rayons qui tournent et sourire */
          StylesArt.soleilEnfant(ctx, sx, sy, r * .92, s, this.t);
        } else {
          Art.glow(ctx, sx, sy, r * 2.6, this.pal.soleil, st >= 2 ? .3 : .45);
          /* v1.15.4 (retour client : « textures réalistes partout, en
             rapport avec l'élément ») : en PHOTO ANIMÉ le disque solaire
             reçoit la PHOTOSPHÈRE granuleuse clippée au cercle — comme
             la lune v1.15.3. Les autres styles gardent l'aplat. */
          if (st === 5 && typeof Photos !== 'undefined' && Photos.ok && Photos.img.tex_soleil) {
            ctx.save();
            ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.clip();
            const texS = Photos.texture(this.pal.soleil, 'soleil');
            if (texS) {
              ctx.translate(sx, sy);
              ctx.rotate(this.t * .015);
              ctx.drawImage(texS, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
            }
            ctx.restore();
            /* liseré chromosphérique (bord incandescent) */
            ctx.strokeStyle = U.hexA('#FFE9B0', .85);
            ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.arc(sx, sy, r - 1, 0, Math.PI * 2); ctx.stroke();
          } else {
            Art.circ(ctx, sx, sy, r, this.pal.soleil, null);
          }
        }
        ctx.restore();
      }
      if (nuit > .03) {          // lune qui se lève
        ctx.save(); ctx.globalAlpha = nuit;
        const mx = W * .3, my = H * .16, mr = 52 * s;
        Art.glow(ctx, mx, my, mr * 2.4, '#DFE8FF', .3);
        /* v1.15.3 (retour client : « texture de lune sur la lune ») : en
           style PHOTO ANIMÉ, le disque reçoit la VRAIE texture de régolithe
           (cratères concaves, mers sombres) CLIPPÉE au cercle — fini
           l'aplat avec pastilles. Les autres styles gardent la lune
           vectorielle (contour + pastilles) de toujours. */
        if (st === 5 && typeof Photos !== 'undefined' && Photos.ok && Photos.img.tex_lune) {
          ctx.save();
          ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip();
          /* la tuile grise est multipliée par la teinte lunaire ; petite
             dérive du motif (la lune tourne imperceptiblement) */
          const tex = Photos.texture('#E6ECFC', 'lune');
          if (tex) {
            ctx.translate(mx, my);
            ctx.rotate(this.t * .02);
            ctx.drawImage(tex, -mr * 1.4, -mr * 1.4, mr * 2.8, mr * 2.8);
          }
          ctx.restore();
          /* liseré de limb (bord lumineux d'atmosphère) */
          ctx.strokeStyle = 'rgba(214,226,252,0.8)';
          ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.arc(mx, my, mr - 1, 0, Math.PI * 2); ctx.stroke();
        } else {
          Art.circ(ctx, mx, my, mr, '#E6ECFC', null);
          Art.circ(ctx, mx - mr * .3, my - mr * .2, mr * .22, '#C9D4EE', null);
          Art.circ(ctx, mx + mr * .25, my + mr * .3, mr * .16, '#C9D4EE', null);
          Art.circ(ctx, mx + mr * .1, my - mr * .45, mr * .11, '#C9D4EE', null);
        }
        ctx.restore();
      }
    }
    // nuages dérivants (assombris la nuit) — sauf époques nocturnes / brume industrielle / JEU ORIGINAL
    if (this.era.id !== 'neon' && this.era.id !== 'cyberpunk' && this.era.id !== 'original') {
      const stC = styleIdx();
      const teinteJour = this.era.id === 'usines' ? '#E8E0D2' : '#FFFFFF';
      let teinte = nuit > 0 ? hmix(teinteJour, '#3A4570', .72 * nuit) : teinteJour;
      if (stC >= 2) teinte = hmix(teinte, '#C9CFDD', stC === 3 ? .5 : .35);
      const alphaN = (this.era.id === 'usines' ? .55 : .92) * (1 - .3 * nuit);
      const perio = W + 500 * s;
      for (let i = 0; i < 4; i++) {
        const base = (i * 727) % 1000 / 1000;
        let cx = ((base * perio) - (this.scrollX * 0.2) % perio + perio) % perio - 250 * s;
        const cy = H * (0.08 + (i * 0.163) % 0.22);
        const r = (46 + (i * 17) % 26) * s;
        StylesArt.nuage(ctx, cx, cy, r, teinte, alphaN, st);
        if (i === 1) StylesArt.nuage(ctx, cx + 180 * s, cy + 40 * s, r * .7, teinte, alphaN * .85, st);
      }
    }
    ctx.save();
    if (this.secousse > 0) {
      const a = this.secousse * 12 * s;
      ctx.translate(U.rand(-a, a), U.rand(-a, a));
    }
    /* v1.13.2 (retour client) : LA LIGNE D'HORIZON PASSE EN ARRIÈRE-PLAN
       DE TOUS LES DÉCORS — elle est peinte AVANT la couche « loin » :
       montagnes, gags, panneaux, boss et hélices « mi » la recouvrent là
       où ils se dressent ; on ne la voit plus couper les silhouettes. */
    this.ligneHorizon(ctx);
    /* v1.13.4 (retour client) : LA BRUME PASSE DERRIÈRE LA COUCHE « LOIN »,
       COMME LA LIGNE D'HORIZON. Le client voyait toujours « le calque
       ligne d'horizon passer par-dessus les volcans » : le trait était
       bien derrière depuis v1.13.2, mais le bord supérieur RECTILIGNE de
       la bande de brume — un fillRect de 150·s de haut à alpha plat .25
       tracé APRÈS la couche « loin » — tranchait les silhouettes (saut de
       luminance 22-25 mesuré sur les cônes à gy−150·s). Elle est peinte
       désormais AVANT les silhouettes, en FONDU VERTICAL (alpha 0 au bord
       supérieur → .25 au ras du sol) : plus AUCUN bord franc, ni sur les
       volcans ni dans le ciel — la brume n'est plus qu'un halo au ras de
       l'horizon, derrière tous les décors. */
    const _gBrume = ctx.createLinearGradient(0, gy - 150 * s, 0, gy);
    _gBrume.addColorStop(0, U.hexA(this.pal.brume, 0));
    _gBrume.addColorStop(1, U.hexA(this.pal.brume, .25));
    ctx.fillStyle = _gBrume;
    ctx.fillRect(0, gy - 150 * s, W, 150 * s);
    // couches parallaxe (fondu jour→nuit par transparence, flou photo pré-calculé)
    this.defile(ctx, 'loin', 0.12, gy + 14 * s);
    /* v1.10 : GAGS D'ARRIÈRE-PLAN — petites scènes humoristiques liées à
       l'époque, visibles EN COURSE INFINIE uniquement (Chixculub, cowboys
       et indiens, enlèvement de vaches… cf. gags.js) */
    if (typeof GAGS !== 'undefined') GAGS.dessine2D(ctx, this);
    /* v1.11 : MOTS CACHÉS peints au lointain (panneaux de bois) et BOSS
       de fin d'époque — cf. secrets.js / boss.js */
    if (typeof Secrets !== 'undefined') Secrets.dessine2D(ctx, this);
    if (typeof BOSS !== 'undefined') BOSS.dessine(ctx, this);
    /* (v1.13.4 : la brume a déménagé plus haut — derrière la couche « loin »,
       en fondu vertical ; elle ne voile plus les gags, panneaux et boss,
       qui restent nets et lisibles) */
    this.defile(ctx, 'mi', 0.34, gy + 8 * s);
    // sol — MATÉRIAU PAR STYLE (v1.4) : trame rétro, grain naturel, gribouillis
    ctx.fillStyle = this.pal.sol;
    ctx.fillRect(0, gy, W, H - gy);
    StylesArt.sol(ctx, W, H, s, gy, this.pal, st);
    this.defile(ctx, 'sol', 1.0, gy + 118 * s);
    // obstacles / items / portail
    for (const o of this.obstacles) {
      ctx.save();
      ctx.translate(o.x + o.w * s / 2, o.y + (o.bob || 0));
      /* v1.4 DESSIN D'ENFANT : chaque obstacle BOUGE comme un dessin animé
         à la main (rotation/étirement re-tirés toutes les ~130 ms) */
      if (st === 4) {
        ctx.rotate(MAT.bruit(o.x | 0, o.y | 0) * .028);
        ctx.scale(1 + MAT.bruit((o.x | 0) + 7, 3) * .05, 1 - MAT.bruit(5, (o.y | 0) + 7) * .05);
      }
      /* v1.4 réalisme / photo : ombre de contact sous chaque obstacle posé */
      if (st >= 2 && !o.alt) {
        ctx.fillStyle = 'rgba(8,10,26,' + (st === 3 ? .3 : .2) + ')';
        ctx.beginPath();
        ctx.ellipse(0, -3 * s, o.w * s * .52, 8 * s, 0, 0, 7); ctx.fill();
      }
      const fn = EraArt.dessine[o.k];
      /* v1.6 PHOTO ANIMÉ : cactus et rocher deviennent de VRAIES photos */
      const photo = (st === 5 && typeof Photos !== 'undefined' && Photos.ok) ? Photos.obst(o.k) : null;
      try {
        /* filet de sécurité (v1.4-T1) : un dessin d'obstacle défaillant
           ne doit JAMAIS tuer la boucle de rendu — bloc générique en secours */
        if (photo) Photos.boite(ctx, photo.im, o.w, o.h, s, photo);
        else if (fn) {
          /* v1.8 : les obstacles DE PROFIL regardent désormais le DINOSAURE
             (miroir horizontal — les obstacles « de face » sont symétriques
             et ne sont pas dans la table : aucun changement pour eux) */
          if (EraArt.profilDroite && EraArt.profilDroite.has(o.k)) ctx.scale(-1, 1);
          fn(ctx, o.def, this.pal, s, this.t);
        }
        else Art.rr(ctx, -o.w * s / 2, -o.h * s, o.w * s, o.h * s, 8 * s, this.pal.accent, '#241D33', 3 * s);
      } catch (e) {
        if (!Jeu._dessinRate) Jeu._dessinRate = {};
        if (!Jeu._dessinRate[o.k]) { Jeu._dessinRate[o.k] = (e && e.message) || 'err'; console.error('dessin ' + o.k, e); }
        Art.rr(ctx, -o.w * s / 2, -o.h * s, o.w * s, o.h * s, 8 * s, this.pal.accent, '#241D33', 3 * s);
      }
      ctx.restore();
    }
    if (this.portail) Portail.draw(ctx, this.portail.x + 40 * s, gy, s, this.era, this.t);
    // items
    for (const it of this.items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ItemsArt.bulle(ctx, it.type, s, it.t);
      ctx.restore();
    }
    // dino — la peau suit l'étalonnage du style ET la lumière de la lune
    const d = this.dino;
    /* (st déclaré en tête de renduMonde) */
    ctx.save();
    ctx.translate(d.x, d.y);
    /* v1.11 CODES DÉCO — DINO GÉANT / DINO MINUS : le DESSIN change d'échelle,
       PAS la boîte de collision (c'est de la coquetterie, pas de l'avantage) */
    if (CHEATS.geant) ctx.scale(1.35, 1.35);
    else if (CHEATS.minus) ctx.scale(.72, .72);
    const volant = d.vol;
    let peau = (this.pouvoir && this.pouvoir.type === 'licorne') ? PAL_LICORNE : peauDino();
    if (st === 1) {
      /* PIXEL ART : peau quantifiée en rampe rétro */
      peau = teinterPeau(peau, (v) => MAT.quant(hpop(v, .1, 1.02)));
      peau = Object.assign({}, peau, { contour: MAT.quant(peau.contour) });
    } else if (st === 2 || st === 3) {
      /* RÉALISME / PHOTO : peau naturaliste désaturée, légèrement terreuse
         (photo garde un peu plus de contraste pour la lisibilité du runner) */
      const lum = st === 3 ? .82 : .84, desat = st === 3 ? .26 : .26;
      peau = teinterPeau(peau, (v) => hdesat(hshade(v, lum - 1), desat));
      peau = teinterPeau(peau, (v) => hmix(v, '#9A8A6E', st === 3 ? .07 : .13));
    } else if (st === 4) {
      /* DESSIN D'ENFANT : peau tirée de la boîte de feutres */
      peau = teinterPeau(peau, (v) => MAT.crayon(v));
      peau = Object.assign({}, peau, { contour: MAT.crayon(peau.contour) });
    }
    if (nuit > .03) peau = teinterPeau(peau, (v) => hmix(v, '#2A3468', .4 * nuit));
    // ombre de contact : ancre le personnage (réalisme / photo-réalisme)
    if (st >= 2 && d.auSol) {
      Art.ell(ctx, 0, -4 * s, 46 * s, 9 * s, 'rgba(8,10,26,' + (st === 3 ? .32 : .22) + ')', null);
    }
    const etatDino = {
      t: this.t, forme: this.pouvoir && this.pouvoir.type === 'licorne' ? 'licorne' : 'dino',
      skin: peau,
      auSol: d.auSol, phase: d.phase, squash: d.sq,
      maintenu: d.maintenu, battement: d.battement, monter: d.monter,
      ailes: this.pouvoir && this.pouvoir.type === 'ailes',
      cornes: this.pouvoir && this.pouvoir.type === 'cornes',
      feu: this.pouvoir && this.pouvoir.type === 'feu',
      bouche: this.pouvoir && this.pouvoir.type === 'feu',
      mort: d.mort,
      style: st,
      tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau,   /* v1.11 codes déco */
      incline: volant ? U.clamp(d.vy / (2600 * s), -.3, .3) : 0,
    };
    if (st >= 2) {
      // passe sprite isolée : lumière zénithale + occlusion au sol, sur le dino seul
      const cw = Math.ceil(260 * s), chh = Math.ceil(180 * s);
      if (!this._cvDino) this._cvDino = document.createElement('canvas');
      if (this._cvDino.width !== cw || this._cvDino.height !== chh) { this._cvDino.width = cw; this._cvDino.height = chh; }
      const cd = this._cvDino.getContext('2d');
      cd.setTransform(1, 0, 0, 1, 0, 0);
      cd.clearRect(0, 0, cw, chh);
      /* v1.6 PHOTO ANIMÉ : l'acteur filmé remplace le dino vectoriel ;
         même tampon isolé → lumière zénithale + occlusion au sol par-dessus */
      const photo = st === 5 && typeof Photos !== 'undefined' && Photos.ok;
      cd.translate(cw * (photo ? .40 : .38), chh);
      if (photo) Photos.dinoDessine(cd, s, etatDino);
      else Char.draw(cd, s, etatDino);
      cd.setTransform(1, 0, 0, 1, 0, 0);
      cd.globalCompositeOperation = 'source-atop';
      const gv = cd.createLinearGradient(0, chh * .1, 0, chh);
      gv.addColorStop(0, 'rgba(255,240,205,0.26)');
      gv.addColorStop(.55, 'rgba(0,0,0,0)');
      gv.addColorStop(1, 'rgba(6,10,30,0.34)');
      cd.fillStyle = gv;
      cd.fillRect(0, 0, cw, chh);
      cd.globalCompositeOperation = 'source-over';
      ctx.drawImage(this._cvDino, -cw * (photo ? .40 : .38), -chh);
    } else {
      Char.draw(ctx, s, etatDino);
    }
    ctx.restore();
    /* v1.12 — GAG INTERACTIF de l'époque : peint PAR-DESSUS le dino
       (course infinie, 1 fois par tableau — chapeau sur la tête, flash
       du paparazzi, tampon CONFORME… cf. gags.js) */
    if (typeof GAGS !== 'undefined' && GAGS.dessineInteractif) GAGS.dessineInteractif(ctx, this);
    // boules de feu, particules — v1.6.1 : textes/étiquettes passent sur le
    // CALQUE NET (renduTextes, appelé par main.js APRÈS le post-traitement
    // de style) : le PHOTO ANIMÉ ne les rendait plus lisibles (posterisation
    // + trame + scanlines). Les particules, elles, restent dans le monde.
    this.boules.dessine(ctx, s, this.t);
    this.particules.dessine(ctx, s);
    ctx.restore();
    // voile nocturne unifiant (subtil, après le monde, avant l'interface)
    if (nuit > .05) {
      /* v1.6.1 : renforcé en PHOTO ANIMÉ — ciel photo clair sinon la
         différence jour/nuit se voyait à peine */
      const av = (st === 5 ? .30 : .12) * nuit;
      ctx.fillStyle = 'rgba(16,22,58,' + av.toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    // flash de changement d'époque
    if (this.flashEre > 0) {
      ctx.fillStyle = U.hexA('#FFFFFF', this.flashEre * .8);
      ctx.fillRect(0, 0, W, H);
    }
  },

  /* v1.6.1 — calque NET pour les écritures du monde : textes flottants
     (« LE PORTAIL ! », points bonus…) et étiquettes humoristiques sont
     dessinés APRÈS le post-traitement de style (voir main.js) pour rester
     lisibles — posterisation/trame/scanlines du PHOTO ANIMÉ comprises. */
  renduTextes(ctx) {
    if (!ctx) return;
    const s = this.s;
    /* étoiles du PHOTO ANIMÉ : sur le calque net (la posterisation 1/3 de
       l'écran effaçait ces points de 1-2 px — on ne voyait plus d'étoiles) */
    const st5 = styleIdx() === 5;
    if (st5 && this.nuit > .06 && this.era && this.era.id !== 'neon' && this.era.id !== 'original') {
      const W = this.W, n = this.nuit;
      const haut = this.mode3d && typeof M3D !== 'undefined' ? M3D.horizon() : this.gy;
      const mul = this.mode3d ? .9 : .82;
      for (let i = 0; i < 46; i++) {
        const sx = ((i * 823 + 511) % 1000) / 1000 * W;
        const sy = Math.pow(((i * 373 + 89) % 1000) / 1000, 1.6) * haut * mul;
        const tw = .35 + .65 * Math.abs(Math.sin(this.t * (.5 + (i % 5) * .3) + i * 2.1));
        ctx.globalAlpha = n * tw * .95;
        const r = (i % 7 === 0 ? 2.8 : 1.8) * s;
        ctx.fillStyle = i % 11 === 0 ? '#FFE9B8' : '#FFFFFF';
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }
      ctx.globalAlpha = 1;
    }
    this.textes.dessine(ctx, s);
    this.etiquettes.dessine(ctx, s);
  },

  defile(ctx, nom, parallax, yBas) {
    /* v1.9 : pendant une transition d'époque, l'ANCIENNE époque reste
       affichée pendant que la nouvelle FOND PAR-DESSUS (alpha croissant) —
       le même scroll, le même parallaxe : les tableaux glissent l'un dans
       l'autre au lieu de se remplacer d'un coup. */
    if (this.trans) {
      const k = U.easeInOut(this.transK());
      this.dessineCouche(ctx, this.trans.couche, this.trans.coucheNuit,
        this.trans.coucheFlou, this.trans.coucheFlouNuit, nom, parallax, yBas, 1);
      if (k > .02) {
        this.dessineCouche(ctx, this.couche, this.coucheNuit,
          this.coucheFlou, this.coucheFlouNuit, nom, parallax, yBas, k);
      }
      return;
    }
    this.dessineCouche(ctx, this.couche, this.coucheNuit,
      this.coucheFlou, this.coucheFlouNuit, nom, parallax, yBas, 1);
  },

  dessineCouche(ctx, couche, coucheNuit, coucheFlou, coucheFlouNuit, nom, parallax, yBas, alpha) {
    const st = styleIdx();
    const flou = st === 3 && parallax < .5 && coucheFlou;
    if (!couche) return;
    const jour = (flou ? coucheFlou : couche)[nom];
    const nuitC = (this.nuit > .01 && coucheNuit) ? (flou ? coucheFlouNuit : coucheNuit)[nom] : null;
    if (!jour) return;
    if (alpha < 1) ctx.globalAlpha = alpha;
    const tw = jour.w;
    let off = (this.scrollX * parallax) % tw;
    if (off < 0) off += tw;
    const y = yBas - jour.h;
    for (let x = -off; x < this.W; x += tw) ctx.drawImage(jour.cv, x, y);
    if (nuitC) {
      const n = Math.min(1, this.nuit * 1.05) * alpha;
      ctx.globalAlpha = n;
      const tw2 = nuitC.w;
      let off2 = (this.scrollX * parallax) % tw2;
      if (off2 < 0) off2 += tw2;
      const y2 = yBas - nuitC.h;
      for (let x = -off2; x < this.W; x += tw2) ctx.drawImage(nuitC.cv, x, y2);
    }
    ctx.globalAlpha = 1;
  },

  /* v1.13.2 — LA LIGNE D'HORIZON, PEINTE TOUT AU FOND DU MONDE 2D.
     Jusqu-là, le trait net du JEU ORIGINAL vivait dans la tuile « sol »
     (peinte EN DERNIÈRE, par-dessus mesas et cactus) et les traits de
     style (trame pixel, arête réaliste, trait crayon) étaient tracés par
     StylesArt.sol APRÈS la couche « mi » : la ligne coupait tous les
     décors. Elle passe désormais AVANT la couche « loin » : chaque décor
     la recouvre, elle ne court plus que dans les intervalles. */
  ligneHorizon(ctx) {
    const st = styleIdx();
    const s = this.s, gy = this.gy, W = this.W;
    if (this.era && this.era.id === 'original' && this.pal) {
      /* le trait du classique + sa compagne bosselée, détachés de la
         tuile sol de l'époque (cf. art_eras_b.js) — this.pal suit le
         fondu jour→nuit, comme le remplissage du sol */
      ctx.fillStyle = this.pal.contour;
      ctx.fillRect(0, gy - 2.6 * s, W, 2.6 * s);
      ctx.strokeStyle = this.pal.contour; ctx.lineWidth = 2 * s; ctx.globalAlpha = .45;
      ctx.beginPath(); ctx.moveTo(0, gy - 7 * s);
      const pas = 40 * s;
      for (let x = pas; x <= W + pas; x += pas) ctx.lineTo(x, gy - (7 - ((x / pas) % 3)) * s);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (typeof StylesArt !== 'undefined')
      StylesArt.ligneHorizon(ctx, W, s, gy, this.pal, st);
  },
};
