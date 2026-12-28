/* DINOCHRONO — art noyau : primitives, personnage, items, logo, portail */
'use strict';

const F_LOGO = '"Luckiest Guy", sans-serif';
const F_UI = '"Baloo 2", "Noto Sans", sans-serif';

const Art = {
  /* rectangle arrondi (chemin) */
  rrp(ctx, x, y, w, h, r) {
    /* v1.15.8 : garde-finite — ctx.arcTo lève une exception (et tuait la
       boucle) dès qu'une dimension n'est pas finie ; un rectangle dégradé
       vaut mieux qu'un jeu figé */
    if (!isFinite(x) || !isFinite(y) || !isFinite(w) || !isFinite(h) || !isFinite(r)) {
      if (!isFinite(x)) x = 0;
      if (!isFinite(y)) y = 0;
      w = isFinite(w) ? Math.abs(w) : 0; h = isFinite(h) ? Math.abs(h) : 0;
      r = 0;
    }
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    if (r < .01) r = 0;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
  rr(ctx, x, y, w, h, r, fill, stroke, lw, matiere) {
    this.rrp(ctx, x, y, w, h, r);
    /* v1.4 : le remplissage/contour passent par le MATÉRIAU du style ;
       v1.15.3 : matière optionnelle (bois, feuillage, métal…) — texture
       réaliste EN RAPPORT AVEC L'ÉLÉMENT, en PHOTO ANIMÉ */
    MAT.shape(ctx, { x, y, w, h }, fill, stroke, lw, matiere || this._matiere);
  },
  /* ---------- v1.13.5 : LA BULLE « INTERFACE » EN DIRECT (retour client) —
     « je veux que l'image soit aussi propre en jeu que celle de la
     cinématique de défaite, avec les bulles blanches sans fond “mur de
     pierre” ». Art.rr route son crème par MAT.shape : en PHOTO ANIMÉ,
     le remplissage devient la TEXTURE DE PIERRE teintée + modelé (0 px
     crème pur sur les sondes v1.13.4 : étiquette 953 px pierre, sursaut
     6 930, gardien 4 061 — contre 41 206 px crème pur sur la parade
     v1.13.4, peinte en direct). Ces bulles-là sont des INTERFACES :
     boîte + queue peintes SANS matériau, crème uni, liseré bleu nuit,
     ombre portée douce — lisibilité identique dans les 6 styles.
     Réutilise la recette prouvée de la parade (ui.js v1.13.4) pour les
     bulles EN JEU : étiquettes de première rencontre, sursaut « ! »,
     cartouche du gardien. */
  bulleDirecte(ctx, x, y, w, h, r, queue) {
    /* boîte à coins arrondis, SANS MAT : crème 97 % + ombre portée */
    this.rrp(ctx, x, y, w, h, r);
    ctx.save();
    ctx.shadowColor = 'rgba(20,14,40,0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(255,246,227,0.97)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#241D33';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke();
    /* queue optionnelle : pointe sous la boîte, couture invisible au
       rassemblement (le remplissage recouvre le liseré du bas) */
    if (queue) {
      const qy = y + h;
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 10, qy);
      ctx.lineTo(x + w / 2 + 10, qy);
      ctx.lineTo(x + w / 2, qy + 15);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,246,227,0.97)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 10, qy);
      ctx.lineTo(x + w / 2, qy + 15);
      ctx.lineTo(x + w / 2 + 10, qy);
      ctx.stroke();
    }
  },
  /* v1.13.5 : POLICE LISIBLE des bulles EN JEU — la parade de défaite est
     passée à 21 px (v1.13.3) ; les bulles de jeu restées à 15-17 px
     paraissaient d'autant plus brouillon que leur fond était « mur de
     pierre ». Ces bulles sont des interfaces : même échelle que la
     parade — F_UI BOLD, corps CLAIREMENT plus grand que le picto de
     l'époque, assiette crème à fort contraste.
     v1.15.5 (retour client : « certaines bulles encore illisibles,
     police trop petite ») : régime porté à 24 px (21 → 24), boîtes à
     l'échelle. */
  BULLE_FS: 24,
  /* v1.15.3 : curseur de MATIÈRE — le peintre le règle avant ses formes
     ('bois', 'feuillage', 'metal'…) et le relâche après ; ell/poly/star
     le routent vers MAT.shape (texture réaliste en PHOTO ANIMÉ). */
  _matiere: null,
  matiere(m) { this._matiere = m || null; },
  ell(ctx, x, y, rx, ry, fill, stroke, lw) {
    /* garde-fou : un rayon négatif (ex. rayon animé par sinus) ferait
       planter ctx.ellipse et tuerait la boucle de jeu (v1.4-T1) */
    rx = Math.abs(rx) || .01; ry = Math.abs(ry) || .01;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    MAT.shape(ctx, { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }, fill, stroke, lw, this._matiere);
  },
  circ(ctx, x, y, r, fill, stroke, lw) { this.ell(ctx, x, y, r, r, fill, stroke, lw); },
  poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    pts.forEach((p, i) => {
      i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
      if (p[0] < mx) mx = p[0]; if (p[0] > Mx) Mx = p[0];
      if (p[1] < my) my = p[1]; if (p[1] > My) My = p[1];
    });
    ctx.closePath();
    MAT.shape(ctx, { x: mx, y: my, w: Mx - mx, h: My - my }, fill, stroke, lw, this._matiere);
  },
  tri(ctx, x, y, w, h, fill, stroke, lw) {
    this.poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x, y - h]], fill, stroke, lw);
  },
  star(ctx, x, y, r, rot, fill, stroke, lw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr2 = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    MAT.shape(ctx, { x: x - r, y: y - r, w: r * 2, h: r * 2 }, fill, stroke, lw, this._matiere);
    ctx.restore();
  },
  glow(ctx, x, y, r, color, a) {
    r = Math.max(.5, Math.abs(r));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, U.hexA(color, a === undefined ? 0.5 : a));
    g.addColorStop(1, U.hexA(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  },
  line(ctx, x1, y1, x2, y2, color, lw, cap) {
    MAT.trait(ctx, x1, y1, x2, y2, color, lw, cap);
  },
  /* œil mignon */
  eye(ctx, x, y, r, opt) {
    opt = opt || {};
    const blanc = opt.blanc || '#FFFFFF';
    const noir = opt.noir || '#241D33';
    if (opt.blinde) { // paupière fermée
      Art.line(ctx, x - r * .8, y, x + r * .8, y, noir, r * .5);
      return;
    }
    Art.circ(ctx, x, y, r, blanc, noir, r * 0.18);
    const px = x + (opt.vx || 0) * r * .35, py = y + (opt.vy || 0) * r * .35;
    Art.circ(ctx, px, py + r * .1, r * .42, noir);
    if (opt.r > 5 && !opt.plat) Art.circ(ctx, px - r * .18, py - r * .08, r * .12, '#FFFFFF');
  },
  /* œil en croix (mort) */
  eyeX(ctx, x, y, r, noir) {
    noir = noir || '#241D33';
    const k = r * .7;
    Art.line(ctx, x - k, y - k, x + k, y + k, noir, r * .45);
    Art.line(ctx, x - k, y + k, x + k, y - k, noir, r * .45);
  },
  txt(ctx, str, x, y, opt) {
    opt = opt || {};
    const s = opt.s || 1;
    const fs = (opt.size || 40) * s;
    ctx.font = `${opt.gras ? '700 ' : ''}${fs}px ${opt.police || F_UI}`;
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    /* v1.6.2 PHOTO ANIMÉ : CONTOUR AUTOMATIQUE — la photo-texture plein cadre
       rendait illisibles les textes dessinés sans contour (menus, HUD, noms
       des dinos, valeurs d'options…). En style 5, tout Art.txt sans épaisseur
       de contour explicite (lw undefined — lw:0 reste « aucun contour »)
       reçoit un liseré sombre calibré sur la taille de police. */
    const lwPx = opt.lw !== undefined ? opt.lw * s
      : (typeof MAT !== 'undefined' && MAT.st() === 5 ? Math.max(3 * s, fs * .16) : 0);
    if (lwPx > 0) {
      ctx.lineJoin = 'round';
      ctx.strokeStyle = opt.contour || '#241D33';
      ctx.lineWidth = lwPx;
      ctx.strokeText(str, x, y);
    }
    if (opt.fill) { ctx.fillStyle = opt.fill; ctx.fillText(str, x, y); }
    else { ctx.fillStyle = '#241D33'; ctx.fillText(str, x, y); }
  },
  /* texte avec mesure */
  mesure(ctx, str, size, s, gras, police) {
    ctx.font = `${gras ? '700 ' : ''}${size * (s || 1)}px ${police || F_UI}`;
    return ctx.measureText(str).width;
  },
  /* nuage cartoon */
  nuage(ctx, x, y, r, fill, alpha) {
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r * .55, Math.PI, Math.PI * 1.9);
    ctx.arc(x + r * .5, y - r * .28, r * .48, Math.PI * .8, Math.PI * 1.95);
    ctx.arc(x + r * .95, y, r * .5, Math.PI * 1.1, Math.PI * 2.05);
    ctx.arc(x + r * .5, y + r * .3, r * .55, Math.PI * 1.95, Math.PI * .98);
    ctx.closePath(); ctx.fill();
    if (alpha !== undefined) ctx.globalAlpha = 1;
  },
};

