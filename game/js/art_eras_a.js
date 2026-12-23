/* DINOCHRONO — art des époques 1–5 : décors parallaxe + obstacles */
'use strict';

/* Peintres de décors : loin (silhouettes), mi (props), sol (bande de terrain) */
const PeintresEpoques = {};

/* ---------- 1. PRÉHISTOIRE ---------- */
PeintresEpoques.prehistoire = {
  loin(ctx, pal, s) {
    // collines volcaniques — v1.15.3 : texture HERBE (retour client)
    EraArt.remplir(ctx, pal.loin2, 'herbe');
    ctx.beginPath(); ctx.moveTo(0, 440 * s);
    ctx.lineTo(0, 300 * s); ctx.quadraticCurveTo(200 * s, 200 * s, 420 * s, 310 * s);
    ctx.quadraticCurveTo(600 * s, 380 * s, 800 * s, 320 * s); ctx.quadraticCurveTo(1000 * s, 240 * s, 1200 * s, 330 * s);
    ctx.quadraticCurveTo(1400 * s, 400 * s, 1600 * s, 300 * s); ctx.quadraticCurveTo(1800 * s, 210 * s, 2000 * s, 300 * s);
    ctx.quadraticCurveTo(2200 * s, 370 * s, 2400 * s, 310 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
    // volcans
    const volc = (x, echelle) => {
      EraArt.remplir(ctx, pal.loin1, 'terre');   /* v1.15.4 : basalte craquelé — la tuile terre (fissures contrastées) survit visiblement à la posterisation, là où le grain fin de pierre se lisait comme un aplat */
      ctx.beginPath(); ctx.moveTo(x - 260 * s * echelle, 440 * s);
      ctx.lineTo(x - 60 * s * echelle, 130 * s * echelle);
      ctx.quadraticCurveTo(x, 80 * s * echelle, x + 60 * s * echelle, 130 * s * echelle);
      ctx.lineTo(x + 260 * s * echelle, 440 * s); ctx.closePath(); ctx.fill();
      // cratère lave — v1.15.4 : photosphère en fusion (texture soleil,
      // teinte lave — le cratère n'est plus un aplat)
      EraArt.remplir(ctx, '#FF5A3C', 'soleil');
      ctx.beginPath(); ctx.moveTo(x - 55 * s * echelle, 122 * s * echelle);
      ctx.quadraticCurveTo(x, 96 * s * echelle, x + 55 * s * echelle, 122 * s * echelle);
      ctx.quadraticCurveTo(x, 136 * s * echelle, x - 55 * s * echelle, 122 * s * echelle); ctx.fill();
    };
    volc(420 * s, 1); volc(1450 * s, 0.72);
    // panneau anachronique lointain
    ctx.save();
    ctx.translate(2050 * s, 330 * s); ctx.scale(s, s);
    Art.rr(ctx, -40, -58, 80, 16, 3, '#C9B08A', '#4A3347', 2);
    Art.rr(ctx, -4, -44, 8, 44, 2, '#8A6A4A', '#4A3347', 2);
    Art.rr(ctx, -34, -100, 68, 46, 5, '#FFB84D', '#4A3347', 2.5);
    Art.txt(ctx, T('CHANTIER'), 0, -82, { size: 15, fill: '#4A3347', gras: true, s: 1 });
    Art.txt(ctx, T('T. REX'), 0, -66, { size: 14, fill: '#4A3347', gras: true, s: 1 });
    ctx.restore();
  },
  mi(ctx, pal, s) {
    const fougere = (x, y, ech) => {
      ctx.strokeStyle = pal.mi1; ctx.lineWidth = 7 * s * ech; ctx.lineCap = 'round';
      for (const a of [-2.4, -1.7, -1.0, -0.4, 0.2, 0.8, 1.5]) {
        const L = 66 * s * ech;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(a) * L * .6, y - Math.sin(a) * L * .6, x + Math.cos(a) * L, y - Math.sin(a) * L - 10 * s);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 18 * s * ech); ctx.stroke();
    };
    fougere(160 * s, 360 * s, 1); fougere(560 * s, 340 * s, .8); fougere(980 * s, 355 * s, 1.1); fougere(1400 * s, 345 * s, .9);
    // rochers mousseux
    /* v1.15.3 : rocher = pierre, touffe de mousse = feuillage (retour client) */
    const roc = (x, y, r) => {
      Art.matiere('pierre'); Art.ell(ctx, x, y, r, r * .7, pal.mi2, pal.mi1, 4 * s);
      Art.matiere('feuillage'); Art.circ(ctx, x - r * .3, y - r * .35, r * .3, U.hexA('#9EDB6F', .8), null);
      Art.matiere(null); };
    roc(330 * s, 350 * s, 46 * s); roc(1180 * s, 352 * s, 34 * s); roc(1580 * s, 356 * s, 40 * s);
    // petits dinos en fond
    const sil = (x, y, ech) => {
      ctx.fillStyle = U.hexA(pal.mi1, .85);
      ctx.beginPath(); ctx.ellipse(x, y - 46 * s * ech, 40 * s * ech, 26 * s * ech, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 34 * s * ech, y - 78 * s * ech, 16 * s * ech, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 36 * s * ech, y - 60 * s * ech);
      ctx.quadraticCurveTo(x - 70 * s * ech, y - 84 * s * ech, x - 52 * s * ech, y - 40 * s * ech); ctx.fill();
    };
    sil(760 * s, 360 * s, 1); sil(860 * s, 366 * s, .7);
  },
  sol(ctx, pal, s) {
    /* v1.15.4 : la tuile SOL pré-rendue reçoit la matière du sol de
       l'époque (retour client : textures partout) — herbe en préhistoire */
    EraArt.remplir(ctx, pal.sol, 'herbe'); ctx.fillRect(0, 0, 760 * s, 120 * s);
    EraArt.remplir(ctx, pal.sol2, 'terre'); ctx.fillRect(0, 8 * s, 760 * s, 10 * s);
    EraArt.remplir(ctx, pal.tache, 'terre');
    for (let i = 0; i < 22; i++) {
      const x = (i * 137.3 % 760) * s, y = 30 + (i * 53 % 70) * s;
      Art.ell(ctx, x, y, (7 + i % 5 * 3) * s, 4 * s, pal.tache, null);
    }
    Art.matiere('herbe');
    for (let i = 0; i < 14; i++) {
      const x = (i * 211 + 40) % 760 * s, y = 6 * s;
      Art.poly(ctx, [[x - 5 * s, y], [x, y - 12 * s], [x + 5 * s, y]], '#7FAF5A', null);
    }
    Art.matiere(null);
  },
};

