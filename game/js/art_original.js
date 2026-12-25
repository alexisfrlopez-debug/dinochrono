/* DINOCHRONO v1.15.7 — JEU ORIGINAL : LES VÉRITABLES GRAPHISMES DE 2014
   ==========================================================================
   Retour client : « concernant le jeu original de 2014, je veux les
   véritables graphismes du jeu original et qu'ils ne soient pas affectés
   par le choix du mode graphique ».

   AVANT : le mode JEU ORIGINAL rendait le monde avec les peintres de L'ÉPOQUE
   ET DU STYLE sélectionné (cartoon, pixel art, réalisme, photo animé…),
   puis maquillait le tout d'une passe plein écran (réduction /4 + niveaux
   de gris + posterisation) : la silhouette du dino, des cactus et du
   ptérodactyle changeait donc AVEC le style choisi, et les photos « photo
   animé » ne ressemblaient jamais au classique.

   MAINTENANT : le monde du classique est peint par CE module dédié, avec
   de VRAIS SPRITES PIXEL recréés fidèlement à 2014 — le T-Rex (44×47 comme
   l'original : courses alternées, pose de saut, œil en croix à la mort,
   clin d'œil à l'arrêt), les cactus petit/moyen/grand, le ptérodactyle à
   deux battements d'ailes, le rocher (Dinochrono l'ajoute au bestiaire du
   désert — il n'existait pas en 2014, il est dessiné DANS LE MÊME style),
   les nuages, la lune, les étoiles qui scintillent la nuit, la ligne
   d'horizon et ses cailloux, et le score « HI 00000 00000 » en police
   pixel. Le peintre est branché AVANT toute lecture de style : AUCUN des
   7 modes graphiques (ni le délire) ne peut plus toucher au classique.

   Fidélité physique : les boîtes de collision ne bougent PAS d'un pixel —
   chaque sprite est dessiné à la taille de SA boîte existante (le T-Rex
   aligne son museau sur le bord droit de la boîte du dino, les cactus
   remplissent la leur). Seul le RENDU change.

   Techniques : sprites pré-rendus sur canevas 1:1 (encre « jour » #535353
   et encre « nuit » #E8E8E8, fondu croisé pendant l'inversion ~35 points),
   blits nearest-neighbor (aucun lissage), fills rectangulaires purs — le
   rendu logiciel tient la cadence. */
'use strict';