/* palette du personnage — REX reste la peau par défaut (compatible) */
const PAL_DINO = {
  corps: '#57C4A3', corps2: '#3DAA8A', ventre: '#FFF3D2',
  contour: '#243038', joue: '#FF9BB0', douille: '#2E8C79',
};
const PAL_LICORNE = {
  corps: '#FDF6FF', corps2: '#EBD8F7', ventre: '#FFD9EE',
  contour: '#4A3358', joue: '#FFA9C4', douille: '#D9B8FF',
  criniere: ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF'],
};

/* ---------- Les 6 dinosaures adoptables ----------
   v1.13 : au-delà des couleurs, chaque compagnon est une ESPÈCE différente —
   REX le T-Rex, PIROLETTE le ptérodactyle, BLUB le vélociraptor, CARAMEL le
   tricératops, MENTHE le stégosaure, NOUGAT l'ankylosaure. Le champ espece
   pilote les détails de silhouette (tête, dos, queue, ornements) en cartoon
   ET les pièces photo articulées du style PHOTO ANIMÉ. */
const DINO_SKINS = [
  { id: 'rex', espece: 'trex', nom: 'REX', sous: 'T-Rex classique. Vert, fier et ponctuel.',
    corps: '#57C4A3', corps2: '#3DAA8A', ventre: '#FFF3D2', contour: '#243038', joue: '#FF9BB0', douille: '#2E8C79' },
  { id: 'pirolette', espece: 'ptero', nom: 'PIROLETTE', sous: 'Ptérodactyle rose. Bat des ailes en tournant sur elle-même. En théorie.',
    corps: '#FF9BB0', corps2: '#F27595', ventre: '#FFF0F5', contour: '#5A2440', joue: '#E85A85', douille: '#D94F7E' },
  { id: 'blub', espece: 'raptor', nom: 'BLUB', sous: 'Vélociraptor bleu lagune. N\'a encore jamais vu la mer.',
    corps: '#5EB1FF', corps2: '#3D8FDF', ventre: '#EAF6FF', contour: '#1E3450', joue: '#FFA9C4', douille: '#2F6FC4' },
  { id: 'caramel', espece: 'tricera', nom: 'CARAMEL', sous: 'Tricératops orange doré. Trois cornes, zéro vitesse en reverse.',
    corps: '#FFB84D', corps2: '#F0982F', ventre: '#FFF3D2', contour: '#502E10', joue: '#FF9BB0', douille: '#D97714' },
  { id: 'menthe', espece: 'stego', nom: 'MENTHE', sous: 'Stégosaure turquoise pastel. Fraîche même au milieu de l\'Égypte.',
    corps: '#7EE8C7', corps2: '#50CBA6', ventre: '#EAFFF6', contour: '#144A38', joue: '#FFA9C4', douille: '#33A588' },
  { id: 'nougat', espece: 'anky', nom: 'NOUGAT', sous: 'Ankylosaure violet bonbon. Mystérieux, et muni d\'une queue-masse.',
    corps: '#C89BFF', corps2: '#A87CE8', ventre: '#F3EAFF', contour: '#3A2558', joue: '#FFA9C4', douille: '#9468D6' },
];
/* espece d'une peau (défaut : trex — compatible ancienne sauvegarde) */
function especeDe(peau) {
  return (peau && peau.espece) || 'trex';
}
/* peau choisie par la joueuse (REX par défaut) */
function peauDino() {
  const i = U.clamp(((Save.data && Save.data.dino) | 0), 0, DINO_SKINS.length - 1);
  return DINO_SKINS[i];
}

/* ---------- v1.13 : ESPÈCES — silhouettes par type de dino ----------
   Chaque espèce change la SILHOUETTE (pas la boîte de collision : purement
   cosmétique) : tête et ornements dédiés, crête dorsale, bout de queue,
   ailes propres au ptérodactyle. Utilisé par Char.draw (profil) et
   Char.drawDos (vue arrière, mode 3D). os = couleur d'os/voûte claire. */
