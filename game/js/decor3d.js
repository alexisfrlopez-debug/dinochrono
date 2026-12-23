/* DINOCHRONO v1.6.1 — DÉCOR HORS PISTE du mode 3D
   ============================================================================
   Deux choses manquaient à la course 3D : des MURETS qui délimitent la piste
   du décor, et hors piste les GRANDS DÉCORS « d'époque » (ceux qu'on voit en
   fond dans les modes 2D : volcans, pyramides, aqueducs, châteaux, mesas,
   usines, tours néon…) cette fois vus DE FACE comme des billboards, posés au
   bord du couloir et qui GRANDISSENT à mesure qu'ils approchent de la
   caméra (échelle pk(d) de la perspective — même facteur que les positions).
   Les peintres réutilisent les formes/couleurs des fonds 2D (PeintresEpoques)
   et passent par les primitives Art.* → le style graphique s'applique. */
'use strict';

const DECORS3D = {

  /* ================= MURETS DE PISTE (matériau par époque) =================
     Dessinés en mode3d.js (quadrilatères projetés) ; ici : les couleurs et
     le type de détail. c1/c2 = parement alterné des segments (repère de
     défilement), haut = face supérieure, néon = liseré lumineux éventuel.
     v1.15.5 : mat = MATIÈRE PHOTO ANIMÉ de la tuile (retour client :
     « il manque encore des textures réalistes à certains endroits, surtout
     en mode 3D ») — les faces des murets reçoivent la texture de leur
     matériau, pas un aplat. */
  MURETS: {
    prehistoire: { c1: '#A9805B', c2: '#8F6A4A', haut: '#C49A6E', type: 'pierre', mat: 'pierre' },
    egypte:      { c1: '#D9AE6E', c2: '#C19355', haut: '#E8C386', type: 'pierre', mat: 'pierre', grave: true },
    rome:        { c1: '#D8C9A8', c2: '#C4B28C', haut: '#E4D9BC', type: 'pierre', mat: 'pierre' },
    moyenage:    { c1: '#8E8E9E', c2: '#74748A', haut: '#A6A6BC', type: 'pierre', mat: 'pierre' },
    farwest:     { c1: '#9A6A3C', c2: '#7E5430', haut: '#B48352', type: 'bois', mat: 'bois' },
    usines:      { c1: '#7A828E', c2: '#646C78', haut: '#98A2AE', type: 'metal', mat: 'metal' },
    neon:        { c1: '#3A3A5E', c2: '#2A2A48', haut: '#4E4E78', type: 'neon', liseré: '#00E9FF', mat: 'beton' },
    ville:       { c1: '#B4B8BE', c2: '#9CA0A8', haut: '#D0D4DA', type: 'barriere', mat: 'beton' },
    cyberpunk:   { c1: '#1E2A44', c2: '#16203A', haut: '#2E3E5E', type: 'neon', liseré: '#FF00AA', mat: 'beton' },
    magique:     { c1: '#F5A0C9', c2: '#E88ABE', haut: '#FFC0DC', type: 'bonbon', mat: 'cristal' },
  },

  /* ================= GRANDS DÉCORSS HORS PISTE (peintres par époque) ======
     Chaque entrée : { fn, w, h, g (grand marqueur de loin ?), p (poids) }.
     fn(ctx, pal, sc, t) : dessine UN objet, centré en x=0, posé au sol y=0,
     à l'échelle sc (pixels par unité monde) — tout comme les obstacles
     billboard. w/h = taille monde (dino ≈ 108 de haut, piste ±300). */
  LISTE: {
    prehistoire: [
      { fn: 'volcan', w: 620, h: 500, g: 1, p: 3 },
      { fn: 'rochersMousse', w: 190, h: 100, p: 3 },
      { fn: 'fougeres', w: 170, h: 130, p: 3 },
    ],
    egypte: [
      { fn: 'pyramide', w: 480, h: 340, g: 1, p: 3 },
      { fn: 'palmierOasis', w: 170, h: 270, p: 3 },
      { fn: 'blocGrave', w: 100, h: 140, p: 2 },
    ],
    rome: [
      { fn: 'colisee', w: 400, h: 260, g: 1, p: 2 },
      { fn: 'archeAqueduc', w: 300, h: 270, p: 3 },
      { fn: 'cypres3', w: 150, h: 210, p: 3 },
    ],
    moyenage: [
      { fn: 'chateauForts', w: 280, h: 310, g: 1, p: 2 },
      { fn: 'sapins', w: 120, h: 210, p: 3 },
      { fn: 'meuleFoin', w: 140, h: 90, p: 2 },
    ],
    farwest: [
      { fn: 'mesa', w: 440, h: 260, g: 1, p: 3 },
      { fn: 'cactusSil', w: 100, h: 200, p: 3 },
      { fn: 'poteauTele', w: 150, h: 210, p: 2 },
    ],
    usines: [
      { fn: 'usineFumee', w: 400, h: 340, g: 1, p: 3 },
      { fn: 'caissesPile', w: 150, h: 140, p: 3 },
    ],
    neon: [
      { fn: 'tourNeon', w: 240, h: 430, g: 1, p: 3 },
      { fn: 'palmNeon', w: 150, h: 240, p: 3 },
    ],
    ville: [
      { fn: 'immeubleFen', w: 210, h: 390, g: 1, p: 3 },
      { fn: 'arbreRue', w: 120, h: 220, p: 3 },
    ],
    cyberpunk: [
      { fn: 'megatour', w: 270, h: 540, g: 1, p: 3 },
      { fn: 'tuyauxNeon', w: 130, h: 210, p: 3 },
    ],
    magique: [
      { fn: 'chateauBonbon', w: 250, h: 300, g: 1, p: 2 },
      { fn: 'sucetteGuimauve', w: 130, h: 220, p: 3 },
    ],
  },

  /* ---------- pré-rendu mis en cache (indispensable au PHOTO ANIMÉ) ----------
     Chaque décor est peint UNE fois à sa résolution de référence (le style
     et la nuit quantifiée entrent dans la clé), puis blieté à l'échelle
     exacte : les remplissages photo-texturés plein écran à chaque image
     coûtaient trop cher en rendu logiciel. Les petits détails animés
     (fumées, antenne) restent dessinés en direct (voir anim). */
  _cache: new Map(),
  sprite(ent, st, nq) {
    const J = Jeu, eraId = J.era.id;
    /* v1.15.5 : la clé intègre la DISPONIBILITÉ des textures PHOTO ANIMÉ —
       les billboards peuvent être pré-rendus AVANT que les 81 images du
       style photo arrivent (chargement asynchrone) : ils étaient alors
       cachés EN APLAT pour toute la session (pyramides 3D plates alors
       que leur peintre est annoté). Avec le marqueur |T, la mise en
       cache ultérieure (textures prêtes) re-rend le sprite texturé ; le
       testeur de Photos.init vide AUSSI le cache au basculement ok. */
    const cle = eraId + '|' + ent.fn + '|' + st + '|' + nq
      + ((typeof Photos !== 'undefined' && Photos.ok) ? '|T' : '');
    let e = this._cache.get(cle);
    if (e) return e;
    if (this._cache.size > 48) this._cache.clear();   // garde-fou mémoire
    const Sc0 = Math.min(1.15, 520 / ent.h, 780 / ent.w);
    const padX = Math.ceil(ent.w * Sc0 * .4) + 10;
    const padT = Math.ceil(ent.h * Sc0 * .3) + 10;
    const W2 = Math.ceil(ent.w * Sc0) + padX * 2, H2 = Math.ceil(ent.h * Sc0) + padT + 12;
    const cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
    const c = cv.getContext('2d');
    c.translate(W2 / 2, H2 - 12);           // origine = sol, centré en x
    const fn = this.dessin[ent.fn];
    if (fn) fn(c, J.pal, Sc0, 0);           // rendu statique (t figé)
    /* v1.15.5 : les peintres posent le curseur Art.matiere pour leurs
       textures PHOTO ANIMÉ — on le RELÂCHE TOUJOURS ici, même si un peintre
       a rendu en cours de route (sinon le curseur fuiterait vers le
       dessin d'obstacles suivant). */
    if (typeof Art !== 'undefined' && Art.matiere) Art.matiere(null);
    e = { cv, sc0: Sc0 };
    this._cache.set(cle, e);
    return e;
  },

  /* petits détails animés, dessinés en direct à l'échelle cible —
     en dessin BRUT (sans passer par Art ni MAT) : de simples ronds
     translucides, la texture photo n'y changerait rien et coûterait */
  anim: {
    volcan(ctx, pal, sc, t, alpha) {
      const f = t || 0;
      for (let i = 0; i < 3; i++) {
        const yy = -490 * sc - ((f * 26 + i * 34) % 90) * sc;
        const r = (16 + i * 9) * sc;
        ctx.globalAlpha = alpha * (.5 - i * .13);
        ctx.fillStyle = '#E8E4D9';
        ctx.beginPath(); ctx.arc(Math.sin(f * .8 + i) * 16 * sc, yy, Math.max(1, r), 0, 7); ctx.fill();
      }
      ctx.globalAlpha = alpha;
    },
    usineFumee(ctx, pal, sc, t, alpha) {
      const f = t || 0;
      for (const cx of [-120, 118]) {
        for (let i = 0; i < 3; i++) {
          const yy = -320 * sc - ((f * 30 + i * 36) % 110) * sc;
          const r = (15 + i * 10) * sc;
          ctx.globalAlpha = alpha * (.4 - i * .1);
          ctx.fillStyle = '#E8E4D9';
          ctx.beginPath(); ctx.arc((cx + Math.sin(f + i) * 14) * sc, yy, Math.max(1, r), 0, 7); ctx.fill();
        }
      }
      ctx.globalAlpha = alpha;
    },
    megatour(ctx, pal, sc, t, alpha) {
      if (Math.sin((t || 0) * 6) > 0) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FF00AA';
        ctx.beginPath(); ctx.arc(0, -584 * sc, Math.max(1.5, 7 * sc), 0, 7); ctx.fill();
      }
    },
  },

  /* ---------- tirage pondéré stable (hash → entrée) ---------- */
  tirer(eraId, hsh) {
    const list = this.LISTE[eraId] || [];
    if (!list.length) return null;
    let total = 0;
    for (const e of list) total += e.p;
    let r = hsh % total;
    for (const e of list) { r -= e.p; if (r < 0) return e; }
    return list[0];
  },

  /* ================= LES PEINTRES (un objet par appel) =================
     v1.15.5 (retour client : « il manque encore des textures réalistes à
     certains endroits, surtout en mode 3D ») : ces peintres passaient par
     Art.rr/poly/ell/circ → repli PIERRE générique en PHOTO ANIMÉ (la
     pyramide 3D sortait en mur de pierre) et laissaient les ctx.fillStyle
     directs en aplats. Désormais CHAQUE peintre déclare SA matière (même
     choix que son homologue 2D de art_eras_a/b.js) et les grandes zones
     brutes passent par EraArt.remplir — cohérence 2D/3D. */
  dessin: {

    /* -------- PRÉHISTOIRE -------- */
    volcan(ctx, pal, sc, t) {
      /* cône du volcan, éboulement irrégulier à la base — TERRE CRAQUELÉE
         (comme le volcan 2D v1.15.4) */
      Art.matiere('terre');
      Art.poly(ctx, [[-310 * sc, 0], [-120 * sc, -300 * sc], [-60 * sc, -440 * sc],
        [60 * sc, -440 * sc], [120 * sc, -300 * sc], [310 * sc, 0]], pal.loin1, null);
      /* flanc éclairé */
      Art.poly(ctx, [[-310 * sc, 0], [-120 * sc, -300 * sc], [-60 * sc, -440 * sc],
        [-10 * sc, -440 * sc], [-90 * sc, 0]], U.shade(pal.loin1, .18), null);
      Art.matiere(null);
      /* cratère de lave — PHOTOSSPHÈRE en fusion (comme le 2D) */
      Art.matiere('soleil');
      Art.poly(ctx, [[-60 * sc, -440 * sc], [-10 * sc, -470 * sc], [10 * sc, -470 * sc], [60 * sc, -440 * sc]], '#FF5A3C', null);
      Art.matiere(null);
      /* deux coulures de lave (glossy : aplat) */
      ctx.fillStyle = '#FF7A4C';
      ctx.fillRect(-46 * sc, -440 * sc, 10 * sc, 90 * sc);
      ctx.fillRect(24 * sc, -430 * sc, 8 * sc, 60 * sc);
      /* (panache de fumée : animé → DECORS3D.anim.volcan) */
    },
    rochersMousse(ctx, pal, sc) {
      Art.matiere('pierre');
      Art.ell(ctx, -60 * sc, -34 * sc, 74 * sc, 46 * sc, pal.mi2, pal.mi1, 4 * sc);
      Art.ell(ctx, 58 * sc, -26 * sc, 52 * sc, 34 * sc, pal.mi2, pal.mi1, 4 * sc);
      Art.matiere(null);
      Art.matiere('feuillage');
      Art.circ(ctx, -78 * sc, -56 * sc, 20 * sc, U.hexA('#9EDB6F', .8), null);
      Art.circ(ctx, 46 * sc, -44 * sc, 14 * sc, U.hexA('#9EDB6F', .65), null);
      Art.matiere(null);
    },
    fougeres(ctx, pal, sc) {
      ctx.strokeStyle = pal.mi1; ctx.lineWidth = 6 * sc; ctx.lineCap = 'round';
      for (const bx of [-55, 0, 55]) {
        for (const a of [-2.2, -1.5, -.8, -.1, .7, 1.4]) {
          const L = 58 * sc;
          ctx.beginPath(); ctx.moveTo(bx * sc, 0);
          ctx.quadraticCurveTo(bx * sc + Math.cos(a) * L * .6, -Math.sin(a) * L * .6,
            bx * sc + Math.cos(a) * L, -Math.sin(a) * L - 8 * sc);
          ctx.stroke();
        }
      }
    },

    /* -------- ÉGYPTE -------- */
    pyramide(ctx, pal, sc) {
      const w = 230 * sc, h = 330 * sc;
      /* SABLE / GRÈS STRIÉ — comme la pyramide 2D (dunes) */
      Art.matiere('dunes');
      Art.poly(ctx, [[-w, 0], [0, -h], [w, 0]], pal.loin1, null);
      Art.poly(ctx, [[0, -h], [w, 0], [w * .12, 0]], U.shade(pal.loin1, -.18), null);
      /* socle de grès */
      Art.rr(ctx, -w * 1.1, -14 * sc, w * 2.2, 14 * sc, 3 * sc, U.shade(pal.loin2, -.1), null);
      Art.matiere(null);
      /* arête éclairée côté soleil */
      ctx.strokeStyle = U.hexA('#FFEFC0', .5); ctx.lineWidth = 2.5 * sc;
      ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(-w, 0); ctx.stroke();
    },
    palmierOasis(ctx, pal, sc) {
      ctx.strokeStyle = '#8A6238'; ctx.lineWidth = 12 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14 * sc, -140 * sc, 2 * sc, -250 * sc); ctx.stroke();
      /* frondaisons — FEUILLAGE (remplir au lieu du fillStyle brut) */
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * .45;
        const bx = 2 * sc, by = -250 * sc;
        ctx.beginPath(); ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + Math.cos(a) * 62 * sc, by + Math.sin(a) * 62 * sc - 22 * sc,
          bx + Math.cos(a) * 96 * sc, by + Math.sin(a) * 96 * sc + 24 * sc);
        ctx.quadraticCurveTo(bx + Math.cos(a) * 52 * sc, by + Math.sin(a) * 52 * sc + 10 * sc, bx, by - 4 * sc);
        if (typeof EraArt !== 'undefined' && EraArt.remplir) EraArt.remplir(ctx, '#4E9E4E', 'feuillage');
        else { ctx.fillStyle = '#4E9E4E'; }
        ctx.fill();
      }
    },
    blocGrave(ctx, pal, sc) {
      Art.matiere('pierre');
      Art.rr(ctx, -46 * sc, -120 * sc, 92 * sc, 120 * sc, 6 * sc, '#D9A963', '#5B4423', 3 * sc);
      Art.matiere(null);
      ctx.strokeStyle = '#5B4423'; ctx.lineWidth = 2 * sc;
      for (let i = 0; i < 3; i++) Art.line(ctx, -30 * sc, -96 * sc + i * 30 * sc, 30 * sc, -96 * sc + i * 30 * sc, '#5B4423', 2 * sc);
      Art.circ(ctx, -20 * sc, -104 * sc, 4 * sc, '#5B4423', null);
      Art.circ(ctx, 18 * sc, -46 * sc, 4 * sc, '#5B4423', null);
    },

    /* -------- ROME -------- */
    colisee(ctx, pal, sc) {
      Art.matiere('pierre');
      Art.rr(ctx, -200 * sc, -230 * sc, 400 * sc, 230 * sc, 14 * sc, pal.loin1, null);
      Art.rr(ctx, -200 * sc, -230 * sc, 400 * sc, 26 * sc, 8 * sc, U.shade(pal.loin1, .22), null);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 7; c++) {
          ctx.beginPath();
          const ax = -168 + c * 52, ay = -190 + r * 62;
          ctx.arc(ax * sc, ay * sc, 14 * sc, Math.PI, 0);
          ctx.lineTo((ax + 14) * sc, (ay + 26) * sc); ctx.lineTo((ax - 14) * sc, (ay + 26) * sc);
          ctx.closePath();
          if (typeof EraArt !== 'undefined' && EraArt.remplir) EraArt.remplir(ctx, '#D8C9A8', 'pierre');
          else ctx.fillStyle = '#D8C9A8';
          ctx.fill();
        }
      /* brèche d'arcature (le côté ruiné) */
      Art.rr(ctx, 96 * sc, -230 * sc, 104 * sc, 230 * sc, 10 * sc, U.shade(pal.loin1, -.16), null);
      Art.matiere(null);
    },
    archeAqueduc(ctx, pal, sc) {
      /* v1.15.5 : PILES et ARCS REMPLIS de pierre — l'aqueduc 3D était tracé
      en TRAITS nus comme le 2D avant v1.15.4 (la matière ne pouvait pas
      s'appliquer). Piles en rects remplis + anneau d'arc en bande remplie. */
      Art.matiere('pierre');
      Art.rr(ctx, -141 * sc, -170 * sc, 22 * sc, 170 * sc, 2 * sc, pal.loin1, null);
      Art.rr(ctx, 119 * sc, -170 * sc, 22 * sc, 170 * sc, 2 * sc, pal.loin1, null);
      /* anneau : bande d'arc remplie (externe − interne) */
      ctx.beginPath();
      ctx.arc(0, -170 * sc, 130 * sc, Math.PI, 0);
      ctx.arc(0, -170 * sc, 108 * sc, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      Art.rr(ctx, -150 * sc, -212 * sc, 300 * sc, 30 * sc, 4 * sc, pal.loin1, null);
      Art.rr(ctx, -150 * sc, -14 * sc, 300 * sc, 14 * sc, 4 * sc, U.shade(pal.loin1, -.12), null);
      Art.matiere(null);
    },
    cypres3(ctx, pal, sc) {
      for (const [x, ech] of [[-46, 1], [6, .8], [50, 1.1]]) {
        if (typeof EraArt !== 'undefined' && EraArt.remplir) EraArt.remplir(ctx, '#3E6B4E', 'feuillage');
        else ctx.fillStyle = '#3E6B4E';
        ctx.beginPath();
        ctx.moveTo(x * sc, -170 * ech * sc);
        ctx.quadraticCurveTo((x + 30) * sc, -80 * ech * sc, (x + 15) * sc, 0);
        ctx.lineTo((x - 15) * sc, 0);
        ctx.quadraticCurveTo((x - 30) * sc, -80 * ech * sc, x * sc, -170 * ech * sc);
        ctx.fill();
      }
    },

    /* -------- MOYEN ÂGE -------- */
    chateauForts(ctx, pal, sc) {
      const c = pal.loin1;
      /* BRIQUE — comme le château 2D (châteaux→brique v1.15.3) */
      Art.matiere('brique');
      /* corps + donjon central + deux tours latérales */
      Art.rr(ctx, -110 * sc, -150 * sc, 220 * sc, 150 * sc, 4 * sc, c, null);
      Art.rr(ctx, -14 * sc, -250 * sc, 28 * sc, 100 * sc, 3 * sc, c, null);
      for (const tx of [-110, 110]) {
        Art.rr(ctx, (tx - 22) * sc, -200 * sc, 44 * sc, 200 * sc, 3 * sc, c, null);
        Art.rr(ctx, (tx - 8) * sc, -180 * sc, 16 * sc, 22 * sc, 4 * sc, '#2E3448', null);   /* meurtrière */
      }
      /* toits coniques + fanions */
      Art.tri(ctx, -110 * sc, -200 * sc, 44 * sc, 56 * sc, U.shade(c, .25), null);
      Art.tri(ctx, 110 * sc, -200 * sc, 44 * sc, 56 * sc, U.shade(c, .25), null);
      Art.tri(ctx, 0, -250 * sc, 34 * sc, 66 * sc, U.shade(c, .3), null);
      Art.matiere(null);
      Art.poly(ctx, [[0, -316 * sc], [26 * sc, -308 * sc], [0, -300 * sc]], '#E85A5A', null);
      /* porte + créneaux */
      Art.rr(ctx, -16 * sc, -52 * sc, 32 * sc, 52 * sc, 14 * sc, '#2E3448', null);
      for (let i = 0; i < 5; i++) Art.rr(ctx, (-108 + i * 46) * sc, -166 * sc, 22 * sc, 16 * sc, 2 * sc, U.shade(c, -.2), null);
    },
    sapins(ctx, pal, sc) {
      for (const [x, ech] of [[-42, .85], [8, 1], [46, .7]]) {
        const L = 62 * sc * ech;
        Art.matiere('feuillage');
        ctx.fillStyle = '#3A5A44';
        for (let i = 0; i < 3; i++)
          Art.tri(ctx, x * sc, -i * L * .5 * sc, L * (1.5 - i * .32), L, i === 2 ? '#4E7A5A' : '#3A5A44', null);
        Art.matiere('bois');
        Art.rr(ctx, (x - 5) * sc, 0, 10 * sc * ech, 14 * sc * ech, 3 * sc, '#5B4423', null);
        Art.matiere(null);
      }
    },
    meuleFoin(ctx, pal, sc) {
      Art.matiere('terre');       /* v1.15.5 : comme la meule 2D (terre) */
      Art.ell(ctx, 0, -28 * sc, 64 * sc, 44 * sc, '#E0C060', '#8A6E2E', 3 * sc);
      Art.matiere(null);
      Art.line(ctx, -56 * sc, -28 * sc, 56 * sc, -28 * sc, '#8A6E2E', 2.4 * sc);
      Art.line(ctx, -48 * sc, -42 * sc, 48 * sc, -42 * sc, '#8A6E2E', 2.4 * sc);
    },

    /* -------- FAR WEST -------- */
    mesa(ctx, pal, sc) {
      const w = 220 * sc, h = 260 * sc;
      /* GRÈS STRIÉ — comme la mesa 2D (dunes) */
      Art.matiere('dunes');
      Art.poly(ctx, [[-w, 0], [-w * .84, -h], [w * .84, -h], [w, 0]], pal.loin1, null);
      Art.rr(ctx, -w * .84, -h, w * 1.68, 16 * sc, 3 * sc, U.shade(pal.loin1, .22), null);
      Art.matiere(null);
      /* strates (bandes translucides : aplat assumé) */
      ctx.fillStyle = U.hexA(pal.loin1, .6);
      ctx.fillRect(-w * .7, -h + 52 * sc, w * 1.4, 7 * sc);
      ctx.fillRect(-w * .5, -h + 96 * sc, w * 1.0, 6 * sc);
    },
    cactusSil(ctx, pal, sc) {
      Art.matiere('cactus');    /* v1.15.5 : cactus 3D en CACTUS */
      Art.rr(ctx, -12 * sc, -190 * sc, 24 * sc, 190 * sc, 11 * sc, '#4E8E5E', null);
      Art.rr(ctx, -38 * sc, -140 * sc, 16 * sc, 74 * sc, 8 * sc, '#4E8E5E', null);
      Art.rr(ctx, 22 * sc, -120 * sc, 16 * sc, 62 * sc, 8 * sc, '#4E8E5E', null);
      Art.matiere(null);
      Art.circ(ctx, 0, -190 * sc, 5 * sc, '#E86A6A', null);
    },
    poteauTele(ctx, pal, sc) {
      Art.line(ctx, 0, 0, 0, -200 * sc, '#6E4A26', 12 * sc);
      Art.line(ctx, -56 * sc, -186 * sc, 56 * sc, -186 * sc, '#6E4A26', 8 * sc);
      ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 2.4 * sc;
      ctx.beginPath(); ctx.moveTo(-56 * sc, -192 * sc);
      ctx.quadraticCurveTo(0, -238 * sc, 56 * sc, -192 * sc); ctx.stroke();
    },

    /* -------- USINES -------- */
    usineFumee(ctx, pal, sc, t) {
      Art.matiere('brique');     /* v1.15.5 : corps BRIQUE comme le 2D */
      Art.rr(ctx, -190 * sc, -170 * sc, 380 * sc, 170 * sc, 4 * sc, pal.loin1, null);
      /* toit en dents de scie */
      for (let i = 0; i < 5; i++) Art.tri(ctx, (-150 + i * 76) * sc, -170 * sc, 76 * sc, 42 * sc, U.shade(pal.loin1, -.15), null);
      Art.matiere(null);
      /* deux cheminées MÉTAL (fumée animée → DECORS3D.anim.usineFumee) */
      Art.matiere('metal');
      for (const cx of [-120, 118]) {
        Art.rr(ctx, (cx - 14) * sc, -300 * sc, 28 * sc, 130 * sc, 3 * sc, U.shade(pal.loin1, -.15), null);
        Art.rr(ctx, (cx - 18) * sc, -300 * sc, 36 * sc, 10 * sc, 2 * sc, U.shade(pal.loin1, .25), null);
      }
      Art.matiere(null);
      /* baies vitrées chaudes (fenêtres allumées : aplat lumineux) */
      ctx.fillStyle = U.hexA('#FFD9A0', .5);
      for (let i = 0; i < 4; i++) ctx.fillRect((-160 + i * 84) * sc, -120 * sc, 54 * sc, 40 * sc);
    },
    caissesPile(ctx, pal, sc) {
      Art.matiere('bois');       /* v1.15.5 : caisses en BOIS */
      Art.rr(ctx, -70 * sc, -64 * sc, 140 * sc, 64 * sc, 4 * sc, pal.mi2, pal.mi1, 4 * sc);
      Art.rr(ctx, -52 * sc, -120 * sc, 104 * sc, 56 * sc, 4 * sc, U.shade(pal.mi2, .1), pal.mi1, 4 * sc);
      Art.matiere(null);
      Art.line(ctx, -60 * sc, -56 * sc, 60 * sc, -56 * sc, pal.mi1, 2.4 * sc);
      Art.line(ctx, -44 * sc, -108 * sc, 44 * sc, -108 * sc, pal.mi1, 2.4 * sc);
    },

    /* -------- ANNÉES NÉON -------- */
    tourNeon(ctx, pal, sc, t) {
      /* grand soleil rétro derrière la tour */
      const cy = -300 * sc, R = 120 * sc;
      const g = ctx.createLinearGradient(0, cy - R, 0, cy + R);
      g.addColorStop(0, '#FFB84D'); g.addColorStop(1, '#FF3FA4');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, cy, R, 0, 7); ctx.fill();
      ctx.fillStyle = '#2A1A54';
      for (let i = 0; i < 5; i++) ctx.fillRect(-R, cy + 16 * sc + i * 20 * sc, R * 2, 8 * sc);
      /* la tour elle-même — BÉTON (comme les tours 2D) */
      Art.matiere('beton');
      Art.rr(ctx, -110 * sc, -430 * sc, 220 * sc, 430 * sc, 4 * sc, pal.loin1, null);
      Art.matiere(null);
      ctx.fillStyle = U.hexA('#00E9FF', .5);
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 3; c++)
          if ((r * 2 + c) % 3 === 0) ctx.fillRect((-84 + c * 58) * sc, (-404 + r * 44) * sc, 16 * sc, 16 * sc);
      /* liserés néon verticaux */
      Art.rr(ctx, -116 * sc, -430 * sc, 8 * sc, 430 * sc, 2 * sc, '#00E9FF', null);
      Art.rr(ctx, 108 * sc, -430 * sc, 8 * sc, 430 * sc, 2 * sc, '#FF3FA4', null);
    },
    palmNeon(ctx, pal, sc) {
      ctx.strokeStyle = '#521A7A'; ctx.lineWidth = 13 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8 * sc, -160 * sc); ctx.stroke();
      ctx.strokeStyle = '#00E9FF'; ctx.lineWidth = 4.5 * sc;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * .52;
        ctx.beginPath(); ctx.moveTo(8 * sc, -160 * sc);
        ctx.quadraticCurveTo(8 * sc + Math.cos(a) * 50 * sc, -160 * sc + Math.sin(a) * 50 * sc - 16 * sc,
          8 * sc + Math.cos(a) * 84 * sc, -160 * sc + Math.sin(a) * 84 * sc + 16 * sc);
        ctx.stroke();
      }
    },

    /* -------- ÉPOQUE ACTUELLE -------- */
    immeubleFen(ctx, pal, sc) {
      Art.matiere('beton');      /* v1.15.5 : façade BÉTON comme le 2D */
      Art.rr(ctx, -100 * sc, -390 * sc, 200 * sc, 390 * sc, 4 * sc, pal.loin2, null);
      Art.rr(ctx, -100 * sc, -390 * sc, 200 * sc, 18 * sc, 3 * sc, pal.loin1, null);
      Art.matiere(null);
      /* fenêtres — certaines allumées (interfaces lumineuses : aplat) */
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 4; c++) {
          const lit = ((r * 3 + c * 2) % 5) === 0;
          Art.rr(ctx, (-78 + c * 42) * sc, (-360 + r * 40) * sc, 22 * sc, 26 * sc, 2 * sc,
            lit ? U.hexA('#FFE9A0', .9) : U.hexA('#33402A', .35), null);
        }
      /* château d'eau sur le toit — MÉTAL */
      Art.matiere('metal');
      Art.rr(ctx, -26 * sc, -424 * sc, 52 * sc, 34 * sc, 4 * sc, pal.loin1, null);
      Art.matiere(null);
      Art.line(ctx, -18 * sc, -390 * sc, -18 * sc, -424 * sc, pal.loin1, 4 * sc);
      Art.line(ctx, 18 * sc, -390 * sc, 18 * sc, -424 * sc, pal.loin1, 4 * sc);
    },
    arbreRue(ctx, pal, sc) {
      Art.matiere('ecorce');     /* v1.15.5 : tronc ÉCORCE */
      Art.rr(ctx, -6 * sc, -90 * sc, 12 * sc, 90 * sc, 3 * sc, '#6E4A26', '#3A3A42', 3 * sc);
      Art.matiere(null);
      Art.matiere('feuillage');  /* v1.15.5 : houppier FEUILLAGE */
      Art.circ(ctx, 0, -130 * sc, 44 * sc, '#4E9E5E', '#3A3A42', 3 * sc);
      Art.circ(ctx, -26 * sc, -108 * sc, 26 * sc, '#5FB26C', null);
      Art.matiere(null);
    },

    /* -------- CYBERPUNK -------- */
    megatour(ctx, pal, sc, t) {
      Art.matiere('beton');      /* v1.15.5 : mégatour BÉTON comme le 2D */
      Art.rr(ctx, -130 * sc, -540 * sc, 260 * sc, 540 * sc, 5 * sc, pal.loin1, null);
      Art.rr(ctx, -130 * sc, -540 * sc, 260 * sc, 22 * sc, 4 * sc, pal.loin2, null);
      Art.matiere(null);
      /* enseignes (néon : aplats lumineux) */
      const cc = ['#FF00AA', '#00D9FF', '#9D4EDD'];
      for (let i = 0; i < 3; i++) {
        Art.rr(ctx, (-96 + i * 66) * sc, (-490 + i * 60) * sc, 56 * sc, 22 * sc, 4 * sc, cc[i], null);
      }
      /* fenêtres néon */
      ctx.fillStyle = U.hexA('#00D9FF', .35);
      for (let r = 0; r < 6; r++)
        for (let c2 = 0; c2 < 6; c2++)
          ctx.fillRect((-98 + c2 * 34) * sc, (-380 + r * 46) * sc, 12 * sc, 18 * sc);
      /* antenne (feu clignotant → DECORS3D.anim.megatour) */
      Art.line(ctx, 0, -540 * sc, 0, -580 * sc, '#2E3E5E', 5 * sc);
    },
    tuyauxNeon(ctx, pal, sc) {
      ctx.strokeStyle = '#16345A'; ctx.lineWidth = 14 * sc;
      ctx.beginPath(); ctx.moveTo(-60 * sc, 0); ctx.lineTo(30 * sc, 0);
      ctx.lineTo(30 * sc, -180 * sc); ctx.stroke();
      ctx.strokeStyle = U.hexA('#00D9FF', .8); ctx.lineWidth = 3 * sc;
      ctx.beginPath(); ctx.moveTo(-60 * sc, -4 * sc); ctx.lineTo(26 * sc, -4 * sc);
      ctx.lineTo(26 * sc, -176 * sc); ctx.stroke();
      Art.circ(ctx, 30 * sc, -186 * sc, 10 * sc, U.hexA('#FF00AA', .6), null);
    },

    /* -------- ROYAUME MAGIQUE -------- */
    chateauBonbon(ctx, pal, sc) {
      const cols = ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF'];
      Art.matiere('cristal');    /* v1.15.5 : bonbons en CRISTAL comme le 2D */
      for (const [tx, th, tc] of [[-90, 160, '#F5A0C9'], [90, 130, '#C9A7E8'], [0, 220, '#F5C0DC']]) {
        Art.rr(ctx, (tx - 20) * sc, -th * sc, 40 * sc, th * sc, 10 * sc, tc, '#5B3A82', 3 * sc);
        Art.tri(ctx, tx * sc, -th * sc, 50 * sc, 40 * sc, cols[(tx + 90) / 90 % 5 | 0], '#5B3A82', 3 * sc);
      }
      Art.matiere(null);
      Art.rr(ctx, -16 * sc, -46 * sc, 32 * sc, 46 * sc, 15 * sc, '#5B3A82', '#5B3A82', 2 * sc);
      Art.circ(ctx, 0, -120 * sc, 6 * sc, '#5B3A82', null);
    },
    sucetteGuimauve(ctx, pal, sc) {
      Art.line(ctx, 0, 0, 0, -150 * sc, '#B89AD9', 9 * sc);
      Art.matiere('cristal');    /* v1.15.5 : guimauve en CRISTAL */
      Art.circ(ctx, 0, -180 * sc, 46 * sc, '#F0E1FA', '#8A5FB5', 3 * sc);
      Art.circ(ctx, -22 * sc, -160 * sc, 20 * sc, '#F8EEFF', null);
      Art.matiere(null);
      Art.star(ctx, 26 * sc, -200 * sc, 9 * sc, .3, '#FFD23F', null);
    },
  },
};