const ORIG2014 = (() => {

  /* ---------- couleurs du classique (jour / nuit, mélange linéaire) ---------- */
  const JOUR = { papier: [247, 247, 247], encre: [83, 83, 83] };      /* #F7F7F7 / #535353 */
  const NUIT = { papier: [22, 22, 22], encre: [232, 232, 232] };      /* #161616 / #E8E8E8 */
  function mix(a, b, t) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  /* ---------- fabrique de sprites : opérations rect (encre) / trou ---------- */
  const GRILLES = {};   /* nom -> {w, h, gr:Uint8Array} */
  const SPR = {};       /* nom -> {jour:canvas, nuit:canvas} */

  function grilles(nom, w, h, ops) {
    const gr = new Uint8Array(w * h);
    for (const o of ops) {
      const t = o[0], x0 = o[1], y0 = o[2], x1 = o[3], y1 = o[4];
      for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++)
          gr[y * w + x] = (t === 'r') ? 1 : 0;
    }
    GRILLES[nom] = { w, h, gr };
  }

  function canvasEncre(nom, rgb) {
    const g = GRILLES[nom];
    const cv = document.createElement('canvas');
    cv.width = g.w; cv.height = g.h;
    const c = cv.getContext('2d');
    const im = c.createImageData(g.w, g.h);
    for (let i = 0; i < g.gr.length; i++) {
      if (g.gr[i]) {
        im.data[i * 4] = rgb[0]; im.data[i * 4 + 1] = rgb[1]; im.data[i * 4 + 2] = rgb[2]; im.data[i * 4 + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
    return cv;
  }

  function sprite(nom) {
    let p = SPR[nom];
    if (!p) {
      p = SPR[nom] = { jour: canvasEncre(nom, JOUR.encre), nuit: canvasEncre(nom, NUIT.encre) };
    }
    return p;
  }

  /* blit nearest-neighbor ; fondu jour↔nuit par double passe alpha */
  function blit(ctx, nom, x, y, w, h, n, alpha) {
    const p = sprite(nom);
    const lisse = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    if (n <= 0.003) {
      ctx.globalAlpha = alpha === undefined ? 1 : alpha;
      ctx.drawImage(p.jour, x, y, w, h);
    } else if (n >= 0.997) {
      ctx.globalAlpha = alpha === undefined ? 1 : alpha;
      ctx.drawImage(p.nuit, x, y, w, h);
    } else {
      ctx.globalAlpha = (1 - n) * (alpha === undefined ? 1 : alpha);
      ctx.drawImage(p.jour, x, y, w, h);
      ctx.globalAlpha = n * (alpha === undefined ? 1 : alpha);
      ctx.drawImage(p.nuit, x, y, w, h);
    }
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = lisse;
  }

  /* ---------- LE T-REX (44×47, comme l'original) ----------
     Tête rectangulaire à droite (œil 2×2, museau en retrait d'un pixel),
     corps bedaine ronde, queue en coin à gauche, bras minuscule,
     deux pattes épaisses aux pieds pointés. Course : les jambes
     alternent (pied avant posé / pied arrière relevé). Mort : œil en
     croix. Arrêt/intro : pose immobile + clin d'œil périodique. */
  function corpsTrex(ops) {
    // tête
    ops.push(['r', 26, 0, 43, 9]);
    ops.push(['t', 29, 2, 30, 3]);            /* œil (2×2) */
    ops.push(['t', 36, 8, 43, 9]);            /* mâchoire : museau en retrait, bouche ouverte */
    // cou puis corps (arrondi bedaine)
    ops.push(['r', 24, 10, 33, 10]);
    ops.push(['r', 23, 11, 33, 11]);
    ops.push(['r', 22, 12, 33, 12]);
    ops.push(['r', 21, 13, 33, 13]);
    ops.push(['r', 20, 14, 34, 14]);
    ops.push(['r', 19, 15, 34, 15]);
    ops.push(['r', 18, 16, 34, 16]);
    ops.push(['r', 17, 17, 34, 17]);
    ops.push(['r', 16, 18, 34, 18]);
    ops.push(['r', 15, 19, 34, 19]);
    ops.push(['r', 14, 20, 34, 20]);
    ops.push(['r', 13, 21, 34, 21]);
    ops.push(['r', 13, 22, 36, 23]);          /* bras tendu vers l'avant */
    ops.push(['r', 13, 24, 34, 27]);          /* avant-bras qui redescend */
    ops.push(['r', 13, 28, 34, 29]);
    ops.push(['r', 14, 30, 34, 30]);
    ops.push(['r', 14, 31, 34, 31]);
    ops.push(['r', 15, 32, 33, 32]);
    // queue en coin — pointe fine à gauche, marches nettes vers le corps
    ops.push(['r', 8, 16, 13, 16]);
    ops.push(['r', 6, 17, 13, 17]);
    ops.push(['r', 4, 18, 15, 18]);
    ops.push(['r', 2, 19, 15, 19]);
    ops.push(['r', 1, 20, 13, 20]);
    ops.push(['r', 0, 21, 13, 22]);
    ops.push(['r', 2, 23, 13, 23]);
    ops.push(['r', 4, 24, 13, 24]);
    ops.push(['r', 6, 25, 13, 25]);
    ops.push(['r', 8, 26, 13, 26]);
    ops.push(['r', 10, 27, 13, 27]);
    return ops;
  }

  (function construireSprites() {
    // ---- pose immobile / saut : les deux pattes posées
    let ops = corpsTrex([]);
    ops.push(['r', 16, 33, 20, 44]); ops.push(['r', 16, 45, 23, 46]);   /* patte arrière + pied */
    ops.push(['r', 26, 33, 30, 44]); ops.push(['r', 26, 45, 33, 46]);   /* patte avant + pied */
    grilles('trex_arret', 44, 47, ops);

    // ---- course A : patte avant posée (grand pas), arrière relevée
    ops = corpsTrex([]);
    ops.push(['r', 26, 33, 30, 44]); ops.push(['r', 26, 45, 34, 46]);   /* patte avant posée, pied porté loin */
    ops.push(['r', 16, 33, 20, 40]); ops.push(['r', 15, 41, 19, 43]);   /* patte arrière relevée, talon replié SOUS la cuisse */
    grilles('trex_course_a', 44, 47, ops);

    // ---- course B : patte arrière posée, avant relevée
    ops = corpsTrex([]);
    ops.push(['r', 16, 33, 20, 44]); ops.push(['r', 16, 45, 24, 46]);   /* patte arrière posée */
    ops.push(['r', 26, 33, 30, 40]); ops.push(['r', 28, 41, 32, 43]);   /* patte avant relevée, pointe repliée SOUS la cuisse */
    grilles('trex_course_b', 44, 47, ops);

    // ---- mort : pattes posées, œil en croix
    ops = corpsTrex([]);
    ops.push(['r', 16, 33, 20, 44]); ops.push(['r', 16, 45, 23, 46]);
    ops.push(['r', 26, 33, 30, 44]); ops.push(['r', 26, 45, 33, 46]);
    ops.push(['t', 28, 1, 32, 5]);                                        /* cavité de l'œil (5×5, bordée) */
    for (let i = 0; i <= 4; i++) {                                         /* croix d'encre */
      ops.push(['r', 28 + i, 1 + i, 28 + i, 1 + i]);
      ops.push(['r', 32 - i, 1 + i, 32 - i, 1 + i]);
    }
    grilles('trex_mort', 44, 47, ops);

    // ---- saut : deux pattes visibles côte à côte, légèrement fléchies
    ops = corpsTrex([]);
    ops.push(['r', 17, 33, 20, 42]); ops.push(['r', 23, 33, 26, 42]);   /* deux cuisses distinctes */
    ops.push(['r', 17, 43, 20, 43]); ops.push(['r', 23, 43, 26, 43]);
    ops.push(['r', 17, 44, 22, 46]); ops.push(['r', 22, 44, 27, 46]);   /* deux pieds qui traînent */
    grilles('trex_saut', 44, 47, ops);

    // ---- cactus petit (20×34) : tronc + deux bras soudés (joint 4 px)
    grilles('cactus_s', 20, 34, [
      ['r', 8, 0, 11, 33],                          /* tronc */
      ['t', 8, 0, 8, 0], ['t', 11, 0, 11, 0],      /* coins adoucis */
      ['r', 1, 2, 4, 12], ['t', 1, 2, 1, 2], ['t', 4, 2, 4, 2],   /* bras gauche */
      ['r', 5, 8, 7, 11],                            /* pont gauche (4 px de haut) */
      ['r', 15, 6, 18, 16], ['t', 15, 6, 15, 6], ['t', 18, 6, 18, 6], /* bras droit */
      ['r', 12, 12, 14, 15],                         /* pont droit (4 px de haut) */
    ]);

    // ---- cactus moyen (31×50)
    grilles('cactus_m', 31, 50, [
      ['r', 13, 0, 17, 49],
      ['t', 13, 0, 13, 0], ['t', 17, 0, 17, 0],
      ['r', 4, 10, 8, 24], ['t', 4, 10, 4, 10], ['t', 8, 10, 8, 10],
      ['r', 9, 16, 12, 19],
      ['r', 23, 4, 27, 18], ['t', 23, 4, 23, 4], ['t', 27, 4, 27, 4],
      ['r', 18, 12, 22, 15],
    ]);

    // ---- cactus grand (23×46)
    grilles('cactus_l', 23, 46, [
      ['r', 9, 0, 13, 45],
      ['t', 9, 0, 9, 0], ['t', 13, 0, 13, 0],
      ['r', 2, 8, 5, 26], ['t', 2, 8, 2, 8], ['t', 5, 8, 5, 8],
      ['r', 6, 14, 8, 17],
      ['r', 18, 2, 21, 20], ['t', 18, 2, 18, 2], ['t', 21, 2, 21, 2],
      ['r', 14, 10, 17, 13],
    ]);

    // ---- rocher (26×17) — l'ajout Dinochrono au désert de 2014, dans le style
    grilles('rocher', 26, 17, [
      ['r', 10, 0, 15, 1],
      ['r', 7, 2, 18, 3],
      ['r', 4, 4, 21, 5],
      ['r', 2, 6, 23, 8],
      ['r', 0, 9, 25, 16],
      ['t', 0, 16, 0, 16], ['t', 25, 16, 25, 16],
      ['t', 8, 6, 9, 7], ['t', 17, 10, 18, 11], ['t', 5, 13, 6, 14],   /* cailloux en creux */
    ]);

    // ---- ptérodactyle (44×20), deux battements — bec à gauche (vers le dino).
    //      Les deux cadres partagent le MÊME corps (bec, crête, tronc,
    //      queue) : SEULE L'AILE BOUGE — le flap ne fait pas « sauter » la
    //      silhouette (retour contrôle planche v2).
    const PTERO_CORPS = [
      ['r', 2, 9, 7, 10],                            /* bec (pointe à gauche) */
      ['r', 0, 10, 1, 10],
      ['r', 8, 6, 14, 11],                           /* tête — soudée au corps (contrôle ASCII) */
      ['r', 13, 4, 16, 6],                           /* crête rejetée en arrière */
      ['r', 8, 12, 15, 12],                          /* sous la tête */
      ['r', 15, 8, 36, 13],                          /* corps (épais, identique aux 2 cadres) */
      ['r', 36, 9, 43, 11],                          /* queue effilée */
      ['r', 20, 14, 21, 15], ['r', 27, 14, 28, 15],  /* pattes bougonnes */
    ];
    grilles('ptero_haut', 44, 20, PTERO_CORPS.concat([
      ['r', 24, 0, 29, 3],                           /* sommet de l'aile levée */
      ['r', 21, 4, 32, 8],                           /* aile qui s'élargit en descendant */
    ]));
    grilles('ptero_bas', 44, 20, PTERO_CORPS.concat([
      ['r', 22, 14, 31, 16],                         /* aile abaissée */
      ['r', 24, 17, 29, 19],
    ]));

    // ---- nuage (28×10) : trois bosses rondes + base plate, comme l'original
    grilles('nuage', 28, 10, [
      ['r', 12, 0, 16, 0],
      ['r', 10, 1, 18, 1],
      ['r', 9, 2, 19, 2],
      ['r', 8, 3, 20, 3],
      ['r', 4, 4, 24, 4],
      ['r', 3, 5, 25, 5],
      ['r', 2, 6, 26, 6],
      ['r', 2, 7, 26, 7],
      ['r', 1, 8, 27, 8],
      ['r', 0, 9, 27, 9],
    ]);

    // ---- lune (20×20) : disque pixel + trois mers
    (function () {
      const ops = [];
      const R = 9.5;
      for (let y = 0; y < 20; y++) {
        const dy = y - R;
        const hh = Math.sqrt(Math.max(0, R * R - dy * dy));
        if (hh < 1) continue;
        const x0 = Math.round(10 - hh), x1 = Math.round(10 + hh) - 1;
        if (x1 >= x0) ops.push(['r', x0, y, x1, y]);
      }
      ops.push(['t', 6, 5, 8, 7]);                    /* mer 1 */
      ops.push(['t', 12, 11, 14, 13]);                /* mer 2 */
      ops.push(['t', 5, 12, 6, 13]);                  /* mer 3 */
      grilles('lune', 20, 20, ops);
    })();

    // ---- police pixel 5×7 (chiffres + HI)
    const G = {
      '0': '01110 10001 10001 10001 10001 10001 01110',
      '1': '00100 01100 00100 00100 00100 00100 01110',
      '2': '01110 10001 00001 00110 01000 10000 11111',
      '3': '11110 00001 00001 01110 00001 00001 11110',
      '4': '00010 00110 01010 10010 11111 00010 00010',
      '5': '11111 10000 11110 00001 00001 10001 01110',
      '6': '00110 01000 10000 11110 10001 10001 01110',
      '7': '11111 00001 00010 00100 01000 01000 01000',
      '8': '01110 10001 10001 01110 10001 10001 01110',
      '9': '01110 10001 10001 01111 00001 00010 01100',
      'H': '10001 10001 10001 11111 10001 10001 10001',
      'I': '11111 00100 00100 00100 00100 00100 11111',
      ' ': '00000 00000 00000 00000 00000 00000 00000',
    };
    for (const c in G) {
      const lignes = G[c].split(' ');
      const ops = [];
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++)
        if (lignes[y][x] === '1') ops.push(['r', x, y, x, y]);
      grilles('ch_' + c, 5, 7, ops);
    }
  })();

  /* ---------- utilitaires ---------- */
  function h32(k) {   /* hash déterministe 0..1 */
    let n = k | 0;
    n = (n ^ 61) ^ (n >>> 16);
    n = (n + (n << 3)) | 0;
    n = n ^ (n >>> 4);
    n = Math.imul(n, 0x27d4eb2d);
    n = n ^ (n >>> 15);
    return (n >>> 0) / 4294967295;
  }

  function pad5(v) {
    v = Math.max(0, Math.floor(v));
    let s = String(v);
    while (s.length < 5) s = '0' + s;
    return s;
  }

  /* ---------- LE MONDE DU CLASSIQUE ---------- */
  function monde(ctx, J) {
    const W = J.W, H = J.H, s = J.s, gy = J.gy, t = J.t;
    const n = U.clamp(J.nuit || 0, 0, 1);
    const papier = mix(JOUR.papier, NUIT.papier, n);
    const encre = mix(JOUR.encre, NUIT.encre, n);

    /* ciel ET sol : le blanc (ou la nuit) uniforme de 2014 — un seul aplat */
    ctx.fillStyle = papier;
    ctx.fillRect(0, 0, W, H);

    /* unité pixel du monde : celle du T-Rex (47 lignes = 112·s — la hauteur
       historique du dino Dinochrono, les boîtes de jeu ne bougent pas) */
    const PX = (112 * s) / 47;

    /* --- la nuit : étoiles qui scintillent + lune --- */
    if (n > 0.02) {
      ctx.fillStyle = encre;
      for (let i = 0; i < 12; i++) {
        const sx = (((i * 173 + 59) % 97) / 97) * W;
        const sy = (0.06 + (((i * 89) % 53) / 53) * 0.38) * H;
        const scint = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.9 + (i % 4) * 0.35) + i * 2.3));
        ctx.globalAlpha = Math.min(1, n * scint * 1.15);
        const st = 2.6 * s;
        if (i % 3 === 0) {   /* étoile à croix */
          ctx.fillRect(sx - st, sy, st * 2, st * 0.62);
          ctx.fillRect(sx - st * 0.31, sy - st * 0.69, st * 0.62, st * 2);
        } else {
          ctx.fillRect(sx, sy, st, st);
        }
      }
      ctx.globalAlpha = 1;
      const ml = 2.1 * s;   /* la lune, discrètement */
      blit(ctx, 'lune', W * 0.78 - 10 * ml, H * 0.13, 20 * ml, 20 * ml, n);
    }

    /* --- nuages qui dérivent (jour et nuit, plus lents que le sol) --- */
    const perio = W + 300 * s;
    for (let i = 0; i < 3; i++) {
      const base = ((i * 727) % 1000) / 1000 * perio;
      const drift = J.scrollX * 0.22 + t * (5 + i * 2.4) * s;
      let cx = (base - drift) % perio;
      if (cx < 0) cx += perio;
      cx -= 150 * s;
      const cy = H * (0.09 + (i * 0.117) % 0.2);
      const ech = (1.7 + (i % 3) * 0.25) * s;
      blit(ctx, 'nuage', cx, cy, 28 * ech, 10 * ech, n, 0.42);
    }

    /* --- la ligne d'horizon et ses cailloux --- */
    const epLigne = Math.max(2, Math.round(2 * PX));
    ctx.fillStyle = encre;
    ctx.fillRect(0, gy, W, epLigne);
    /* cailloux posés sur la ligne + tirets sous la ligne, déterministes */
    const SEG = 26 * s;
    const k0 = Math.floor(J.scrollX / SEG) - 1;
    const nk = Math.ceil(W / SEG) + 3;
    for (let k = k0; k < k0 + nk; k++) {
      const r = h32(k * 31 + 7);
      if (r < 0.5) continue;
      const x = k * SEG - J.scrollX + h32(k) * SEG * 0.7;
      if (r < 0.8) {
        ctx.fillRect(Math.round(x), Math.round(gy - Math.max(1, Math.round(PX))), Math.round(2 * PX), Math.max(1, Math.round(PX)));
      } else {
        ctx.fillRect(Math.round(x), Math.round(gy + epLigne + Math.round(2 * PX)), Math.round(2 * PX), Math.max(1, Math.round(PX)));
      }
    }

    /* --- obstacles : chaque sprite remplit SA boîte de collision --- */
    for (const o of J.obstacles) {
      let nom = null;
      if (o.k === 'ptero') nom = (Math.floor(t * 6) % 2 === 0) ? 'ptero_haut' : 'ptero_bas';
      else if (o.k === 'cactus1') nom = (o.h <= 50) ? 'cactus_s' : 'cactus_m';
      else if (o.k === 'cactus2') nom = 'cactus_l';
      else if (o.k === 'rocher') nom = 'rocher';
      else nom = 'cactus_s';
      const w = o.w * s, h = o.h * s;
      blit(ctx, nom, o.x, o.y - h, w, h, n);
    }

    /* --- le T-Rex --- */
    const d = J.dino;
    const dpw = Math.round(44 * PX), dph = Math.round(112 * s);
    /* le museau s'aligne sur le bord droit de la boîte de collision du dino
       (d.x + 49·s) : la mort arrive EXACTEMENT quand le nez touche */
    const dx = d.x + 49 * s - dpw;
    const dy = d.y - dph;
    let nomTrex;
    if (d.mort) nomTrex = 'trex_mort';
    else if (J.etat !== 'joue') nomTrex = 'trex_arret';
    else if (!d.auSol) nomTrex = 'trex_saut';
    else nomTrex = (Math.floor(t * 9) % 2 === 0) ? 'trex_course_a' : 'trex_course_b';
    blit(ctx, nomTrex, dx, dy, dpw, dph, n);
    /* à l'arrêt (intro/menu), le dino CLIGNE DES YEUX comme l'original */
    if (nomTrex === 'trex_arret' && (t % 3.1) < 0.16) {
      ctx.fillStyle = encre;
      ctx.fillRect(dx + 29 * PX, dy + 2 * PX, 2 * PX, 2 * PX);
    }
  }

  /* ---------- LE HUD DU CLASSIQUE : « HI 00000 00000 » en pixel ---------- */
  function hud(ctx, s) {
    const J = Jeu;
    const n = U.clamp(J.nuit || 0, 0, 1);
    const encre = mix(JOUR.encre, NUIT.encre, n);
    ctx.fillStyle = encre;
    const ech = 2.15 * s;                 /* un pixel de police = 2,15 px */
    const lh = 7 * ech + 2.5 * ech;       /* interligne (7 + espace 2,5) */
    const hi = Math.max(J.recordPts || 0, (Save.data && Save.data.originalRecord) || 0);
    const score = pad5(J.pts);
    const hiTxt = 'HI ' + pad5(hi);
    /* dessine une rangée de glyphes, alignée à DROITE comme en 2014 */
    function ligne(txt, xDroite, y) {
      let x = xDroite;
      for (let i = txt.length - 1; i >= 0; i--) {
        const c = txt[i];
        x -= 5 * ech;
        if (c !== ' ') blit(ctx, 'ch_' + c, x, y, 5 * ech, 7 * ech, n);
        x -= 1.6 * ech;                   /* interlettre */
      }
    }
    ligne(hiTxt, J.W - 26 * s, 30 * s);
    ligne(score, J.W - 26 * s, 30 * s + lh);
  }

  return { monde, hud, sprite, grilles, GRILLES };
})();