const EspeceArt = {
  /* ornements DERRIÈRE le crâne — dessinés AVANT la tête (collerette du
     tricératops, liseré visible autour du crâne) */
  teteDerriere(ctx, s, P, w, hy) {
    const noir = P.contour;
    if (especeDe(P) !== 'tricera') return;
    const R = 54 * s;
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.52 + i * 0.096);        /* couronne complète derrière */
      Art.circ(ctx, 30 * s + Math.cos(a) * R * .95, hy + Math.sin(a) * R * .95, 10 * s, P.corps2, noir, w * .8);
    }
    /* liseré clair de la collerette : elle se lit d'un coup d'œil */
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.52 + i * 0.096);
      Art.circ(ctx, 30 * s + Math.cos(a) * R * 1.16, hy + Math.sin(a) * R * 1.16, 5 * s, P.douille, noir, w * .5);
    }
    Art.circ(ctx, 30 * s - 48 * s, hy, 6.5 * s, P.douille, noir, w * .6);
  },

  /* tête + ornements — ctx déjà translaté à (30 s, hy) : centre du crâne */
  tete(ctx, s, P, w, hy, o) {
    const noir = P.contour, os = P.ventre;
    const esp = especeDe(P);
    if (esp === 'tricera') {
      /* TROIS CORNES LONGUES en os clair — la signature tricératops */
      for (const [cx2, cy2, L, rot] of [[16, -32, 36, -0.5], [50, -28, 32, 0.4], [60, 16, 18, 0.55]]) {
        ctx.save();
        ctx.translate(30 * s + cx2 * s, hy + cy2 * s);
        ctx.rotate(rot);
        Art.ell(ctx, 0, -L * s * .5, 6 * s, L * s * .55, os, noir, w * .9);
        Art.circ(ctx, 0, -L * s * .98, 2.6 * s, '#FFFFFF', null);   /* pointe éclairée */
        ctx.restore();
      }
    } else if (esp === 'ptero') {
      /* CRÊTE recourbée vers l'arrière + BEC fin et pointu */
      ctx.save();
      ctx.translate(30 * s, hy - 30 * s);
      ctx.rotate(-0.42);
      Art.ell(ctx, -26 * s, 0, 27 * s, 10 * s, P.corps2, noir, w * .9);
      Art.ell(ctx, -46 * s, -3 * s, 10 * s, 6 * s, P.douille, noir, w * .7);
      ctx.restore();
      Art.poly(ctx, [
        [76 * s, hy + 12 * s], [98 * s, hy + 22 * s], [76 * s, hy + 30 * s]
      ], P.corps2, noir, w * .8);        /* pointe du bec */
    } else if (esp === 'raptor') {
      /* HOUPPETTE de plumes nette + rayure de joue — signature raptor */
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate((2 + i * 10) * s, hy - 36 * s);
        ctx.rotate(-0.62 + i * 0.34);
        Art.ell(ctx, 0, -9 * s, 4.6 * s, 13 * s, P.douille, noir, w * .7);
        ctx.restore();
      }
      Art.line(ctx, 38 * s, hy + 4 * s, 64 * s, hy + 18 * s, P.douille, 3.6 * s);
    } else if (esp === 'anky') {
      /* sourcils cuirassés : deux bosses au-dessus de l'œil */
      Art.circ(ctx, 44 * s, hy - 26 * s, 8 * s, P.corps2, noir, w * .7);
      Art.circ(ctx, 26 * s, hy - 30 * s, 6.5 * s, P.corps2, noir, w * .7);
    } else if (esp === 'stego') {
      /* petite plaque d'épaule juste derrière la tête */
      Art.tri(ctx, -12 * s, hy - 26 * s, 16 * s, 13 * s, P.douille, noir, w * .7);
    }
    /* trex : rien à ajouter — le museau et l'épi classiques suffisent */
  },

  /* crête dorsale — le long du dos (épi classique remplacé par l'ornement
     d'espèce) ; appelé AVEC le clip du corps déjà actif */
  dos(ctx, s, P, w) {
    const noir = P.contour;
    const esp = especeDe(P);
    if (esp === 'stego') {
      /* PLAQUES ARRONDIES (les vraies, façon pennsylvanie) */
      for (let i = 0; i < 4; i++) {
        const ex = -30 + i * 16, ey = -96 + i * 1;
        const h2 = (i === 1 || i === 2) ? 26 : 15;
        ctx.save();
        ctx.translate(ex * s, ey * s);
        Art.ell(ctx, 0, -h2 * s * .5, 10 * s, h2 * s * .55, P.douille, noir, w * .9);
        ctx.restore();
      }
    } else if (esp === 'anky') {
      /* BOSSES CUIRASSÉES : deux rangées discrètes */
      for (let i = 0; i < 4; i++) for (const dy of [0, 8]) {
        Art.circ(ctx, (-30 + i * 16) * s, (-97 + dy) * s, 4.4 * s, i % 2 ? P.corps2 : P.douille, noir, w * .5);
      }
    } else if (esp === 'raptor') {
      /* ÉPI DE PLUMES fin, pointé vers l'arrière */
      for (let i = 0; i < 4; i++) {
        const ex = -30 + i * 16, ey = -97 + i * 2;
        Art.tri(ctx, ex * s, ey * s, 15 * s, 11 * s, P.douille, noir, w * .6);
      }
    } else if (esp === 'ptero') {
      /* NERVURES : le ptérodactyle n'a pas d'épi — une fine crête */
      for (let i = 0; i < 3; i++) {
        Art.tri(ctx, (-24 + i * 17) * s, (-98 + i * 2) * s, 10 * s, 7 * s, P.corps2, noir, w * .5);
      }
    } else if (esp === 'tricera') {
      /* le tricératops porte TOUT sur la tête : dos bien net */
    } else {
      /* trex (et inconnu) : l'épi classique */
      for (let i = 0; i < 4; i++) {
        const ex = -30 + i * 16, ey = -98 + i * 2;
        Art.tri(ctx, ex * s, ey * s, 16 * s, 14 * s, P.douille, noir, w * .8);
      }
    }
  },

  /* crête dorsale VUE DE DOS (mode 3D) — dans l'axe de la colonne */
  creteDos(ctx, s, P, w) {
    const noir = P.contour;
    const esp = especeDe(P);
    if (esp === 'stego') {
      for (let i = 0; i < 5; i++) {
        const yy = -58 * s + i * 9 * s;
        const h2 = (i === 1 || i === 2 ? 20 : 13) * s;
        Art.ell(ctx, 0, yy - h2 * .5, 8 * s, h2 * .55, P.douille, noir, w * .8);
      }
    } else if (esp === 'anky') {
      for (let i = 0; i < 5; i++) for (const cote of [-1, 1])
        Art.circ(ctx, cote * (6 + (i % 2) * 5) * s, (-58 + i * 9) * s, 4.2 * s, i % 2 ? P.corps2 : P.douille, noir, w * .5);
    } else if (esp === 'raptor') {
      for (let i = 0; i < 5; i++) {
        const yy = -58 * s + i * 9 * s;
        Art.tri(ctx, 0, yy, 12 * s, 10 * s, P.douille, noir, w * .6);
      }
    } else if (esp === 'ptero' || esp === 'tricera') {
      /* rien dans l'axe : les ailes ou la collerette racontent tout */
    } else {
      for (let i = 0; i < 5; i++) {
        const yy = -58 * s + i * 9 * s;
        const tail = (9 - i * 1.1) * s;
        Art.tri(ctx, 0, yy, tail * 2, tail * 1.7, P.douille, noir, w * .8);
      }
    }
  },

  /* ornements DERRIÈRE la tête VUE DE DOS — avant l'occiput (collerette) */
  dosTeteDerriere(ctx, s, P, w, hy) {
    if (especeDe(P) !== 'tricera') return;
    const noir = P.contour, R = 46 * s;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      Art.circ(ctx, Math.cos(a) * R, hy + Math.sin(a) * R, 9 * s, P.corps2, noir, w * .7);
    }
  },

  /* ornements SUR la tête VUE DE DOS — après l'occiput */
  dosTete(ctx, s, P, w, hy) {
    const noir = P.contour, os = P.ventre;
    const esp = especeDe(P);
    if (esp === 'ptero') {
      /* la crête dépasse franchement du haut de la tête, vue de dos */
      Art.poly(ctx, [[-7 * s, hy - 30 * s], [7 * s, hy - 30 * s], [-16 * s, hy - 58 * s]],
        P.corps2, noir, w * .8);
    } else if (esp === 'anky') {
      Art.circ(ctx, -12 * s, hy - 22 * s, 7 * s, P.corps2, noir, w * .6);
      Art.circ(ctx, 12 * s, hy - 22 * s, 7 * s, P.corps2, noir, w * .6);
    } else if (esp === 'raptor') {
      for (const cx of [-10, 0, 10])
        Art.ell(ctx, cx * s, hy - 34 * s, 3.6 * s, 9 * s, P.douille, noir, w * .5);
    } else if (esp === 'stego') {
      Art.tri(ctx, 0, hy - 32 * s, 13 * s, 10 * s, P.douille, noir, w * .6);
    }
  },

  /* bout de queue VU DE DOS — dans le repère queue (pointe vers le bas) */
  dosQueue(ctx, s, P, w) {
    const noir = P.contour, os = P.ventre;
    const esp = especeDe(P);
    if (esp === 'anky') {
      Art.circ(ctx, 0, 30 * s, 11 * s, P.corps2, noir, w);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        Art.circ(ctx, Math.cos(a) * 11 * s, (30 + Math.sin(a) * 11) * s, 2.8 * s, os, noir, w * .5);
      }
    } else if (esp === 'stego') {
      for (const rot of [2.25, 2.75, 3.4, 3.95]) {
        ctx.save();
        ctx.translate(0, 22 * s);
        ctx.rotate(rot);
        Art.tri(ctx, 0, 0, 6.5 * s, 17 * s, os, noir, w * .7);
        ctx.restore();
      }
    }
  },

  /* bout de queue — appelé dans le repère de la queue (pivot racine) */
  boutQueue(ctx, s, P, w) {
    const noir = P.contour, os = P.ventre;
    const esp = especeDe(P);
    if (esp === 'stego') {
      /* THAGOMIZER : quatre pointes d'os au bout */
      for (const rot of [-0.7, -0.25, 0.25, 0.7]) {
        ctx.save();
        ctx.translate(-44 * s, 8 * s);
        ctx.rotate(rot);
        Art.tri(ctx, 0, 0, 8 * s, 20 * s, os, noir, w * .7);
        ctx.restore();
      }
    } else if (esp === 'anky') {
      /* MASSE D'ARME : la grosse boule osseuse */
      Art.circ(ctx, -46 * s, 8 * s, 13 * s, P.corps2, noir, w);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        Art.circ(ctx, (-46 + Math.cos(a) * 13) * s, (8 + Math.sin(a) * 13) * s, 3.2 * s, os, noir, w * .5);
      }
    } else if (esp === 'raptor') {
      /* houppette de plumes au bout */
      for (const rot of [-0.5, 0, 0.5]) {
        ctx.save();
        ctx.translate(-44 * s, 8 * s);
        ctx.rotate(rot);
        Art.ell(ctx, -4 * s, -6 * s, 3.6 * s, 9 * s, P.douille, noir, w * .5);
        ctx.restore();
      }
    } else if (esp === 'ptero') {
      /* petit gouvernail membrane en fer de flèche */
      Art.poly(ctx, [[-38 * s, 8 * s], [-52 * s, -2 * s], [-50 * s, 10 * s], [-52 * s, 20 * s]],
        P.corps2, noir, w * .6);
    } else if (esp === 'tricera') {
      /* queue épaisse et courte, bout arrondi */
      Art.ell(ctx, -38 * s, 8 * s, 12 * s, 9 * s, P.corps, noir, w);
    }
  },
};