/* ---------- 2. ÉGYPTE ---------- */
PeintresEpoques.egypte = {
  loin(ctx, pal, s) {
    // dunes chaudes — v1.15.3 : texture SABLE
    EraArt.remplir(ctx, pal.loin2, 'dunes');
    ctx.beginPath(); ctx.moveTo(0, 440 * s); ctx.lineTo(0, 360 * s);
    ctx.quadraticCurveTo(400 * s, 300 * s, 900 * s, 366 * s);
    ctx.quadraticCurveTo(1500 * s, 415 * s, 2400 * s, 352 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
    // pyramides — v1.15.3 : texture de SABLE (retour client : « comme
    // sur les pyramides », la pierre des couches de Giza est sablonneuse)
    const pyr = (x, t2, ech) => {
      const w = 340 * s * ech, h = 240 * s * ech;
      EraArt.remplir(ctx, pal.loin1, 'dunes');
      ctx.beginPath(); ctx.moveTo(x - w / 2, 440 * s); ctx.lineTo(x, 440 * s - h); ctx.lineTo(x + w / 2, 440 * s); ctx.closePath(); ctx.fill();
      EraArt.remplir(ctx, U.shade(pal.loin1, -0.18), 'dunes');
      ctx.beginPath(); ctx.moveTo(x, 440 * s - h); ctx.lineTo(x + w / 2, 440 * s); ctx.lineTo(x + w * .12, 440 * s); ctx.closePath(); ctx.fill();
    };
    pyr(340 * s, 0, .8); pyr(760 * s, 0, 1.15); pyr(1140 * s, 0, .6);
    pyr(1900 * s, 0, .9); pyr(2200 * s, 0, .55);
    // felouque sur le Nil — v1.15.4 : coque en BOIS, voile en TISSU
    const fel = (x, y) => {
      EraArt.remplir(ctx, '#4A3A28', 'bois');
      ctx.beginPath(); ctx.moveTo(x - 60 * s, y); ctx.quadraticCurveTo(x, y + 16 * s, x + 60 * s, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4A3A28'; ctx.lineWidth = 5 * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 90 * s); ctx.stroke();
      EraArt.remplir(ctx, '#F5F0E0', 'tissu');
      ctx.beginPath(); ctx.moveTo(x, y - 90 * s); ctx.quadraticCurveTo(x + 55 * s, y - 50 * s, x + 6 * s, y - 6 * s); ctx.closePath(); ctx.fill();
    };
    fel(1650 * s, 372 * s);
  },
  mi(ctx, pal, s) {
    const palm = (x, y, ech) => {
      ctx.strokeStyle = '#8A6238'; ctx.lineWidth = 14 * s * ech; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14 * s * ech, y - 80 * s * ech, x, y - 150 * s * ech); ctx.stroke();
      EraArt.remplir(ctx, '#4E9E4E', 'feuillage');
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * .45;
        ctx.beginPath(); ctx.moveTo(x, y - 150 * s * ech);
        ctx.quadraticCurveTo(x + Math.cos(a) * 70 * s * ech, y - 150 * s * ech + Math.sin(a) * 70 * s * ech - 24 * s * ech, x + Math.cos(a) * 110 * s * ech, y - 150 * s * ech + Math.sin(a) * 110 * s * ech + 26 * s * ech);
        ctx.quadraticCurveTo(x + Math.cos(a) * 60 * s * ech, y - 150 * s * ech + Math.sin(a) * 60 * s * ech + 10 * s * ech, x, y - 146 * s * ech); ctx.fill();
      }
      EraArt.remplir(ctx, '#8A5A2A', 'bois');
      Art.circ(ctx, x - 8 * s * ech, y - 142 * s * ech, 8 * s * ech, null);
      Art.circ(ctx, x + 7 * s * ech, y - 144 * s * ech, 8 * s * ech, null);
    };
    palm(240 * s, 360 * s, 1); palm(1120 * s, 356 * s, .8); palm(1560 * s, 362 * s, 1.1);
    // blocs gravés — v1.15.4 : pierre de calcaire
    const bloc = (x, y, r) => {
      Art.matiere('pierre');
      Art.rr(ctx, x - r, y - r * .8, r * 2, r * 1.6, 6 * s, '#D9A963', '#5B4423', 3 * s);
      Art.matiere(null);
      ctx.strokeStyle = '#5B4423'; ctx.lineWidth = 2.4 * s;
      for (let i = 0; i < 3; i++) { const yy = y - r * .4 + i * r * .35; Art.line(ctx, x - r * .5, yy, x + r * .5, yy, '#5B4423', 2 * s); }
      Art.circ(ctx, x - r * .3, y - r * .35, r * .16, '#5B4423', null);
      Art.circ(ctx, x + r * .25, y - r * .4, r * .14, '#5B4423', null);
    };
    bloc(640 * s, 352 * s, 30 * s); bloc(1380 * s, 358 * s, 24 * s);
    // pot décoratif anachronique : climatiseur antique — v1.15.4 : pierre
    ctx.save(); ctx.translate(840 * s, 356 * s); ctx.scale(s, s);
    Art.matiere('pierre');
    Art.rr(ctx, -46, -60, 92, 60, 8, '#E8D9B0', '#5B4423', 3);
    Art.matiere(null);
    for (let i = 0; i < 5; i++) Art.line(ctx, -32, -50 + i * 10, 32, -50 + i * 10, '#B89E6A', 3);
    Art.rr(ctx, -52, -68, 104, 10, 4, '#C9AE7A', '#5B4423', 3);
    Art.txt(ctx, T('CLIM'), 0, -30, { size: 15, fill: '#5B4423', gras: true, s: 1 });
    ctx.restore();
  },
  sol(ctx, pal, s) {
    /* v1.15.4 : le sol d'Égypte reçoit le SABLE (retour client) */
    EraArt.remplir(ctx, pal.sol, 'dunes'); ctx.fillRect(0, 0, 760 * s, 120 * s);
    EraArt.remplir(ctx, pal.sol2, 'dunes'); ctx.fillRect(0, 8 * s, 760 * s, 8 * s);
    ctx.strokeStyle = U.hexA(pal.tache, .8); ctx.lineWidth = 3 * s;
    for (let i = 0; i < 9; i++) {
      const x = (i * 89) * s, y = 26 + (i % 3) * 26 * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30 * s, y - 7 * s, x + 62 * s, y); ctx.stroke();
    }
  },
};

/* ---------- 3. ROME ---------- */
PeintresEpoques.rome = {
  loin(ctx, pal, s) {
    // aqueduc — v1.15.4 : piles et arcs REMPLIS de pierre texturée
    // (avant : traits ctx.stroke nus → aucun passage par la matière,
    // l'aqueduc restait en aplats translucides, vu par le contrôle vision)
    const arche = (x, w, h) => {
      EraArt.remplir(ctx, pal.loin1, 'pierre');
      ctx.fillRect(x - 10 * s, 440 * s - h, 20 * s, h + 10 * s);
      ctx.fillRect(x + w - 10 * s, 440 * s - h, 20 * s, h + 10 * s);
      ctx.beginPath(); ctx.arc(x + w / 2, 440 * s - h, w / 2, Math.PI, 0);
      ctx.lineTo(x + w / 2 + w / 2, 440 * s - h + 14 * s);
      ctx.arc(x + w / 2, 440 * s - h, w / 2 - 0, 0, Math.PI, true);
      ctx.closePath(); ctx.fill();
    };
    EraArt.remplir(ctx, pal.loin2, 'pierre'); ctx.fillRect(0, 220 * s, 2400 * s, 44 * s);   /* v1.15.3 : aqueduc texturé */
    ctx.fillStyle = U.shade(pal.loin2, -0.15); ctx.fillRect(0, 216 * s, 2400 * s, 10 * s);
    for (let i = 0; i < 6; i++) arche(i * 420 * s + 160 * s, 300 * s, 180 * s);
    // collines — v1.15.3 : texture herbe
    EraArt.remplir(ctx, pal.loin2, 'herbe'); ctx.globalAlpha = .7;
    ctx.beginPath(); ctx.moveTo(0, 440 * s); ctx.quadraticCurveTo(500 * s, 340 * s, 1100 * s, 430 * s);
    ctx.quadraticCurveTo(1800 * s, 480 * s, 2400 * s, 380 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    // colisée miniature — v1.15.4 : pierre + arcades texturées
    ctx.save(); ctx.translate(2100 * s, 440 * s); ctx.scale(s, s);
    EraArt.remplir(ctx, pal.loin1, 'pierre');
    Art.rr(ctx, -130, -170, 260, 170, 12, pal.loin1, null);
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 6; c++) {
        EraArt.remplir(ctx, '#D8C9A8', 'pierre');
        ctx.beginPath();
        ctx.arc(-105 + c * 42, -150 + r * 50, 13, Math.PI, 0);
        ctx.lineTo(-105 + c * 42 + 13, -150 + r * 50 + 24); ctx.lineTo(-105 + c * 42 - 13, -150 + r * 50 + 24); ctx.closePath(); ctx.fill();
      }
    ctx.restore();
  },
  mi(ctx, pal, s) {
    const cyprès = (x, y, ech) => {
      EraArt.remplir(ctx, '#3E6B4E', 'feuillage');   /* v1.15.3 : cyprès feuillus */
      ctx.beginPath(); ctx.moveTo(x, y - 160 * s * ech);
      ctx.quadraticCurveTo(x + 46 * s * ech, y - 80 * s * ech, x + 22 * s * ech, y);
      ctx.lineTo(x - 22 * s * ech, y);
      ctx.quadraticCurveTo(x - 46 * s * ech, y - 80 * s * ech, x, y - 160 * s * ech); ctx.fill();
    };
    cyprès(200 * s, 360 * s, 1); cyprès(940 * s, 352 * s, .75); cyprès(1480 * s, 360 * s, 1.1);
    // arche brisée — v1.15.4 : piles REMPLIES pierre (traits nus avant)
    EraArt.remplir(ctx, pal.mi1, 'pierre');
    ctx.fillRect(560 * s - 9 * s, 250 * s, 18 * s, 110 * s);
    ctx.fillRect(700 * s - 9 * s, 210 * s, 18 * s, 150 * s);
    ctx.beginPath(); ctx.arc(630 * s, 250 * s, 70 * s, -1.9, -0.2);
    ctx.lineWidth = 18 * s; ctx.strokeStyle = pal.mi1; ctx.stroke();
    // statue pigeon en toge (anachronisme) — v1.15.4 : marbre texturé
    ctx.save(); ctx.translate(1220 * s, 360 * s); ctx.scale(s, s);
    Art.matiere('pierre');
    Art.rr(ctx, -30, -90, 60, 90, 6, '#A89878', '#4A3A28', 3.5);
    Art.circ(ctx, 0, -108, 24, '#98B4C4', '#4A3A28', 3.5);
    Art.ell(ctx, 0, -84, 18, 14, '#C2D4DE', '#4A3A28', 3); // toge
    Art.matiere(null);
    Art.circ(ctx, 0, -114, 4, '#4A3A28', null); // œil
    Art.txt(ctx, T('MAGISTRAT'), 0, -46, { size: 11, fill: '#3A2E1E', gras: true, s: 1 });
    ctx.restore();
  },
  sol(ctx, pal, s) {
    /* v1.15.4 : sol romain en PIERRE (dalles) */
    EraArt.remplir(ctx, pal.sol, 'pierre'); ctx.fillRect(0, 0, 760 * s, 120 * s);
    for (let i = 0; i < 7; i++) { Art.matiere('pierre'); Art.rr(ctx, i * 110 * s - 6 * s, 10 * s, 104 * s, 8 * s, 3 * s, pal.sol2, null); Art.matiere(null); }
    ctx.strokeStyle = pal.tache; ctx.lineWidth = 2.5 * s;
    for (let i = 0; i < 7; i++) { const x = i * 110 * s + 49 * s; Art.line(ctx, x, 8 * s, x, 40 * s, pal.tache, 2.5 * s); }
  },
};