/* ---------- Personnage ---------- */
const Char = {
  /* ctx déjà translaté aux pieds du dino ; s = échelle ; o = état */
  draw(ctx, s, o) {
    o = o || {};
    const t = o.t || 0;
    const licorne = o.forme === 'licorne';
    const P = o.skin || (licorne ? PAL_LICORNE : peauDino());
    const noir = P.contour;
    const w = 2.6 * s; // épaisseur des contours

    ctx.save();
    // écrasement / étirement
    const sq = o.squash || 0;
    ctx.scale(1 + sq, 1 - sq);
    if (o.incline) ctx.rotate(o.incline);
    if (o.mort) ctx.rotate(-0.22);

    // ---------- ailes (derrière) ----------
    /* v1.13 : le ptérodactyle porte SES ailes en permanence (membrane à sa
       couleur) et les bat vite en l'air ; les ailes de Pégasaure restent
       blanches pour les autres espèces */
    const pteroPerso = !licorne && especeDe(P) === 'ptero';
    if (o.ailes || licorne || pteroPerso) {
      const bat = o.battement || 0;
      const amp = pteroPerso ? 0.85 : 0.5;
      const open = o.auSol ? 0.22 + Math.sin(t * 6) * 0.08
        : 0.5 + Math.sin((pteroPerso ? t * 11 : bat * 8)) * amp;
      for (const cote of [-1, 1]) {
        ctx.save();
        ctx.translate(-14 * s, -80 * s);
        ctx.scale(cote, 1);
        ctx.rotate(open * (o.monter ? -0.5 : 0.35));
        const wc = licorne ? '#FFFFFF' : (pteroPerso ? hmix(P.corps, '#FFFFFF', .32) : '#F4EFFF');
        const wr = licorne ? '#F2C7E8' : (pteroPerso ? P.corps2 : '#C9B6E8');
        const Lk = pteroPerso ? 1.12 : 1;
        for (let i = 0; i < 4; i++) {
          const L = (64 - i * 10) * s * Lk, H = (16 - i * 2.5) * s;
          Art.ell(ctx, -L / 2, (i - 1.5) * 9 * s, L / 2, H, i === 0 ? wr : wc, noir, w * .9);
        }
        ctx.restore();
      }
    }

    // ---------- queue ----------
    ctx.save();
    ctx.translate(-30 * s, -58 * s);
    ctx.rotate(o.auSol ? Math.sin(t * 7) * 0.07 - 0.18 : -0.42 + Math.sin(t * 9) * 0.05);
    Art.ell(ctx, -22 * s, 6 * s, 24 * s, 12 * s, P.corps2, noir, w);
    if (licorne) { // bout de queue arc-en-ciel
      const cols = PAL_LICORNE.criniere;
      for (let i = 0; i < 5; i++)
        Art.circ(ctx, -40 * s, 6 * s, 7 * s - i * s, cols[i], null);
      Art.circ(ctx, -40 * s, 6 * s, 7 * s, null, noir, w * .8);
    } else if (!licorne && especeDe(P) !== 'trex') {
      EspeceArt.boutQueue(ctx, s, P, w);          /* v1.13 : bout d'espèce */
    } else {
      Art.ell(ctx, -42 * s, 8 * s, 8 * s, 7 * s, P.corps, noir, w);
    }
    ctx.restore();

    // ---------- jambes ----------
    const ph = o.phase || 0;
    const jambe = (hx, est) => {
      ctx.save();
      ctx.translate(hx * s, -42 * s);
      let ang = 0, lev = 0;
      if (!o.auSol) { ang = est ? 0.35 : -0.3; }
      else { ang = Math.sin(ph + (est ? 0 : Math.PI)) * 0.62; lev = Math.max(0, -Math.cos(ph + (est ? 0 : Math.PI))) * 10 * s; }
      ctx.rotate(ang);
      Art.rr(ctx, -9 * s, 0, 18 * s, 44 * s - lev, 9 * s, P.corps, noir, w);
      Art.rr(ctx, -9 * s, 30 * s - lev, 30 * s, 14 * s, 6 * s, P.corps, noir, w); // pied
      ctx.restore();
    };
    jambe(-6, false);

    // ---------- corps ----------
    Art.ell(ctx, -4 * s, -62 * s, 44 * s, 40 * s, P.corps, noir, w);
    Art.ell(ctx, 2 * s, -50 * s, 27 * s, 27 * s, P.ventre, null); // ventre
    if (licorne) { Art.ell(ctx, 2 * s, -50 * s, 12 * s, 10 * s, '#FFC1DA', null); }
    /* v1.4 — RÉALISME / PHOTO : écailles peintes sur le dos (clip corps) */
    if (o.style === 2 || o.style === 3) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(-4 * s, -62 * s, 43 * s, 39 * s, 0, 0, 7); ctx.clip();
      ctx.globalAlpha = o.style === 3 ? .4 : .3;
      ctx.strokeStyle = P.corps2; ctx.lineWidth = 2.1 * s; ctx.lineCap = 'round';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const ax = -34 * s + c * 14 * s + (r % 2) * 7 * s;
        const ay = -86 * s + r * 11 * s;
        ctx.beginPath(); ctx.arc(ax, ay, 5.4 * s, .12 * Math.PI, .88 * Math.PI); ctx.stroke();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }

    // ---------- crête dorsale (v1.13 : par espèce) ----------
    if (!licorne) EspeceArt.dos(ctx, s, P, w);
    if (o.cornes) { // cornes de dragon
      for (const cx of [18, 40]) {
        ctx.save();
        ctx.translate(cx * s, -110 * s);
        ctx.rotate(cx < 30 ? -0.35 : 0.3);
        Art.ell(ctx, 0, -12 * s, 7 * s, 16 * s, '#E0485E', noir, w);
        Art.tri(ctx, 0, -26 * s, 10 * s, 12 * s, '#FFC93C', null);
        ctx.restore();
      }
    }

    // ---------- tête ----------
    const hy = -92 * s;
    /* v1.4 DESSIN D'ENFANT : grosse tête de chibi (proportions de gamin) */
    if (o.style === 4) { ctx.save(); ctx.translate(30 * s, 0); ctx.scale(1.22, 1.22); ctx.translate(-30 * s, 0); }
    /* v1.13 : le stégosaure a une petite tête (la sagesse est modeste) */
    const petiteTete = !licorne && especeDe(P) === 'stego';
    if (petiteTete) { ctx.save(); ctx.translate(30 * s, hy); ctx.scale(.82, .82); ctx.translate(-30 * s, -hy); }
    /* v1.13 : ornements DERRIÈRE la tête (collerette du tricératops) */
    if (!licorne) EspeceArt.teteDerriere(ctx, s, P, w, hy);
    /* v1.11 CODE DÉCO — GROSSE TÊTE (mot « GRRR ») : le crâne gonfle d'un
       facteur 1,5 autour de son centre (l'œil suit, le museau déborde) */
    if (o.tete) { ctx.save(); ctx.translate(30 * s, hy); ctx.scale(1.5, 1.5); ctx.translate(-30 * s, -hy); }
    Art.circ(ctx, 30 * s, hy, 36 * s, P.corps, noir, w);
    Art.rr(ctx, 48 * s, hy + 12 * s, 34 * s, 24 * s, 11 * s, P.corps, noir, w); // museau
    // bouche
    if (o.bouche || o.mort) {
      Art.circ(ctx, 70 * s, hy + 26 * s, 7 * s, P.contour, null);
    }
    if (o.feu) { // lueur de feu
      Art.glow(ctx, 74 * s, hy + 24 * s, 20 * s, '#FF8A2A', .55);
    }
    if (licorne) { // corne dorée
      ctx.save();
      ctx.translate(38 * s, hy - 32 * s); ctx.rotate(0.12);
      Art.tri(ctx, 0, 0, 14 * s, 30 * s, '#FFD23F', P.contour, w);
      Art.line(ctx, -4 * s, -8 * s, 5 * s, -12 * s, U.hexA('#FFFFFF', .8), 2 * s);
      ctx.restore();
      // crinière arc-en-ciel
      const cols = PAL_LICORNE.craniere || PAL_LICORNE.criniere;
      for (let i = 0; i < 5; i++) {
        Art.ell(ctx, (10 - i * 9) * s, (hy - 30 + i * 7) * s, 9 * s, 13 * s, cols[i], null);
        Art.ell(ctx, (10 - i * 9) * s, (hy - 30 + i * 7) * s, 9 * s, 13 * s, null, P.contour, w * .7);
      }
    }
    // œil
    const ex = 38 * s, ey = hy - 4 * s;
    if (o.mort) Art.eyeX(ctx, ex, ey, 8 * s, noir);
    else if (licorne) {
      Art.eye(ctx, ex, ey, 9 * s, { vx: .2, r: 9 * s });
      Art.line(ctx, ex - 10 * s, ey - 10 * s, ex - 2 * s, ey - 12 * s, P.contour, 2 * s); // cil
      Art.line(ctx, ex - 11 * s, ey - 5 * s, ex - 3 * s, ey - 9 * s, P.contour, 2 * s);
    } else {
      const cligne = (t % 3.7) < 0.12;
      Art.eye(ctx, ex, ey, 9 * s, { vx: .3, blinde: cligne, r: 9 * s });
    }
    // joue
    Art.circ(ctx, 26 * s, hy + 14 * s, 6 * s, U.hexA(P.joue, .55), null);
    if (!licorne) Art.circ(ctx, -14 * s, -60 * s, 7 * s, U.hexA(P.joue, .4), null);
    /* v1.13 : ornements SUR la tête (cornes, crête, bec, plumes) */
    if (!licorne) EspeceArt.tete(ctx, s, P, w, hy, o);
    /* v1.11 CODE DÉCO — LUNETTES DE SOLEIL (mot « SPHINX ») : posées sur
       l'œil, branchées derrière la tête, reflet de star */
    if (o.lunettes) {
      Art.rr(ctx, ex - 13 * s, ey - 9 * s, 28 * s, 15 * s, 5 * s, '#241D33', null);
      Art.rr(ctx, ex + 13 * s, ey - 8 * s, 20 * s, 13 * s, 5 * s, '#241D33', null);
      Art.line(ctx, ex - 12 * s, ey - 6 * s, ex - 27 * s, ey - 11 * s, '#241D33', 2.6 * s);
      Art.line(ctx, ex - 6 * s, ey - 2 * s, ex + 2 * s, ey - 6 * s, 'rgba(255,255,255,0.55)', 2.2 * s);
      Art.line(ctx, ex + 14 * s, ey - 2 * s, ex + 20 * s, ey - 5 * s, 'rgba(255,255,255,0.55)', 2.2 * s);
    }
    /* v1.11 CODE DÉCO — CHAPEREAU MELON (mot « CHAT ») : posé entre les
       épis, ruban rouge, jamais coiffé plus dignement.
       v1.15.1 (retour client) : DANS le bloc grosse tête — coiffé APRÈS
       le restore, le melon restait petit sur le crâne gonflé (incohérence
       signalée) ; il suit désormais le même scale 1,5, posé sur la tête
       agrandie (et 1,15 de plus : un melon se doit d'être un peu trop
       juste pour une tête pareille). */
    if (o.chapeau) {
      const cy = hy - 32 * s;
      const kb = o.tete ? 1.15 : 1;
      ctx.save();
      ctx.translate(28 * s, cy);
      ctx.scale(kb, kb);
      ctx.translate(-28 * s, -cy);
      Art.ell(ctx, 28 * s, cy + 7 * s, 44 * s, 10 * s, '#2A2438', P.contour, w * .9);
      ctx.beginPath(); ctx.arc(28 * s, cy + 8 * s, 19 * s, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#2A2438'; ctx.fill();
      ctx.strokeStyle = P.contour; ctx.lineWidth = w * .9; ctx.stroke();
      Art.rr(ctx, 28 * s - 19 * s, cy + 1 * s, 38 * s, 6 * s, 2 * s, '#B85A20', null);
      ctx.restore();
    }
    if (o.tete) ctx.restore();   /* fin grosse tête (v1.11) */
    if (petiteTete) ctx.restore();   /* fin petite tête stégosaure (v1.13) */
    if (o.style === 4) ctx.restore();   /* fin tête chibi */

    // petit bras
    ctx.save();
    ctx.translate(10 * s, -66 * s);
    ctx.rotate(o.auSol ? Math.sin(ph * 2) * .18 - .2 : -0.7);
    Art.rr(ctx, 0, -4 * s, 22 * s, 10 * s, 5 * s, P.corps2, noir, w * .9);
    ctx.restore();

    jambe(16, true);
    ctx.restore();
  },

  /* v1.5.2 — vue DE DOS du dino (mode 3D, 3e personne) : la caméra est
     DERRIÈRE le coureur, on voit son dos — tête à l'arrière, crête d'épis
     dans l'axe (colonne vertébrale), queue qui pend vers la caméra entre
     les deux pattes, ventre invisible. Même gabarit que draw() : pieds à
     l'origine, hauteur ~110 s, mêmes options (style, peau, pouvoirs). */
  drawDos(ctx, s, o) {
    o = o || {};
    const t = o.t || 0;
    const licorne = o.forme === 'licorne';
    const P = o.skin || (licorne ? PAL_LICORNE : peauDino());
    const noir = P.contour;
    const w = 2.6 * s;

    ctx.save();
    const sq = o.squash || 0;
    ctx.scale(1 + sq, 1 - sq);
    if (o.incline) ctx.rotate(o.incline);
    if (o.mort) ctx.rotate(-0.22);

    // ---------- ailes (de part et d'autre du dos) ----------
    /* v1.13 : ailes du ptérodactyle visibles de dos, en permanence */
    const pteroPerso = !licorne && especeDe(P) === 'ptero';
    if (o.ailes || licorne || pteroPerso) {
      const bat = o.battement || 0;
      const amp = pteroPerso ? 0.85 : 0.5;
      const open = o.auSol ? 0.22 + Math.sin(t * 6) * 0.08
        : 0.5 + Math.sin((pteroPerso ? t * 11 : bat * 8)) * amp;
      for (const cote of [-1, 1]) {
        ctx.save();
        ctx.translate(cote * 20 * s, -80 * s);
        ctx.scale(cote, 1);
        ctx.rotate(open * (o.monter ? -0.5 : 0.35));
        const wc = licorne ? '#FFFFFF' : (pteroPerso ? hmix(P.corps, '#FFFFFF', .32) : '#F4EFFF');
        const wr = licorne ? '#F2C7E8' : (pteroPerso ? P.corps2 : '#C9B6E8');
        const Lk = pteroPerso ? 1.12 : 1;
        for (let i = 0; i < 4; i++) {
          const L = (64 - i * 10) * s * Lk, H = (16 - i * 2.5) * s;
          Art.ell(ctx, -L / 2, (i - 1.5) * 9 * s, L / 2, H, i === 0 ? wr : wc, noir, w * .9);
        }
        ctx.restore();
      }
    }

    // ---------- pattes (gauche et droite, course alternée) ----------
    const ph = o.phase || 0;
    const patte = (cote) => {
      ctx.save();
      ctx.translate(cote * 17 * s, -42 * s);
      let ang = 0, lev = 0;
      if (!o.auSol) { ang = cote * (o.monter ? -0.3 : 0.38); }
      else {
        ang = Math.sin(ph + (cote > 0 ? 0 : Math.PI)) * 0.5 * (cote > 0 ? 1 : -1) * 0.9;
        lev = Math.max(0, -Math.cos(ph + (cote > 0 ? 0 : Math.PI))) * 10 * s;
      }
      ctx.rotate(ang);
      Art.rr(ctx, -9 * s, 0, 18 * s, 44 * s - lev, 9 * s, P.corps, noir, w);
      Art.rr(ctx, -15 * s, 30 * s - lev, 30 * s, 14 * s, 6 * s, P.corps, noir, w); // pied (vu de dos)
      ctx.restore();
    };
    patte(-1);
    patte(1);

    // ---------- corps : LE DOS (ventre invisible de dos) ----------
    Art.ell(ctx, 0, -64 * s, 37 * s, 42 * s, P.corps, noir, w);
    /* flanc plus foncé = volume arrière */
    Art.ell(ctx, 0, -50 * s, 30 * s, 22 * s, P.corps2, null);
    /* v1.4 RÉALISME / PHOTO : écailles sur TOUT le dos (visible de face) */
    if (o.style === 2 || o.style === 3) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, -64 * s, 36 * s, 41 * s, 0, 0, 7); ctx.clip();
      ctx.globalAlpha = o.style === 3 ? .4 : .3;
      ctx.strokeStyle = P.corps2; ctx.lineWidth = 2.1 * s; ctx.lineCap = 'round';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const ax = -28 * s + c * 17 * s + (r % 2) * 8 * s;
        const ay = -92 * s + r * 12 * s;
        ctx.beginPath(); ctx.arc(ax, ay, 5.4 * s, .12 * Math.PI, .88 * Math.PI); ctx.stroke();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }

    // ---------- petits bras de part et d'autre ----------
    for (const cote of [-1, 1]) {
      ctx.save();
      ctx.translate(cote * 34 * s, -68 * s);
      ctx.rotate(cote * (o.auSol ? Math.sin(ph * 2) * .18 - .2 : -0.7));
      Art.rr(ctx, 0, -5 * s, 18 * s, 10 * s, 5 * s, P.corps2, noir, w * .9);
      ctx.restore();
    }

    // ---------- tête vue de l'arrière ----------
    const hy = -94 * s;
    if (o.style === 4) { ctx.save(); ctx.translate(0, hy); ctx.scale(1.22, 1.22); ctx.translate(0, -hy); }
    /* v1.15.1 (retour client, recensement codes déco) : GROSSE TÊTE vue
       de dos — le crâne gonfle autour de son centre comme en profil
       (draw), sinon le code GRRR était sans effet en course 3D. Le
       chapeau suit à l'intérieur du bloc (cf. draw). */
    if (o.tete) { ctx.save(); ctx.translate(0, hy); ctx.scale(1.5, 1.5); ctx.translate(0, -hy); }
    /* occiput (arrière du crâne), museau invisible mais déborde un peu en haut */
    if (!licorne) EspeceArt.dosTeteDerriere(ctx, s, P, w, hy);   /* v1.13 : collerette */
    Art.circ(ctx, 0, hy, 34 * s, P.corps, noir, w);
    Art.rr(ctx, -14 * s, hy - 30 * s, 28 * s, 14 * s, 7 * s, P.corps2, noir, w * .8); // bourrelet du museau qui dépasse en haut
    if (!licorne) EspeceArt.dosTete(ctx, s, P, w, hy);           /* v1.13 : crête / bosses */
    if (licorne) {
      /* corne dorée vue de derrière : pointe quasi vers nous → courte, plantée sur l'occiput */
      Art.tri(ctx, 0, hy - 34 * s, 12 * s, 18 * s, '#FFD23F', P.contour, w * .8);
      /* crinière arc-en-ciel qui retombe de chaque côté de la tête */
      const cols = PAL_LICORNE.criniere;
      for (let i = 0; i < 5; i++) {
        for (const cote of [-1, 1]) {
          Art.ell(ctx, cote * (26 + i * 3) * s, hy + (4 + i * 9) * s, 7 * s, 12 * s, cols[i], null);
        }
      }
    }
    if (o.cornes) { // cornes de dragon visibles de dos, des deux côtés
      for (const cote of [-1, 1]) {
        ctx.save();
        ctx.translate(cote * 20 * s, hy - 14 * s);
        ctx.rotate(cote * 0.3);
        Art.ell(ctx, 0, -12 * s, 7 * s, 16 * s, '#E0485E', noir, w);
        Art.tri(ctx, 0, -26 * s, 10 * s, 12 * s, '#FFC93C', null);
        ctx.restore();
      }
    }
    if (o.feu) { // halo de feu autour de la tête
      Art.glow(ctx, 0, hy, 46 * s, '#FF8A2A', .5);
    }
    /* cornes/oreilles discrètes de profil → de dos : deux petites oreilles */
    if (!licorne) {
      for (const cote of [-1, 1]) Art.ell(ctx, cote * 26 * s, hy - 18 * s, 7 * s, 9 * s, P.corps2, noir, w * .8);
    }
    /* v1.11 CODE DÉCO — CHAPEREAU MELON, vu de dos : la coupe franche
       coiffe l'occiput (les codes déco suivent même en course 3D) ;
       v1.15.1 : DANS le bloc grosse tête (scale 1,5 × 1,15 — cf. draw),
       sinon il restait petit sur le crâne gonflé */
    if (o.chapeau) {
      const kb = o.tete ? 1.15 : 1;
      ctx.save();
      ctx.translate(0, hy - 30 * s);
      ctx.scale(kb, kb);
      ctx.translate(0, -(hy - 30 * s));
      Art.ell(ctx, 0, hy - 30 * s, 34 * s, 8 * s, '#2A2438', P.contour, w * .8);
      ctx.beginPath(); ctx.arc(0, hy - 31 * s, 15 * s, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#2A2438'; ctx.fill();
      ctx.strokeStyle = P.contour; ctx.lineWidth = w * .8; ctx.stroke();
      Art.rr(ctx, -15 * s, hy - 33 * s, 30 * s, 5 * s, 2 * s, '#B85A20', null);
      ctx.restore();
    }
    if (o.tete) ctx.restore();   /* v1.15.1 : fin grosse tête vue de dos */
    if (o.style === 4) ctx.restore();

    // ---------- crête dorsale dans l'axe (v1.13 : par espèce) ----------
    if (!licorne) EspeceArt.creteDos(ctx, s, P, w);

    // ---------- queue vers la caméra (dessinée en dernier = la plus proche) ----------
    ctx.save();
    ctx.translate(0, -30 * s);
    ctx.rotate(Math.sin(t * 7) * 0.1);
    Art.ell(ctx, 0, 4 * s, 12 * s, 16 * s, P.corps2, noir, w);  // racine large
    Art.ell(ctx, 0, 18 * s, 6.5 * s, 11 * s, P.corps, noir, w); // pointe entre les pattes
    if (!licorne) EspeceArt.dosQueue(ctx, s, P, w);   /* v1.13 : masse / pointes */
    if (licorne) { // bout arc-en-ciel
      const cols = PAL_LICORNE.criniere;
      for (let i = 0; i < 5; i++)
        Art.circ(ctx, 0, (24 + i * 4) * s, (6 - i * 0.8) * s, cols[i], null);
    }
    ctx.restore();

    ctx.restore();
  },
};

/* ---------- Items bonus ---------- */
const ITEMS = {
  piece: { nom: 'Pièce', couleur: '#FFC93C' },
  ailes: { nom: 'Ailes de Pégasaure', couleur: '#7EE0FF', duree: 8 },
  feu: { nom: 'Souffle de Pyro-Rex', couleur: '#FF7A3D', duree: 8 },
  cornes: { nom: 'Cornes de Dracosaure', couleur: '#FF5E7E', duree: 8 },
  licorne: { nom: 'Licorne Étoilée', couleur: '#C89BFF', duree: 10 },
  sablier: { nom: 'Chrono-Sieste', couleur: '#6FDCFF', duree: 6 },
  /* v1.9 — DÉLIRE GRAPHIQUE : la palette ramassée change le style graphique
     (bonus instantané, pas de durée : le monde est repeint à la volée) */
  palette: { nom: 'Palette Magique', couleur: '#FF7AD9' },
};

const ItemsArt = {
  rayon: 30,
  /* v1.15.5 (retour client : « les bonus ont une texture "mur de pierre",
     je voudrais plutôt quelque chose qui fasse plus lumineux ou "pouvoir
     magique" ») : la BULLE reçoit la nouvelle matière MAGIE (étoiles à 4
     branches, fond clair — lumineuse après multiply), et chaque ICÔNE sa
     matière propre (pièce→or, ailes→plume, sablier→verre, palette→bois,
     les POUVOIRS feu/cornes/licorne→magie/cristal) — plus de repli
     « pierre » générique sur les bonus. Annotations actives en PHOTO
     ANIMÉ seul (MAT.shape ignore la matière hors st 5). */
  bulle(ctx, k, s, t) {
    const it = ITEMS[k];
    const R = 34 * s;
    const bob = Math.sin(t * 3 + (k.charCodeAt(0) % 5)) * 5 * s;
    ctx.save(); ctx.translate(0, bob);
    Art.glow(ctx, 0, 0, R * 2.1, it.couleur, .30 + Math.sin(t * 5) * .08);
    Art.matiere('magie');
    Art.circ(ctx, 0, 0, R, '#FFFFFF', it.couleur, 3.4 * s);
    Art.matiere(null);
    this.icone(ctx, k, s, t);
    ctx.restore();
  },
  icone(ctx, k, s, t) {
    const c = ITEMS[k].couleur;
    switch (k) {
      case 'piece': {
        Art.matiere('or');          /* v1.15.5 : pièce en OR martelé */
        Art.circ(ctx, 0, 0, 20 * s, '#FFD84D', '#B8860B', 3 * s);
        Art.star(ctx, 0, 0, 11 * s, t, '#FFEB99', '#B8860B', 2 * s);
        Art.matiere(null);
        break;
      }
      case 'ailes': {
        Art.matiere('plume');        /* v1.15.5 : ailes en PLUME */
        for (const cote of [-1, 1]) {
          ctx.save(); ctx.scale(cote, 1); ctx.rotate(Math.sin(t * 6) * .12 - .15);
          Art.ell(ctx, -14 * s, 0, 15 * s, 7 * s, '#EFD9FF', '#241D33', 2.5 * s);
          Art.ell(ctx, -9 * s, 7 * s, 10 * s, 5 * s, '#FFFFFF', '#241D33', 2 * s);
          ctx.restore();
        }
        Art.matiere(null);
        break;
      }
      case 'feu': {
        Art.glow(ctx, 0, 0, 26 * s, '#FF8A2A', .5);
        Art.matiere('magie');        /* v1.15.5 : pouvoir de feu MAGIQUE */
        Art.poly(ctx, [[-2, -22], [10, -6], [6, 2], [14, 6], [4, 22], [-8, 12], [-14, 4], [-10, -8]]
          .map(p => [p[0] * s, p[1] * s]), '#FF9E3D', '#D14E14', 2.6 * s);
        Art.poly(ctx, [[-2, -10], [5, 0], [1, 4], [4, 12], [-5, 6], [-7, -2]]
          .map(p => [p[0] * s, p[1] * s]), '#FFDD55', null);
        Art.matiere(null);
        break;
      }
      case 'cornes': {
        Art.matiere('magie');        /* v1.15.5 : cornes de POUVOIR */
        for (const cote of [-1, 1]) {
          ctx.save(); ctx.scale(cote, 1);
          Art.ell(ctx, 8 * s, -8 * s, 6 * s, 15 * s, '#E0485E', '#241D33', 2.4 * s);
          Art.circ(ctx, 11 * s, -21 * s, 5 * s, '#FFC93C', '#241D33', 2 * s);
          ctx.restore();
        }
        Art.matiere(null);
        break;
      }
      case 'licorne': {
        const cols = PAL_LICORNE.criniere;
        Art.matiere('cristal');      /* v1.15.5 : magie licorne en CRISTAL */
        for (let i = 0; i < 5; i++) {
          const a = t * 2 + i * Math.PI * 2 / 5;
          Art.circ(ctx, Math.cos(a) * 13 * s, Math.sin(a) * 13 * s, 5.5 * s, cols[i], null);
        }
        Art.circ(ctx, 0, 0, 9 * s, '#FFFFFF', '#4A3358', 2.4 * s);
        Art.tri(ctx, 0, -20 * s, 9 * s, 14 * s, '#FFD23F', '#4A3358', 2 * s);
        Art.star(ctx, 12 * s, -14 * s, 5 * s, t * 2, '#FFD23F', null);
        Art.matiere(null);
        break;
      }
      case 'sablier': {
        Art.matiere('verre');        /* v1.15.5 : sablier en VERRE dépoli */
        Art.rr(ctx, -14 * s, -22 * s, 28 * s, 44 * s, 8 * s, U.hexA('#BEEFFF', .9), '#241D33', 2.6 * s);
        Art.poly(ctx, [[-9 * s, -17 * s], [9 * s, -17 * s], [-9 * s, 17 * s], [9 * s, 17 * s]], U.hexA('#6FDCFF', .35), null);
        Art.tri(ctx, 0, 2 * s, 16 * s, 12 * s, '#FFD23F', '#241D33', 2 * s);
        Art.tri(ctx, 0, -4 * s, 16 * s, -12 * s, '#FFD23F', '#241D33', 2 * s);
        Art.matiere(null);
        break;
      }
      case 'palette': {
        /* v1.9 : la palette du peintre — planchette ovale + pâtées de
           couleur qui tournent + coup de pinceau : impossible à manquer */
        Art.matiere('bois');        /* v1.15.5 : planchette en BOIS */
        Art.ell(ctx, 0, 0, 22 * s, 17 * s, '#F4ECD9', '#241D33', 2.6 * s);
        Art.ell(ctx, 10 * s, 8 * s, 6 * s, 5 * s, '#241D33', null);       // trou de pouce
        Art.matiere(null);
        const cols = PAL_LICORNE.criniere;
        for (let i = 0; i < 5; i++) {
          const a = t * 1.4 + i * Math.PI * 2 / 5;
          Art.circ(ctx, Math.cos(a) * 11 * s - 4 * s, Math.sin(a) * 9 * s - 4 * s, 4 * s, cols[i], '#241D33', 1.6 * s);
        }
        /* coup de pinceau léger sous la planchette */
        ctx.save();
        ctx.rotate(-.35);
        Art.rr(ctx, -20 * s, 16 * s, 26 * s, 5 * s, 2.5 * s, cols[2], null);
        Art.rr(ctx, -14 * s, 23 * s, 18 * s, 3 * s, 1.5 * s, U.hexA(cols[4], .7), null);
        ctx.restore();
        break;
      }
    }
  },
};