/* ---------- 4. MOYEN ÂGE ---------- */
PeintresEpoques.moyenage = {
  loin(ctx, pal, s) {
    const chateau = (x, ech) => {
      /* v1.15.3 : pierre de château texturée (retour client) */
      Art.matiere('brique');
      const w = 90 * s * ech, h = 170 * s * ech;
      Art.rr(ctx, x - w, 440 * s - h, w * 2, h, 4 * s, pal.loin1, null);
      for (const tx of [x - w, x, x + w * .55]) Art.rr(ctx, tx - 14 * s * ech, 440 * s - h - 60 * s * ech, 28 * s * ech, 62 * s * ech, 3 * s, pal.loin1, null);
      ctx.fillStyle = U.shade(pal.loin1, .25);
      Art.tri(ctx, x - w - 16 * s * ech, 440 * s - h - 58 * s * ech, 40 * s * ech, 30 * s * ech, U.shade(pal.loin1, .25), null);
      Art.matiere(null);
    };
    // collines — v1.15.3 : herbe
    EraArt.remplir(ctx, pal.loin2, 'herbe');
    ctx.beginPath(); ctx.moveTo(0, 440 * s); ctx.lineTo(0, 330 * s);
    ctx.quadraticCurveTo(350 * s, 250 * s, 750 * s, 330 * s);
    ctx.quadraticCurveTo(1150 * s, 400 * s, 1550 * s, 300 * s);
    ctx.quadraticCurveTo(1950 * s, 220 * s, 2400 * s, 320 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
    chateau(500 * s, 1); chateau(1700 * s, .8);
  },
  mi(ctx, pal, s) {
    const sapin = (x, y, ech) => {
      const L = 66 * s * ech;
      Art.matiere('feuillage');   /* v1.15.3 : sapins feuillus */
      for (let i = 0; i < 3; i++)
        Art.tri(ctx, x, y - i * L * .55, L * (1.5 - i * .32), L, i === 2 ? '#4E7A5A' : '#3A5A44', null);
      Art.matiere('bois');        /* tronc */
      Art.rr(ctx, x - 6 * s * ech, y, 12 * s * ech, 16 * s * ech, 3 * s, '#5B4423', null);
      Art.matiere(null);
    };
    sapin(180 * s, 360 * s, 1); sapin(300 * s, 352 * s, .7); sapin(1180 * s, 360 * s, .9); sapin(1560 * s, 356 * s, 1.05);
    // bannière wifi (anachronisme)
    ctx.save(); ctx.translate(760 * s, 360 * s); ctx.scale(s, s);
    ctx.strokeStyle = '#6B5B3E'; ctx.lineWidth = 6;
    Art.line(ctx, 0, 0, 0, -170, '#6B5B3E', 7);
    Art.rr(ctx, -42, -170, 84, 54, 5, '#E8D9A8', '#33402A', 3);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.strokeStyle = '#3E6B4E'; ctx.lineWidth = 5;
      ctx.arc(0, -143, 10 + i * 9, -2.2, -0.9); ctx.stroke();
    }
    ctx.restore();
    // meule de foin — v1.15.4 : PAILLE (terre sèche texturée)
    ctx.save(); ctx.translate(1350 * s, 358 * s); ctx.scale(s, s);
    Art.matiere('terre');
    Art.ell(ctx, 0, -30, 46, 32, '#E0C060', '#8A6E2E', 3);
    Art.matiere(null);
    Art.line(ctx, -40, -30, 40, -30, '#8A6E2E', 2.5);
    Art.line(ctx, -34, -44, 34, -44, '#8A6E2E', 2.5);
    ctx.restore();
  },
  sol(ctx, pal, s) {
    /* v1.15.4 : sol du Moyen Âge en HERBE (retour client) */
    EraArt.remplir(ctx, pal.sol, 'herbe'); ctx.fillRect(0, 0, 760 * s, 120 * s);
    EraArt.remplir(ctx, pal.sol2, 'terre'); ctx.fillRect(0, 8 * s, 760 * s, 9 * s);
    Art.matiere('herbe');
    for (let i = 0; i < 24; i++) {
      const x = (i * 97 + 20) % 760 * s;
      Art.poly(ctx, [[x - 4 * s, 10 * s], [x, 2 * s], [x + 4 * s, 10 * s]], '#5F8C4E', null);
    }
    Art.matiere(null);
    for (let i = 0; i < 8; i++) { Art.matiere('terre'); Art.ell(ctx, (i * 173 + 60) % 760 * s, 50 * s + (i % 3) * 20 * s, 9 * s, 5 * s, pal.tache, null); Art.matiere(null); }
  },
};