/* ---------- Logo ---------- */
const Logo = {
  texte(ctx, cx, y, s, t, W) {
    let size = 120 * s;
    const str = 'DINOCHRONO';
    let tw = Art.mesure(ctx, str, size, 1, false, F_LOGO);
    if (tw > W * 0.86) size *= W * 0.86 / tw;
    tw = Art.mesure(ctx, str, size, 1, false, F_LOGO);
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.sin(t * .9) * .008);
    // ombre
    Art.txt(ctx, str, 4 * s, 7 * s, { police: F_LOGO, size, fill: U.hexA('#241D33', .35), lw: 0 });
    Art.txt(ctx, str, 0, 0, {
      police: F_LOGO, size, fill: '#FFF6E3',
      lw: size * .14, contour: '#243038', s: 1
    });
    // reflet
    ctx.save();
    ctx.beginPath(); ctx.rect(-W / 2, -size * .78, W, size * .34); ctx.clip();
    Art.txt(ctx, str, 0, 0, { police: F_LOGO, size, fill: '#FFFFFF', lw: 0, s: 1 });
    ctx.restore();
    ctx.restore();
    return size;
  },
  sousTitre(ctx, cx, y, s, t, accent) {
    const pulse = 1 + Math.sin(t * 2) * .015;
    Art.txt(ctx, T('LE PARADOXE TEMPOREL DU DINOSAURE'), cx, y, {
      police: F_UI, gras: true, size: 30 * pulse, fill: '#FFE9B8',
      lw: 8 * s, contour: '#243038', s
    });
  },
};

/* ---------- Portail de fin de niveau ---------- */
const Portail = {
  draw(ctx, x, gy, s, era, t) {
    const W = 120 * s, H = 180 * s;
    const base = gy;
    const cx = x, top = base - H;
    // marches
    Art.rr(ctx, cx - W / 2 - 14 * s, base - 10 * s, W + 28 * s, 12 * s, 6 * s, era.pal.sol2, era.pal.contour, 3 * s);
    // arche
    Art.glow(ctx, cx, base - H / 2, W * 1.5, era.pal.accent, .35);
    ctx.beginPath();
    ctx.moveTo(cx - W / 2, base);
    ctx.lineTo(cx - W / 2, top + W / 2);
    ctx.arc(cx, top + W / 2, W / 2, Math.PI, 0);
    ctx.lineTo(cx + W / 2, base);
    ctx.closePath();
    const g = ctx.createLinearGradient(cx, top, cx, base);
    g.addColorStop(0, U.hexA('#FFFFFF', .85));
    g.addColorStop(.5, U.hexA(era.pal.accent, .75));
    g.addColorStop(1, U.hexA(era.pal.accent, .55));
    /* v1.15.5 (retour client : les bonus doivent lire « pouvoir magique »)
       : en PHOTO ANIMÉ l'arche reçoit la matière MAGIE (étoiles à 4
       branches, fond clair) SOUS son dégradé translucide — le portail
       étincelle au lieu d'être un aplat. */
    if (typeof MAT !== 'undefined' && MAT.st() === 5
      && typeof Photos !== 'undefined' && Photos.ok && Photos.img.tex_magie) {
      const tm = Photos.texture(era.pal.accent, 'magie');
      if (tm) { ctx.fillStyle = ctx.createPattern(tm, 'repeat'); ctx.fill(); }
      ctx.globalAlpha = .62; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.strokeStyle = era.pal.contour || '#243038'; ctx.lineWidth = 5 * s; ctx.stroke();
    // tourbillon
    for (let i = 0; i < 7; i++) {
      const a = t * 2.2 + i * Math.PI * 2 / 7;
      const rr2 = (W / 2 - 14 * s) * (1 - (t * .5 + i / 7) % 1);
      Art.circ(ctx, cx + Math.cos(a) * rr2, base - H / 2 + Math.sin(a) * rr2 * .9, 4.5 * s, ['#FFFFFF', '#FFE14D', era.pal.accent][i % 3], null);
    }
    // étincelles
    for (let i = 0; i < 4; i++) {
      const sy = top - 8 * s + ((t * 40 + i * 45) % (H * .5));
      Art.star(ctx, cx + (i % 2 ? -W / 2 - 12 * s : W / 2 + 12 * s), sy, 5 * s, t * 3 + i, '#FFD23F', null);
    }
  },
};