/* ---------- 5. FAR WEST ---------- */
PeintresEpoques.farwest = {
  loin(ctx, pal, s) {
    const mesa = (x, w, h) => {
      EraArt.remplir(ctx, pal.loin1, 'dunes');   /* v1.15.3 : mesa de grès */
      ctx.beginPath(); ctx.moveTo(x - w / 2, 440 * s);
      ctx.lineTo(x - w * .42, 440 * s - h); ctx.lineTo(x + w * .42, 440 * s - h);
      ctx.lineTo(x + w / 2, 440 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = U.shade(pal.loin1, .22);
      ctx.fillRect(x - w * .42, 440 * s - h, w * .84, 18 * s);
    };
    mesa(320 * s, 380 * s, 200 * s); mesa(1080 * s, 300 * s, 150 * s); mesa(1980 * s, 420 * s, 240 * s);
    EraArt.remplir(ctx, pal.loin2, 'dunes');   /* v1.15.3 : prairie sablonneuse */
    ctx.beginPath(); ctx.moveTo(0, 440 * s); ctx.quadraticCurveTo(600 * s, 380 * s, 1300 * s, 415 * s);
    ctx.quadraticCurveTo(1900 * s, 440 * s, 2400 * s, 400 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
  },
  mi(ctx, pal, s) {
    // poteau télégraphe anachronique
    const poteau = (x, y) => {
      ctx.strokeStyle = '#6E4A26'; ctx.lineWidth = 12 * s;
      Art.line(ctx, x, y, x, y - 150 * s, '#6E4A26', 12 * s);
      Art.line(ctx, x - 50 * s, y - 138 * s, x + 50 * s, y - 138 * s, '#6E4A26', 8 * s);
      ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 2.5 * s;
      ctx.beginPath(); ctx.moveTo(x - 50 * s, y - 142 * s); ctx.quadraticCurveTo(x + 300 * s, y - 190 * s, x + 660 * s, y - 140 * s); ctx.stroke();
    };
    poteau(500 * s, 360 * s); poteau(1160 * s, 356 * s);
    const cactusSil = (x, y, ech) => {
      /* v1.15.4 : silhouettes de cactus en CACTUS texturé (retour client) */
      Art.matiere('cactus');
      Art.rr(ctx, x - 10 * s * ech, y - 90 * s * ech, 20 * s * ech, 90 * s * ech, 10 * s * ech, '#4E8E5E', null);
      Art.rr(ctx, x - 30 * s * ech, y - 70 * s * ech, 14 * s * ech, 40 * s * ech, 7 * s * ech, '#4E8E5E', null);
      Art.rr(ctx, x + 16 * s * ech, y - 60 * s * ech, 14 * s * ech, 34 * s * ech, 7 * s * ech, '#4E8E5E', null);
      Art.matiere(null);
    };
    cactusSil(200 * s, 360 * s, 1); cactusSil(840 * s, 356 * s, .8); cactusSil(1500 * s, 362 * s, 1.15);
    // crane de vache sur piquet — v1.15.4 : crâne en OS, piquet en BOIS
    ctx.save(); ctx.translate(1000 * s, 360 * s); ctx.scale(s, s);
    Art.matiere('bois'); Art.line(ctx, 0, 0, 0, -60, '#6E4A26', 6); Art.matiere(null);
    Art.matiere('os');
    Art.ell(ctx, 0, -74, 20, 14, '#EFE8D0', '#5B4423', 2.5);
    Art.poly(ctx, [[-16 * 1, -66], [-4, -60], [4, -60], [16, -66]], '#EFE8D0', '#5B4423', 2);
    Art.matiere(null);
    Art.circ(ctx, -8, -76, 4, '#5B4423', null); Art.circ(ctx, 8, -76, 4, '#5B4423', null);
    ctx.restore();
  },
  sol(ctx, pal, s) {
    /* v1.15.4 : sol du far-west en SABLE (retour client) */
    EraArt.remplir(ctx, pal.sol, 'dunes'); ctx.fillRect(0, 0, 760 * s, 120 * s);
    EraArt.remplir(ctx, pal.sol2, 'dunes'); ctx.fillRect(0, 8 * s, 760 * s, 9 * s);
    ctx.strokeStyle = U.hexA('#8A5A2A', .5); ctx.lineWidth = 2 * s;
    for (let i = 0; i < 8; i++) {
      const x = (i * 96) * s, y = 36 + (i % 4) * 18 * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 * s, y - 5 * s); ctx.lineTo(x + 60 * s, y); ctx.stroke();
    }
    for (let i = 0; i < 6; i++) Art.ell(ctx, (i * 133 + 50) * s, (60 + i % 3 * 18) * s, 8 * s, 4 * s, '#B87A3A', null);
  },
};

/* ---------- Dessins d'obstacles (époques 1–5) ---------- */
const DessinsObstaclesA = {
  /* PRÉHISTOIRE */
  cactus1(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « cactus » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('cactus');
    const w = o.w * s, h = o.h * s, c = '#4E9E5E', c2 = '#3E8A50', n = pal.contour;
    Art.rr(ctx, -w * .4, -h, w * .8, h, w * .4, c, n, 3 * s);
    Art.rr(ctx, -w * .92, -h * .62, w * .38, h * .38, w * .19, c, n, 3 * s);
    Art.rr(ctx, w * .54, -h * .55, w * .38, h * .34, w * .19, c, n, 3 * s);
    for (let i = 0; i < 4; i++) Art.line(ctx, -w * .28, -h * .18 - i * h * .2, w * .2, -h * .22 - i * h * .2, c2, 2.5 * s);
    Art.eye(ctx, -w * .1, -h * .68, 5 * s, { vx: .3 }); Art.eye(ctx, w * .22, -h * .68, 5 * s, { vx: .3 });
    ctx.beginPath(); ctx.arc(w * .06, -h * .5, w * .16, .3, 2.8); ctx.strokeStyle = '#1E4A28'; ctx.lineWidth = 2.6 * s; ctx.stroke();
    Art.matiere(null);
  },
  cactus2(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « cactus » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('cactus');
    const w = o.w * s, h = o.h * s, c = '#3E8A50', n = pal.contour;
    Art.rr(ctx, -w * .38, -h, w * .76, h, w * .38, c, n, 3.4 * s);
    Art.rr(ctx, -w * .9, -h * .68, w * .34, h * .3, w * .17, c, n, 3 * s);
    Art.rr(ctx, w * .5, -h * .82, w * .42, h * .3, w * .17, c, n, 3 * s);
    Art.rr(ctx, w * .5, -h * .5, w * .3, h * .18, w * .15, c, n, 2.6 * s);
    // sourcils fâchés
    Art.line(ctx, -w * .3, -h * .74, -w * .06, -h * .66, n, 3 * s);
    Art.line(ctx, w * .34, -h * .74, w * .1, -h * .66, n, 3 * s);
    Art.eye(ctx, -w * .16, -h * .6, 4.4 * s, { vx: .3 }); Art.eye(ctx, w * .18, -h * .6, 4.4 * s, { vx: .3 });
    for (let i = 0; i < 5; i++) Art.line(ctx, -w * .26, -h * .1 - i * h * .15, w * .22, -h * .14 - i * h * .15, '#2E6E3E', 2.6 * s);
    Art.matiere(null);
  },
  rocher(ctx, o, pal, s, t) {
    /* v1.15.4 : texture « pierre » — le rocher est minéral (retour
       client : textures partout, en rapport avec l'élément) */
    Art.matiere('pierre');
    const w = o.w * s, h = o.h * s;
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0); ctx.lineTo(-w * .38, -h * .78); ctx.lineTo(-w * .1, -h);
    ctx.lineTo(w * .3, -h * .88); ctx.lineTo(w / 2, -h * .4); ctx.lineTo(w * .44, 0);
    ctx.closePath();
    ctx.fillStyle = '#B0A49A'; ctx.fill(); ctx.strokeStyle = pal.contour; ctx.lineWidth = 3.4 * s; ctx.stroke();
    Art.line(ctx, -w * .18, -h * .5, -w * .02, -h * .3, '#8A7E74', 2.6 * s);
    Art.ell(ctx, -w * .22, -h * .62, w * .16, h * .12, '#C9BDB2', null);
    Art.matiere(null);
  },
  crane(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « os » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('os');
    const w = o.w * s, h = o.h * s, b = '#F0E8D0', n = pal.contour;
    Art.ell(ctx, 0, -h * .62, w * .42, h * .42, b, n, 3.4 * s);
    Art.rr(ctx, -w * .1, -h * .46, w * .5, h * .34, w * .14, b, n, 3 * s);
    Art.circ(ctx, -w * .12, -h * .62, w * .1, n, null);
    Art.circ(ctx, w * .2, -h * .64, w * .07, n, null);
    Art.poly(ctx, [[-w * .46, -h * .86], [-w * .28, -h * 1.08], [-w * .18, -h * .84]], b, n, 2.6 * s);
    Art.line(ctx, w * .12, -h * .3, w * .34, -h * .3, n, 2.4 * s);
    for (let i = 0; i < 3; i++) Art.circ(ctx, w * .1 + i * w * .1, -h * .26, 1.6 * s, n, null);
    Art.matiere(null);
  },
  distributeur(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .46, -h, w * .92, h, 6 * s, '#E85A5A', n, 3.4 * s);
    Art.rr(ctx, -w * .46, -h, w * .92, h * .12, 6 * s, '#C93A3A', n, 3 * s);
    Art.rr(ctx, -w * .36, -h * .82, w * .5, h * .5, 4 * s, '#2A3A4E', n, 2.6 * s);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const cc = ['#FFDD55', '#FF8A5C', '#6FDCFF'][(r * 2 + c) % 3];
      Art.rr(ctx, (-w * .3 + c * w * .22) , (-h * .74 + r * h * .22), w * .16, h * .17, 3 * s, cc, n, 2 * s);
    }
    Art.rr(ctx, w * .2, -h * .74, w * .18, h * .28, 3 * s, '#4A5A6E', n, 2.4 * s);
    Art.circ(ctx, 0, -h * .2, w * .12, '#FFDD55', n, 2.6 * s);
    Art.txt(ctx, T('SODA'), 0, -h * .06, { size: 15 * s / s, fill: '#FFFFFF', gras: true, s: 1, police: F_UI });
    Art.rr(ctx, -w * .4, -h * .18, w * .8, 6 * s, 3 * s, '#C93A3A', null);
    Art.matiere(null);
  },
  borne_wifi(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    ctx.beginPath(); ctx.moveTo(-w * .5, 0); ctx.lineTo(-w * .3, -h * .5); ctx.lineTo(w * .3, -h * .5); ctx.lineTo(w * .5, 0); ctx.closePath();
    ctx.fillStyle = '#9E8E7E'; ctx.fill(); ctx.strokeStyle = n; ctx.lineWidth = 3.2 * s; ctx.stroke();
    Art.line(ctx, 0, -h * .5, 0, -h, n, 5 * s);
    Art.circ(ctx, 0, -h, 5 * s, '#6FDCFF', n, 2.6 * s);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.strokeStyle = (t * 3 + i) % 3 < 1.2 ? '#6FDCFF' : U.hexA('#6FDCFF', .25);
      ctx.lineWidth = 3.5 * s;
      ctx.arc(0, -h, (10 + i * 11) * s, -2.4, -0.7); ctx.stroke();
    }
    Art.circ(ctx, -w * .16, -h * .3, 5 * s, '#241D33', null);
    Art.circ(ctx, w * .16, -h * .3, 5 * s, '#241D33', null);
    Art.matiere(null);
  },
  ptero(ctx, o, pal, s, t) {
    /* v1.15.4 : « plume » — un ptérodactyle n'est pas un aplat violet */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, c = '#8A5CC9', n = pal.contour;
    const bat = Math.sin(t * 9) * .5;
    ctx.save(); ctx.rotate(-bat * .3);
    Art.poly(ctx, [[-w / 2, -h * .3], [-w * .2, -h * .9], [w * .1, -h * .35]], U.shade('#8A5CC9', .25), n, 3 * s);
    ctx.restore();
    Art.ell(ctx, 0, -h * .45, w * .3, h * .38, c, n, 3 * s);
    Art.poly(ctx, [[w * .28, -h * .5], [w * .62, -h * .42], [w * .28, -h * .34]], '#E8A94D', n, 2.6 * s);
    Art.eye(ctx, w * .2, -h * .6, 4.6 * s, { vx: .4 });
    ctx.save(); ctx.rotate(bat * .3);
    Art.poly(ctx, [[-w * .1, -h * .45], [-w * .5, -h * .05], [w * .05, -h * .1]], U.shade('#8A5CC9', .25), n, 3 * s);
    ctx.restore();
    Art.matiere(null);
  },

  /* ÉGYPTE */
  colonne(ctx, o, pal, s, t) {
    /* v1.15.4 : « pierre » — colonne de calcaire (retour client) */
    Art.matiere('pierre');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .5, -h, w, h * .1, 3 * s, '#E8C37E', n, 3 * s);
    for (let i = 0; i < 6; i++) Art.rr(ctx, -w * .42, -h * .12 - i * h * .13, w * .84, h * .11, 2 * s, i % 2 ? '#E8C37E' : '#D9AC5E', n, 2.2 * s);
    Art.rr(ctx, -w * .58, -h * .96, w * 1.16, h * .1, 3 * s, '#D9AC5E', n, 3 * s);
    Art.rr(ctx, -w * .38, -h, w * .76, h * .06, 2 * s, '#E8C37E', n, 2.4 * s);
    Art.matiere(null);
  },
  obelisque(ctx, o, pal, s, t) {
    /* v1.15.4 : « pierre » — monolithe de granit */
    Art.matiere('pierre');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.poly(ctx, [[-w * .5, 0], [-w * .34, -h * .82], [w * .34, -h * .82], [w * .5, 0]], '#D9A05B', n, 3.4 * s);
    Art.tri(ctx, 0, -h * .82, w * .68, h * .2, '#E8C37E', n, 3 * s);
    ctx.strokeStyle = '#8A6238'; ctx.lineWidth = 2.4 * s;
    for (let i = 0; i < 5; i++) {
      const yy = -h * .14 - i * h * .13;
      Art.line(ctx, -w * .26, yy, -w * .05, yy, '#8A6238', 2.2 * s);
      Art.circ(ctx, w * .15, yy, 3 * s, '#8A6238', null);
    }
    Art.matiere(null);
  },
  amphore(ctx, o, pal, s, t) {
    /* v1.15.4 : « terre » — amphore en terre cuite */
    Art.matiere('terre');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.ell(ctx, 0, -h * .48, w * .42, h * .46, '#C97B3D', n, 3.2 * s);
    Art.rr(ctx, -w * .16, -h * .96, w * .32, h * .22, 4 * s, '#B8672E', n, 2.8 * s);
    Art.ell(ctx, 0, -h * .76, w * .22, h * .08, '#E8A94D', n, 2.4 * s);
    for (const cx of [-1, 1]) {
      ctx.beginPath(); ctx.strokeStyle = n; ctx.lineWidth = 4 * s;
      ctx.arc(cx * w * .3, -h * .55, w * .16, cx > 0 ? .6 : 2.2, cx > 0 ? 2.6 : 4.4); ctx.stroke();
    }
    ctx.save(); ctx.translate(0, -h * .48); ctx.scale(s, s);
    for (let i = 0; i < 2; i++) Art.line(ctx, -w / s * .26, -6 + i * 9, w / s * .26, -6 + i * 9, '#E8C37E', 3);
    ctx.restore();
    Art.matiere(null);
  },
  palmier_egypte(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s;
    ctx.strokeStyle = '#8A6238'; ctx.lineWidth = w * .22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(w * .12, -h * .5, 0, -h * .78); ctx.stroke();
    ctx.fillStyle = '#3FA34E';
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * .5;
      ctx.beginPath(); ctx.moveTo(0, -h * .78);
      ctx.quadraticCurveTo(Math.cos(a) * w * .55, -h * .78 + Math.sin(a) * w * .55 - w * .12, Math.cos(a) * w * .92, -h * .78 + Math.sin(a) * w * .92 + w * .22);
      ctx.quadraticCurveTo(Math.cos(a) * w * .5, -h * .78 + Math.sin(a) * w * .5 + w * .1, 0, -h * .76); ctx.fill();
    }
    Art.circ(ctx, -w * .1, -h * .74, w * .12, '#8A5A2A', '#5B4423', 2 * s);
    Art.circ(ctx, w * .1, -h * .76, w * .12, '#8A5A2A', '#5B4423', 2 * s);
    Art.matiere(null);
  },
  pyramide_vente(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « dunes » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('dunes');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.poly(ctx, [[-w * .5, 0], [0, -h * .8], [w * .5, 0]], '#E0AC66', n, 3.4 * s);
    Art.poly(ctx, [[0, -h * .8], [w * .5, 0], [w * .12, 0]], '#D0954E', null);
    Art.rr(ctx, -w * .36, -h * .96, w * .72, h * .2, 4 * s, '#FFF6E3', n, 2.6 * s);
    Art.txt(ctx, T('À SAISIR'), 0, -h * .86, { size: 21, fill: '#C0392B', gras: true, s: 1 });
    Art.txt(ctx, T('3 pièces'), 0, -h * .68, { size: 14, fill: '#5B4423', s: 1 });
    Art.matiere(null);
  },
  ibis(ctx, o, pal, s, t) {
    /* v1.15.4 : « plume » — oiseau sacré emplumé */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    const bat = Math.sin(t * 8) * .6;
    Art.ell(ctx, 0, -h * .55, w * .3, h * .34, '#F5F0E0', n, 3 * s);
    Art.circ(ctx, w * .22, -h * .78, h * .2, '#F5F0E0', n, 2.8 * s);
    ctx.beginPath(); ctx.moveTo(w * .3, -h * .76);
    ctx.quadraticCurveTo(w * .6, -h * .82, w * .52, -h * .5);
    ctx.strokeStyle = '#E8A94D'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round'; ctx.stroke();
    Art.eye(ctx, w * .24, -h * .8, 3.6 * s, { vx: .4 });
    Art.poly(ctx, [[w * .1, -h * .3], [w * .5, -h * .12], [-w * .12, -h * .1]], '#D8B44D', n, 2.6 * s);
    ctx.save(); ctx.rotate(bat * .4);
    Art.poly(ctx, [[0, -h * .5], [-w * .5, -h * .95], [w * .1, -h * .6]], '#E0D5C0', n, 2.6 * s);
    ctx.restore();
    Art.matiere(null);
  },
  scarabee(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « or » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('or');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.ell(ctx, 0, -h * .5, w * .34, h * .42, '#3FA3C9', n, 3.2 * s);
    Art.line(ctx, 0, -h * .86, 0, -h * .16, n, 2.4 * s);
    Art.circ(ctx, w * .3, -h * .6, h * .16, '#2E8BAF', n, 2.6 * s);
    Art.eye(ctx, w * .36, -h * .64, 3.2 * s, { vx: .4 });
    for (const cote of [-1, 1]) {
      ctx.save(); ctx.translate(0, -h * .5); ctx.scale(cote, 1); ctx.rotate(Math.sin(t * 22) * .35);
      Art.ell(ctx, w * .52, -h * .1, w * .24, h * .14, U.hexA('#D8F5FF', .8), n, 2 * s);
      ctx.restore();
    }
    Art.matiere(null);
  },

  /* ROME */
  colonne_rompue(ctx, o, pal, s, t) {
    /* v1.15.4 : « pierre » — marbre romain */
    Art.matiere('pierre');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .5, -h * .2, w, h * .2, 3 * s, '#D8C9A8', n, 3 * s);
    Art.rr(ctx, -w * .4, -h * .82, w * .8, h * .62, 3 * s, '#E4D5B8', n, 3 * s);
    ctx.fillStyle = '#E4D5B8';
    Art.ell(ctx, -w * .2, -h * .82, w * .3, h * .07, '#E4D5B8', n, 2.6 * s);
    Art.ell(ctx, w * .18, -h * .55, w * .14, h * .2, '#C9B99A', null);
    Art.line(ctx, -w * .18, -h * .7, -w * .06, -h * .4, '#B8A488', 2.6 * s);
    Art.matiere(null);
  },
  amphore_rome(ctx, o, pal, s, t) {
    /* v1.15.4 : « terre » — terre cuite romaine */
    Art.matiere('terre');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.ell(ctx, 0, -h * .46, w * .44, h * .46, '#C97B3D', n, 3.2 * s);
    Art.rr(ctx, -w * .18, -h * .96, w * .36, h * .24, 4 * s, '#B8672E', n, 2.8 * s);
    Art.rr(ctx, -w * .44, -h * .5, w * .88, h * .14, 2 * s, '#C0392B', null);
    Art.txt(ctx, T('SPQR'), 0, -h * .43, { size: 11, fill: '#FFE9B8', gras: true, s: 1 });
    Art.matiere(null);
  },
  char(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    // cheval stylisé devant le char
    Art.ell(ctx, -w * .32, -h * .52, w * .2, h * .3, '#8A6A4A', n, 3 * s);
    Art.circ(ctx, -w * .46, -h * .84, h * .12, '#8A6A4A', n, 2.6 * s);
    Art.poly(ctx, [[-w * .5, -h * .9], [-w * .58, -h * 1.04], [-w * .4, -h * .96]], '#8A6A4A', n, 2.4 * s);
    Art.line(ctx, -w * .2, -h * .3, -w * .2, 0, '#6E4A26', 4 * s);
    Art.line(ctx, -w * .4, -h * .3, -w * .4, 0, '#6E4A26', 4 * s);
    // plateau du char
    Art.rr(ctx, -w * .1, -h * .5, w * .6, h * .24, 4 * s, '#B84D2E', n, 3 * s);
    Art.rr(ctx, w * .16, -h * .9, w * .32, h * .42, 6 * s, '#C96A3D', n, 3 * s);
    // roues
    for (const rx of [w * .02, w * .38]) {
      Art.circ(ctx, rx, -h * .12, h * .13, '#8A6A4A', n, 3 * s);
      Art.circ(ctx, rx, -h * .12, h * .05, '#6E4A26', null);
    }
    Art.matiere(null);
  },
  lion(ctx, o, pal, s, t) {
    /* v1.15.4 : « plume » — crinière et pelage du lion */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.ell(ctx, -w * .1, -h * .55, w * .3, h * .4, '#E0A84D', n, 3.2 * s);
    Art.circ(ctx, w * .22, -h * .62, w * .2, '#E0A84D', n, 3 * s);
    for (let i = 0; i < 9; i++) {
      const a = -2.6 + i * .65;
      Art.tri(ctx, w * .22 + Math.cos(a) * w * .24, -h * .62 + Math.sin(a) * w * .24, w * .14, w * .16, '#C9862E', null);
    }
    Art.circ(ctx, w * .22, -h * .62, w * .17, '#E0A84D', null);
    Art.eye(ctx, w * .18, -h * .66, 4.2 * s, { vx: .3 });
    Art.tri(ctx, w * .36, -h * .56, 10 * s, 8 * s, '#C9862E', null);
    Art.eye(ctx, w * .27, -h * .65, 3.6 * s, { vx: .6 });
    Art.poly(ctx, [[-w * .36, -h * .5], [-w * .62, -h * .68], [-w * .34, -h * .72]], '#C9862E', n, 2.6 * s);
    Art.rr(ctx, -w * .3, -h * .2, w * .26, h * .2, 6 * s, '#D0954E', n, 2.8 * s);
    Art.matiere(null);
  },
  caminus_pizza(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .5, -h * .8, w, h * .62, 5 * s, '#E8B84D', n, 3.4 * s);
    Art.rr(ctx, -w * .5, -h * .3, w, h * .3, 5 * s, '#C96A3D', n, 3 * s);
    for (const rx of [-w * .28, w * .28]) { Art.circ(ctx, rx, -h * .1, h * .1, '#4A3A28', n, 3 * s); Art.circ(ctx, rx, -h * .1, h * .04, '#E8D9B0', null); }
    // auvent
    for (let i = 0; i < 5; i++) Art.rr(ctx, -w * .5 + i * w * .2, -h * .92, w * .2, h * .14, 0, i % 2 ? '#C93A3A' : '#FFF6E3', n, 2 * s);
    Art.txt(ctx, T('PIZZA'), 0, -h * .58, { size: 26, fill: '#FFF6E3', gras: true, s: 1 });
    Art.txt(ctx, T('Caminus'), 0, -h * .38, { size: 13, fill: '#5B4423', s: 1 });
    // pizza au bout
    Art.circ(ctx, -w * .34, -h * .96, 12 * s, '#E8A94D', n, 2.4 * s);
    Art.circ(ctx, -w * .38, -h * 1, 2.6 * s, '#E85A5A', null);
    Art.circ(ctx, -w * .28, -h * .92, 2.6 * s, '#E85A5A', null);
    Art.matiere(null);
  },
  aigle(ctx, o, pal, s, t) {
    /* v1.15.4 : « plume » — ailes et corps emplumés */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    const bat = Math.sin(t * 7) * .5;
    ctx.save(); ctx.rotate(bat * .25);
    Art.poly(ctx, [[-w * .5, -h * .5], [-w * .1, -h * 1.05], [w * .1, -h * .5]], '#8A7454', n, 3 * s);
    ctx.restore();
    ctx.save(); ctx.rotate(-bat * .25);
    Art.poly(ctx, [[-w * .1, -h * .5], [w * .4, -h * .95], [w * .12, -h * .42]], '#9E8A68', n, 3 * s);
    ctx.restore();
    Art.ell(ctx, 0, -h * .45, w * .18, h * .3, '#B89A6A', n, 3 * s);
    Art.circ(ctx, w * .12, -h * .72, h * .14, '#F5F0E0', n, 2.6 * s);
    Art.poly(ctx, [[w * .2, -h * .74], [w * .38, -h * .66], [w * .2, -h * .6]], '#E8A94D', n, 2 * s);
    Art.eye(ctx, w * .16, -h * .74, 3 * s, { vx: .4 });
    Art.matiere(null);
  },
  javelot(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s;
    ctx.save(); ctx.rotate(-.5);
    Art.rr(ctx, -w * .5, -h * .4, w, h * .28, h * .14, '#8A6A4A', '#4A3A28', 2.6 * s);
    Art.poly(ctx, [[w * .5, -h * .38], [w * .74, -h * .26], [w * .5, -h * .14]], '#C9C9C9', '#4A3A28', 2 * s);
    ctx.restore();
    ctx.strokeStyle = U.hexA('#FFFFFF', .5); ctx.lineWidth = 3 * s;
    for (let i = 0; i < 3; i++) { const y = -h * .26 - i * h * .3; Art.line(ctx, -w * .55, y, -w * .8, y, U.hexA('#FFFFFF', .5), 3 * s); }
    Art.matiere(null);
  },

  /* MOYEN ÂGE */
  tonneau(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .42, -h * .92, w * .84, h * .92, w * .3, '#A8763E', n, 3.4 * s);
    for (const yy of [-h * .8, -h * .28]) Art.rr(ctx, -w * .46, yy, w * .92, h * .12, 3 * s, '#6E6E7E', n, 2.6 * s);
    Art.line(ctx, 0, -h * .18, 0, -h * .44, '#5B4423', 4 * s);
    Art.circ(ctx, 0, -h * .2, h * .07, '#C9C9C9', n, 2 * s);
    ctx.beginPath(); ctx.arc(0, -h * .5, w * .1, Math.PI, 0); ctx.fillStyle = '#8A5A2A'; ctx.fill();
    Art.matiere(null);
  },
  chevalier(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, n = pal.contour, g = '#9EA8B4';
    Art.rr(ctx, -w * .4, -h * .55, w * .8, h * .45, 8 * s, g, n, 3.4 * s); // armure
    Art.circ(ctx, w * .06, -h * .78, w * .26, g, n, 3.2 * s); // heaume
    Art.rr(ctx, -w * .08, -h * .8, w * .3, h * .09, 3 * s, '#241D33', null); // visière
    Art.poly(ctx, [[-w * .1, -h * 1], [0, -h * 1.12], [w * .1, -h]], '#E85A5A', n, 2.6 * s); // plume
    Art.circ(ctx, -w * .1, -h * .74, w * .07, '#241D33', null);
    Art.rr(ctx, -w * .34, -h * .35, w * .22, h * .35, 4 * s, g, n, 3 * s); // jambes
    Art.rr(ctx, w * .1, -h * .35, w * .22, h * .35, 4 * s, g, n, 3 * s);
    Art.ell(ctx, w * .38, -h * .5, w * .16, h * .28, '#4A5A8A', n, 3 * s); // bouclier
    Art.tri(ctx, w * .38, -h * .62, w * .2, h * .16, '#E8C37E', n, 2 * s);
    Art.matiere(null);
  },
  mur_pierre(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « brique » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('brique');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w / 2, -h, w, h, 3 * s, '#AEB8A6', n, 3.6 * s);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const off = r % 2 ? w * .12 : 0;
      Art.rr(ctx, -w / 2 + 4 * s + c * w * .24 + off, -h + 4 * s + r * h * .33, w * .2, h * .26, 2 * s, r % 2 ? '#BCC6B2' : '#9EA894', null);
    }
    // mousse + bannière pour la lisibilité
    Art.ell(ctx, -w * .3, -h + 3 * s, w * .12, h * .07, '#6BA84E', null);
    Art.ell(ctx, w * .25, -h + 3 * s, w * .1, h * .06, '#6BA84E', null);
    Art.line(ctx, w * .34, -h, w * .34, -h - 46 * s, '#6E4A26', 4 * s);
    Art.tri(ctx, w * .34, -h - 44 * s, 34 * s, 20 * s, '#E85A5A', n, 2 * s);
    for (let c = 0; c < 4; c++) Art.rr(ctx, -w / 2 + c * w * .25 + w * .06, -h - h * .2, w * .14, h * .22, 2 * s, '#B9C4AC', n, 2.4 * s);
    Art.matiere(null);
  },
  catapulte(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s, n = pal.contour, b = '#8A6A4A';
    Art.line(ctx, -w * .4, 0, -w * .1, -h * .6, b, 7 * s);
    Art.line(ctx, w * .4, 0, w * .1, -h * .6, b, 7 * s);
    Art.circ(ctx, 0, -h * .55, 9 * s, '#6E4A26', n, 2.6 * s);
    ctx.save(); ctx.translate(0, -h * .55); ctx.rotate(-.7);
    Art.rr(ctx, -w * .05, -6 * s, w * .72, 12 * s, 6 * s, '#A8763E', n, 3 * s);
    Art.poly(ctx, [[w * .62, -16 * s], [w * .62, 16 * s], [w * .8, 0]], '#4A3A28', n, 2.4 * s);
    ctx.restore();
    for (const rx of [-w * .3, w * .3]) { Art.circ(ctx, rx, -h * .1, h * .1, b, n, 3 * s); Art.circ(ctx, rx, -h * .1, h * .04, '#6E4A26', null); }
    Art.matiere(null);
  },
  guichet(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « papyrus » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('papyrus');
    const w = o.w * s, h = o.h * s, n = pal.contour, b = '#A8763E';
    Art.rr(ctx, -w * .5, -h, w, h, 4 * s, b, n, 3.4 * s);
    Art.poly(ctx, [[-w * .55, -h], [0, -h * 1.25], [w * .55, -h]], '#8A5A2A', n, 3 * s);
    Art.rr(ctx, -w * .32, -h * .78, w * .64, h * .34, 3 * s, '#5B4423', n, 3 * s);
    for (let i = 0; i < 3; i++) Art.line(ctx, -w * .24 + i * w * .24, -h * .78, -w * .24 + i * w * .24, -h * .44, '#C9B08A', 3 * s);
    Art.rr(ctx, -w * .3, -h * .34, w * .6, h * .18, 3 * s, '#FFF6E3', n, 2.6 * s);
    Art.txt(ctx, T('FERMÉ'), 0, -h * .25, { size: 16, fill: '#C0392B', gras: true, s: 1 });
    Art.matiere(null);
  },
  dragon(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « ecorce » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('ecorce');
    const w = o.w * s, h = o.h * s, n = '#2A3A26', c = '#5FAF4E';
    Art.ell(ctx, 0, -h * .5, w * .38, h * .42, c, n, 4 * s);
    Art.circ(ctx, w * .3, -h * .72, h * .2, c, n, 3.6 * s);
    Art.poly(ctx, [[w * .42, -h * .74], [w * .6, -h * .66], [w * .42, -h * .58]], '#D14E2E', n, 2.4 * s);
    Art.eye(ctx, w * .34, -h * .78, 3.6 * s, { blinde: true });
    Art.txt(ctx, T('Z'), -w * .34, -h * .9, { size: 20, fill: '#FFFFFF', gras: true, lw: 4, s: 1 });
    Art.ell(ctx, -w * .42, -h * .34, w * .2, h * .12, '#3E7A34', n, 3 * s); // queue
    for (const cx of [-w * .12, w * .1]) Art.tri(ctx, cx, -h * .92, w * .1, h * .14, '#E8A94D', n, 2 * s);
    for (const cx of [-w * .24, w * .18]) Art.ell(ctx, cx, -h * .56, 14 * s, 8 * s, '#FFB84D', n, 2.4 * s); // ventre doré
    Art.matiere(null);
  },
  hache(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s;
    ctx.save(); ctx.rotate(-.8 + Math.sin(t * 5) * .1);
    Art.rr(ctx, -w * .06, -h * 1.6, w * .12, h * 1.6, 4 * s, '#8A6A4A', '#4A3A28', 2.6 * s);
    Art.poly(ctx, [[-w * .06, -h * 1.6], [-w * .5, -h * 1.5], [-w * .44, -h * 1.05], [-w * .06, -h * 1.1]], '#9EA8B4', '#4A3A28', 2.6 * s);
    ctx.restore();
    Art.matiere(null);
  },

  /* FAR WEST */
  cactus_cowboy(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « cactus » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('cactus');
    const w = o.w * s, h = o.h * s, n = pal.contour, c = '#4E8E5E';
    Art.rr(ctx, -w * .38, -h, w * .76, h, w * .38, c, n, 3.4 * s);
    Art.rr(ctx, -w * .9, -h * .6, w * .34, h * .3, w * .17, c, n, 3 * s);
    Art.rr(ctx, w * .5, -h * .72, w * .36, h * .32, w * .18, c, n, 3 * s);
    Art.eye(ctx, -w * .12, -h * .68, 4.6 * s, { vx: .3 });
    Art.eye(ctx, w * .14, -h * .68, 4.6 * s, { vx: .3 });
    // chapeau
    Art.ell(ctx, 0, -h * .82, w * .5, h * .08, '#C96A3D', n, 3 * s);
    Art.rr(ctx, -w * .24, -h * 1.08, w * .48, h * .28, 8 * s, '#C96A3D', n, 3 * s);
    Art.rr(ctx, -w * .24, -h * .9, w * .48, h * .06, 0, '#8A4A26', null);
    // foulard
    Art.poly(ctx, [[-w * .2, -h * .56], [w * .2, -h * .56], [0, -h * .4]], '#E85A5A', n, 2.4 * s);
    Art.matiere(null);
  },
  chariot(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .4, -h * .62, w * .8, h * .36, 4 * s, '#A8763E', n, 3.4 * s);
    ctx.beginPath(); ctx.moveTo(-w * .4, -h * .62);
    ctx.quadraticCurveTo(0, -h * 1.05, w * .4, -h * .62); ctx.closePath();
    ctx.fillStyle = '#F5F0E0'; ctx.fill(); ctx.strokeStyle = n; ctx.lineWidth = 3 * s; ctx.stroke();
    Art.line(ctx, -w * .22, -h * .86, -w * .22, -h * .62, '#C9C9C9', 2 * s);
    Art.line(ctx, w * .22, -h * .86, w * .22, -h * .62, '#C9C9C9', 2 * s);
    for (const rx of [-w * .22, w * .22]) {
      Art.circ(ctx, rx, -h * .14, h * .14, '#8A6A4A', n, 3 * s);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + (t * 4) % 1 * 0; Art.line(ctx, rx, -h * .14, rx + Math.cos(a) * h * .14, -h * .14 + Math.sin(a) * h * .14, '#6E4A26', 2 * s); }
      Art.circ(ctx, rx, -h * .14, h * .05, '#6E4A26', null);
    }
    Art.line(ctx, -w * .3, -h * .6, -w * .46, -h * .78, '#8A6A4A', 4 * s);
    Art.matiere(null);
  },
  rocher_desert(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « dunes » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('dunes');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.poly(ctx, [[-w * .5, 0], [-w * .4, -h * .55], [-w * .1, -h], [w * .3, -h * .85], [w * .5, -h * .3], [w * .44, 0]], '#D97E4A', n, 3.4 * s);
    Art.poly(ctx, [[-w * .1, -h], [w * .3, -h * .85], [w * .1, -h * .5]], '#E09A57', null);
    Art.ell(ctx, -w * .2, -h * .5, w * .12, h * .1, '#C96A3D', null);
    Art.matiere(null);
  },
  botte(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « cuir » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, n = pal.contour, c = '#C96A3D';
    Art.rr(ctx, -w * .3, -h * .98, w * .5, h * .62, 6 * s, c, n, 3.4 * s);
    Art.rr(ctx, -w * .3, -h * .48, w * .86, h * .48, 8 * s, c, n, 3.4 * s);
    Art.rr(ctx, -w * .34, -h * 1.04, w * .58, h * .12, 5 * s, '#8A4A26', n, 3 * s);
    Art.line(ctx, -w * .26, -h * .2, w * .5, -h * .2, '#8A4A26', 3 * s);
    Art.circ(ctx, -w * .06, -h * .64, 3.4 * s, '#8A4A26', null);
    for (let i = 0; i < 3; i++) Art.ell(ctx, w * .1, -h * .3 + i * h * .08, w * .12, h * .03, '#E0A060', null);
    Art.matiere(null);
  },
  espresso(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .46, -h, w * .92, h * .82, 6 * s, '#8A5A3A', n, 3.4 * s);
    Art.rr(ctx, -w * .34, -h * .82, w * .68, h * .3, 4 * s, '#E8D9B0', n, 3 * s);
    Art.circ(ctx, -w * .18, -h * .92, w * .1, '#C9A468', n, 2.6 * s);
    Art.line(ctx, -w * .18, -h * .82, -w * .18, -h * .56, '#5B4423', 4 * s);
    Art.rr(ctx, -w * .3, -h * .52, w * .24, h * .18, 3 * s, '#C9A468', n, 2.6 * s);
    Art.circ(ctx, -w * .18, -h * .34, w * .09, '#FFF6E3', n, 2 * s);
    Art.line(ctx, w * .1, -h * .9, w * .34, -h * .9, '#5B4423', 3.4 * s);
    Art.line(ctx, w * .1, -h * .76, w * .34, -h * .76, '#5B4423', 3.4 * s);
    Art.rr(ctx, -w * .44, -h * .66, w * .88, h * .14, 3 * s, '#E8B84D', '#5B4423', 2 * s);
    Art.txt(ctx, T('SALOON'), 0, -h * .59, { size: 14, fill: '#5B4423', gras: true, s: 1 });
    Art.matiere(null);
  },
  vautour(ctx, o, pal, s, t) {
    /* v1.15.4 : « plume » — volateur emplumé */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, n = pal.contour, c = '#5B4423';
    const bat = Math.sin(t * 5) * .4;
    ctx.save(); ctx.rotate(bat * .3);
    Art.poly(ctx, [[-w * .1, -h * .55], [-w * .55, -h * .95], [w * .05, -h * .6]], '#3A2E1E', n, 2.8 * s);
    ctx.restore();
    Art.ell(ctx, 0, -h * .5, w * .24, h * .34, c, n, 3 * s);
    Art.circ(ctx, w * .2, -h * .78, h * .18, c, n, 2.8 * s);
    Art.circ(ctx, w * .26, -h * .64, h * .08, '#E8A94D', n, 2 * s);
    Art.eye(ctx, w * .22, -h * .8, 3 * s, { vx: .4 });
    Art.line(ctx, w * .12, -h * .92, w * .22, -h * 1.04, '#E8A94D', 2.6 * s);
    Art.matiere(null);
  },
  buisson(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    /* v1.15.3 (retour client) : le buisson reçoit de la TEXTURE
       FEUILLAGE, pas de la pierre — Art.matiere règle le curseur pour
       tous les Art.* du peintre */
    ctx.save(); ctx.rotate(Math.sin(t * 6) * .15);
    /* le CORPS du buisson : boule de feuillage texturée (retour client :
       « texture buisson sur les buissons ») — EraArt.remplir donne le
       pattern feuillage multiplié par le vert d'origine */
    ctx.beginPath(); ctx.arc(0, -h * .5, w * .34, 0, 7);
    EraArt.remplir(ctx, '#4E8F3E', 'feuillage'); ctx.fill();
    /* brins qui dépassent */
    ctx.strokeStyle = '#8A6A3A'; ctx.lineWidth = 3.4 * s;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 2 / 8;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * w * .1, -h * .5 + Math.sin(a) * h * .1);
      ctx.quadraticCurveTo(Math.cos(a) * w * .4, -h * .5 + Math.sin(a) * h * .5 - h * .2, Math.cos(a) * w * .46, -h * .5 + Math.sin(a) * h * .46);
      ctx.stroke();
    }
    /* cœur terreux */
    ctx.beginPath(); ctx.arc(0, -h * .5, w * .2, 0, 7); EraArt.remplir(ctx, '#9E7E4E', 'terre'); ctx.fill(); ctx.strokeStyle = n; ctx.stroke();
    ctx.restore();
  },
};
