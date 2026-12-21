/* DINOCHRONO — art des époques 6–10 : décors parallaxe + obstacles */
'use strict';

/* ---------- 6. RÉVOLUTION / USINES ---------- */
PeintresEpoques.usines = {
  loin(ctx, pal, s) {
    const usine = (x, w, h) => {
      Art.rr(ctx, x, 440 * s - h, w, h, 3 * s, pal.loin1, null);
      for (const cx of [x + w * .2, x + w * .75])
        Art.rr(ctx, cx - 12 * s, 440 * s - h - 100 * s, 24 * s, 100 * s, 3 * s, U.shade(pal.loin1, -.15), null);
      ctx.fillStyle = U.shade(pal.loin1, .25);
      for (let i = 0; i < 6; i++) Art.circ(ctx, x + w * .2 + U.rand(-8, 8) * s, 440 * s - h - 120 * s - i * 26 * s, (16 + i * 4) * s * .8, U.hexA('#E8E4D9', .25), null);
    };
    usine(100 * s, 420 * s, 180 * s); usine(900 * s, 380 * s, 140 * s); usine(1700 * s, 460 * s, 200 * s);
    ctx.fillStyle = pal.loin2;
    ctx.beginPath(); ctx.moveTo(0, 440 * s); ctx.quadraticCurveTo(1200 * s, 380 * s, 2400 * s, 415 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
  },
  mi(ctx, pal, s) {
    const caisseEmpilee = (x, y) => {
      Art.rr(ctx, x - 40 * s, y - 64 * s, 80 * s, 64 * s, 4 * s, pal.mi2, pal.mi1, 4 * s);
      Art.rr(ctx, x - 30 * s, y - 120 * s, 60 * s, 56 * s, 4 * s, U.shade(pal.mi2, .1), pal.mi1, 4 * s);
      ctx.strokeStyle = pal.mi1; ctx.lineWidth = 2.6 * s;
      Art.line(ctx, x - 34 * s, y - 56 * s, x + 34 * s, y - 56 * s, pal.mi1, 2.4 * s);
      Art.line(ctx, x - 24 * s, y - 108 * s, x + 24 * s, y - 108 * s, pal.mi1, 2.4 * s);
    };
    caisseEmpilee(280 * s, 360 * s); caisseEmpilee(1430 * s, 362 * s);
    // nuage en bois : « stockage infini » (anachronisme)
    ctx.save(); ctx.translate(880 * s, 220 * s); ctx.scale(s, s);
    Art.nuage(ctx, -30, 0, 46, '#C9B08A', 1);
    ctx.strokeStyle = '#6E5B3E'; ctx.lineWidth = 4;
    ctx.strokeRect(-46, -14, 92, 30);
    Art.txt(ctx, T('CLOUD'), 0, 1, { size: 16, fill: '#6E5B3E', gras: true, s: 1 });
    ctx.restore();
    // lampe à gaz
    const lampe = (x) => {
      Art.line(ctx, x, 360 * s, x, 240 * s, '#3B332A', 8 * s);
      Art.rr(ctx, x - 12 * s, 210 * s, 24 * s, 34 * s, 5 * s, '#E8C58C', '#3B332A', 3 * s);
      ctx.fillStyle = U.hexA('#FFD9A0', .5); Art.circ(ctx, x, 226 * s, 26 * s, U.hexA('#FFD9A0', .35), null);
    };
    lampe(680 * s); lampe(1650 * s);
    // engrenage planté
    const eng = (x, y, r, rot) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = pal.mi1;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; Art.rr(ctx, Math.cos(a) * r - 7 * s, Math.sin(a) * r - 7 * s, 14 * s, 14 * s, 3 * s, pal.mi1, null); }
      Art.circ(ctx, 0, 0, r, pal.mi1, null); Art.circ(ctx, 0, 0, r * .4, U.hexA('#E8E4D9', .2), null);
      ctx.restore();
    };
    eng(1150 * s, 348 * s, 30 * s, .4);
  },
  sol(ctx, pal, s) {
    ctx.fillStyle = pal.sol; ctx.fillRect(0, 0, 760 * s, 120 * s);
    ctx.fillStyle = pal.sol2; ctx.fillRect(0, 8 * s, 760 * s, 8 * s);
    // pavés
    ctx.strokeStyle = U.hexA(pal.tache, .6); ctx.lineWidth = 2 * s;
    for (let i = 0; i < 8; i++) { const x = i * 96 * s; Art.line(ctx, x, 10 * s, x, 120 * s, U.hexA(pal.tache, .5), 2 * s); Art.line(ctx, x + 48 * s, 10 * s, x + 48 * s, 60 * s, U.hexA(pal.tache, .4), 2 * s); }
    Art.line(ctx, 0, 62 * s, 760 * s, 62 * s, U.hexA(pal.tache, .4), 2 * s);
  },
};

/* ---------- 7. ANNÉES NÉON ---------- */
PeintresEpoques.neon = {
  loin(ctx, pal, s) {
    ctx.fillStyle = pal.loin2;
    for (let i = 0; i < 12; i++) {
      const x = i * 210 * s + U.rand(-30, 30) * s, h = (140 + (i * 67 % 160)) * s, w = (110 + (i * 41 % 60)) * s;
      Art.rr(ctx, x, 440 * s - h, w, h, 3 * s, i % 3 ? pal.loin2 : pal.loin1, null);
      ctx.fillStyle = U.hexA('#00E9FF', .5);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++)
        if ((i + r + c) % 4 === 0) ctx.fillRect(x + 14 * s + c * 30 * s, 440 * s - h + 16 * s + r * 30 * s, 12 * s, 12 * s);
      ctx.fillStyle = pal.loin2;
    }
    // grand soleil rétro
    const cx = 600 * s, cy = 210 * s, R = 130 * s;
    const g = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    g.addColorStop(0, '#FFB84D'); g.addColorStop(1, '#FF3FA4');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.fillStyle = pal.ciel && '#2A1A54' ? '#2A1A54' : '#2A1A54';
    for (let i = 0; i < 6; i++) Art.rr(ctx, cx - R, cy + 20 * s + i * 22 * s, R * 2, 9 * s, 0, '#2A1A54', null);
  },
  mi(ctx, pal, s) {
    const palmNeon = (x, ech) => {
      ctx.strokeStyle = '#521A7A'; ctx.lineWidth = 13 * s * ech; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, 360 * s); ctx.lineTo(x + 10 * s * ech, 200 * s * ech); ctx.stroke();
      ctx.strokeStyle = '#00E9FF'; ctx.lineWidth = 4.5 * s * ech;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * .52;
        ctx.beginPath(); ctx.moveTo(x + 10 * s * ech, 200 * s * ech);
        ctx.quadraticCurveTo(x + 10 * s * ech + Math.cos(a) * 60 * s * ech, 200 * s * ech + Math.sin(a) * 60 * s * ech - 18 * s * ech,
          x + 10 * s * ech + Math.cos(a) * 95 * s * ech, 200 * s * ech + Math.sin(a) * 95 * s * ech + 18 * s * ech);
        ctx.stroke();
      }
    };
    palmNeon(340 * s, 1); palmNeon(1400 * s, .8);
    // disquette monument (anachronisme)
    ctx.save(); ctx.translate(900 * s, 330 * s); ctx.scale(s, s);
    Art.rr(ctx, -40, -40, 80, 80, 6, '#3A3A5E', '#120A2E', 4);
    Art.rr(ctx, -22, -34, 44, 44, 3, '#C9D9E8', '#120A2E', 3);
    Art.rr(ctx, -18, 4, 36, 28, 2, '#8A8AAE', '#120A2E', 3);
    Art.rr(ctx, -30, -30, 12, 8, 1, '#120A2E', null);
    Art.txt(ctx, T('SAUVEGARDE'), 0, -22, { size: 8, fill: '#120A2E', gras: true, s: 1 });
    ctx.restore();
  },
  sol(ctx, pal, s) {
    ctx.fillStyle = pal.sol; ctx.fillRect(0, 0, 760 * s, 120 * s);
    // grille perspective
    ctx.strokeStyle = '#00E9FF'; ctx.lineWidth = 2.4 * s; ctx.globalAlpha = .8;
    for (let i = 0; i < 9; i++) { const x = i * 95 * s; Art.line(ctx, x + 47 * s, 8 * s, x + 47 * s, 120 * s, '#00E9FF', 2 * s); }
    for (let i = 0; i < 3; i++) Art.line(ctx, 0, (14 + i * 40) * s, 760 * s, (14 + i * 40) * s, '#FF3FA4', 2.2 * s);
    ctx.globalAlpha = 1;
    ctx.fillStyle = pal.sol2; ctx.fillRect(0, 8 * s, 760 * s, 6 * s);
  },
};

/* ---------- 8. ÉPOQUE ACTUELLE ---------- */
PeintresEpoques.ville = {
  loin(ctx, pal, s) {
    for (let i = 0; i < 14; i++) {
      const x = i * 175 * s, h = (170 + (i * 97 % 220)) * s, w = 140 * s;
      Art.rr(ctx, x, 440 * s - h, w, h, 3 * s, i % 4 ? pal.loin2 : pal.loin1, null);
      ctx.fillStyle = U.hexA('#FFE9A0', .8);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++)
        if ((i * 3 + r * 2 + c) % 5 === 0) Art.rr(ctx, x + 18 * s + c * 30 * s, 440 * s - h + 20 * s + r * 34 * s, 13 * s, 17 * s, 2 * s, '#FFE9A0', null);
    }
  },
  mi(ctx, pal, s) {
    // arbres de rue
    const arbre = (x, y, ech) => {
      Art.rr(ctx, x - 6 * s * ech, y - 90 * s * ech, 12 * s * ech, 90 * s * ech, 3 * s, '#6E4A26', '#3A3A42', 3 * s);
      Art.circ(ctx, x, y - 120 * s * ech, 42 * s * ech, '#4E9E5E', '#3A3A42', 3 * s);
      Art.circ(ctx, x - 26 * s * ech, y - 100 * s * ech, 26 * s * ech, '#5FB26C', null);
    };
    arbre(260 * s, 360 * s, 1); arbre(1300 * s, 360 * s, 1.1);
    // arrêt de bus avec affichage absurde
    ctx.save(); ctx.translate(760 * s, 360 * s); ctx.scale(s, s);
    Art.rr(ctx, -70, -110, 140, 110, 6, '#8A9EAF', '#3A3A42', 4);
    Art.rr(ctx, -58, -100, 116, 60, 4, '#C9D9E8', '#3A3A42', 3);
    Art.rr(ctx, -40, -30, 80, 24, 3, '#1A1A24', '#3A3A42', 2.5);
    Art.txt(ctx, T('Bus : 2087'), 0, -18, { size: 13, fill: '#FFDD55', gras: true, s: 1 });
    Art.rr(ctx, -70, -124, 140, 16, 4, '#E74C3C', '#3A3A42', 3);
    ctx.restore();
    // bouche d'incendie
    ctx.save(); ctx.translate(1560 * s, 362 * s); ctx.scale(s, s);
    Art.rr(ctx, -12, -34, 24, 34, 6, '#E74C3C', '#3A3A42', 3);
    Art.circ(ctx, 0, -36, 8, '#E74C3C', '#3A3A42', 3);
    Art.circ(ctx, -14, -22, 5, '#C0392B', null); Art.circ(ctx, 14, -22, 5, '#C0392B', null);
    ctx.restore();
  },
  sol(ctx, pal, s) {
    ctx.fillStyle = pal.sol; ctx.fillRect(0, 0, 760 * s, 120 * s);
    ctx.fillStyle = pal.sol2; ctx.fillRect(0, 8 * s, 760 * s, 8 * s);
    ctx.fillStyle = '#E8E8E8';
    for (let i = 0; i < 6; i++) Art.rr(ctx, (i * 130 + 20) * s, 46 * s, 60 * s, 8 * s, 4 * s, '#E8E8E8', null);
    for (let i = 0; i < 5; i++) Art.circ(ctx, (i * 167 + 80) * s, (88 + i % 2 * 14) * s, 9 * s, '#6E6A60', null);
  },
};

/* ---------- 9. FUTUR / CYBERPUNK ---------- */
PeintresEpoques.cyberpunk = {
  loin(ctx, pal, s) {
    for (let i = 0; i < 11; i++) {
      const x = i * 225 * s, h = (200 + (i * 113 % 200)) * s, w = 170 * s;
      Art.rr(ctx, x, 440 * s - h, w, h, 4 * s, i % 2 ? pal.loin1 : pal.loin2, null);
      // enseignes
      const cc = i % 3 === 0 ? '#FF00AA' : (i % 3 === 1 ? '#00D9FF' : '#9D4EDD');
      Art.rr(ctx, x + 30 * s, 440 * s - h + 30 * s, 100 * s, 26 * s, 4 * s, cc, null);
      Art.rr(ctx, x + 30 * s, 440 * s - h + 70 * s, 60 * s, 14 * s, 3 * s, U.hexA('#00D9FF', .8), null);
      ctx.fillStyle = U.hexA(cc, .35);
      for (let r = 0; r < 6; r++) Art.rr(ctx, x + 20 * s + r * 26 * s, 440 * s - h + 110 * s + (r % 3) * 30 * s, 13 * s, 19 * s, 2 * s, U.hexA(cc, .3), null);
    }
  },
  mi(ctx, pal, s) {
    // tuyaux lumineux
    const tuyaux = (x, y) => {
      ctx.strokeStyle = '#16345A'; ctx.lineWidth = 16 * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60 * s, y); ctx.lineTo(x + 60 * s, y - 120 * s); ctx.stroke();
      ctx.strokeStyle = U.hexA('#00D9FF', .8); ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(x, y - 5 * s); ctx.lineTo(x + 55 * s, y - 5 * s); ctx.lineTo(x + 55 * s, y - 118 * s); ctx.stroke();
    };
    tuyaux(420 * s, 360 * s); tuyaux(1520 * s, 356 * s);
    // borne holo : pub Colisée
    ctx.save(); ctx.translate(950 * s, 360 * s); ctx.scale(s, s);
    Art.rr(ctx, -60, -160, 120, 160, 6, '#12263E', '#081226', 4);
    const gl = ctx.createLinearGradient(0, -160, 0, 0); gl.addColorStop(0, U.hexA('#FF00AA', .4)); gl.addColorStop(1, U.hexA('#00D9FF', .25));
    Art.rr(ctx, -52, -152, 104, 144, 4, gl, '#081226', 3);
    Art.txt(ctx, T('COLISÉE'), 0, -120, { size: 18, fill: '#FFDD55', gras: true, s: 1 });
    Art.txt(ctx, T('départ 2199'), 0, -96, { size: 12, fill: '#FFFFFF', s: 1 });
    for (let i = 0; i < 5; i++) Art.line(ctx, -44, -80 + i * 8, 44, -80 + i * 8, U.hexA('#00D9FF', .35), 2);
    ctx.restore();
  },
  sol(ctx, pal, s) {
    ctx.fillStyle = pal.sol; ctx.fillRect(0, 0, 760 * s, 120 * s);
    ctx.fillStyle = pal.sol2; ctx.fillRect(0, 8 * s, 760 * s, 8 * s);
    ctx.fillStyle = '#FF00AA'; ctx.globalAlpha = .7;
    for (let i = 0; i < 4; i++) Art.rr(ctx, (i * 190 + 40) * s, 24 * s, 90 * s, 4 * s, 2 * s, '#FF00AA', null);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) Art.circ(ctx, (i * 127 + 60) * s, (60 + i % 3 * 20) * s, 3 * s, '#00D9FF', null);
  },
};

/* ---------- 10. ROYAUME MAGIQUE ---------- */
PeintresEpoques.magique = {
  loin(ctx, pal, s) {
    // arc-en-ciel
    const cols = ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF'];
    ctx.lineCap = 'butt';
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = U.hexA(cols[i], .8); ctx.lineWidth = 26 * s;
      ctx.beginPath(); ctx.arc(700 * s, 420 * s, (300 + i * 26) * s, Math.PI, 0); ctx.stroke();
    }
    // collines pastel
    ctx.fillStyle = pal.loin2;
    ctx.beginPath(); ctx.moveTo(0, 440 * s); ctx.quadraticCurveTo(400 * s, 320 * s, 900 * s, 400 * s);
    ctx.quadraticCurveTo(1500 * s, 460 * s, 2000 * s, 350 * s); ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
    // château bonbon
    ctx.save(); ctx.translate(1900 * s, 400 * s); ctx.scale(s, s);
    for (const [tx, th, tc] of [[-60, 110, '#F5A0C9'], [60, 90, '#C9A7E8'], [0, 150, '#F5C0DC']]) {
      Art.rr(ctx, tx - 18, -th, 36, th, 8, tc, '#5B3A82', 3);
      Art.tri(ctx, tx, -th, 44, 34, cols[(tx + 60) / 60 % 5 | 0], '#5B3A82', 3);
    }
    Art.circ(ctx, 0, -60, 6, '#5B3A82', null);
    ctx.restore();
  },
  mi(ctx, pal, s) {
    const cols = PAL_LICORNE.criniere;
    const sucette = (x, y, ech) => {
      // arbres guimauve (décor, distinct des berlingots-obstacles)
      Art.line(ctx, x, y, x, y - 120 * s * ech, '#B89AD9', 9 * s * ech);
      Art.circ(ctx, x, y - 150 * s * ech, 44 * s * ech, U.hexA('#F0E1FA', 1), '#8A5FB5', 3 * s * ech);
      Art.circ(ctx, x - 24 * s * ech, y - 130 * s * ech, 20 * s * ech, '#F8EEFF', null);
      Art.star(ctx, x + 26 * s * ech, y - 170 * s * ech, 9 * s * ech, .3, '#FFD23F', null);
    };
    sucette(300 * s, 360 * s, 1); sucette(1200 * s, 356 * s, .8); sucette(1600 * s, 362 * s, 1.1);
    // nuage mouton couché
    const nuageMouton = (x, y, ech) => {
      Art.nuage(ctx, x, y, 60 * s * ech, '#FFFFFF', 1);
      Art.circ(ctx, x + 46 * s * ech, y - 6 * s * ech, 13 * s * ech, '#FDF6FF', '#5B3A82', 2.5 * s * ech);
      Art.eye(ctx, x + 50 * s * ech, y - 8 * s * ech, 2.6 * s * ech, { vx: .3 });
    };
    nuageMouton(760 * s, 300 * s, 1); nuageMouton(1420 * s, 280 * s, .7);
    // arche de berlingots
    ctx.save(); ctx.translate(1010 * s, 356 * s); ctx.scale(s, s);
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.translate(-75 + i * 30, -Math.sin(i / 5 * Math.PI) * 55);
      ctx.rotate(.6 + i * .1);
      Art.rr(ctx, -5, -26, 10, 52, 5, cols[i % 5], '#5B3A82', 2.5);
      ctx.restore();
    }
    ctx.restore();
  },
  sol(ctx, pal, s) {
    ctx.fillStyle = pal.sol; ctx.fillRect(0, 0, 760 * s, 120 * s);
    ctx.fillStyle = pal.sol2; ctx.fillRect(0, 8 * s, 760 * s, 8 * s);
    for (let i = 0; i < 16; i++) {
      const x = (i * 89 + 30) % 760 * s, y = 30 + (i * 37 % 70) * s;
      Art.circ(ctx, x, y, 5 * s, ['#FF5E7E', '#FFE14D', '#4DE1A0', '#C89BFF', '#5EB1FF'][i % 5], null);
    }
    Art.star(ctx, 200 * s, 60 * s, 9 * s, .4, '#FFE14D', null);
    Art.star(ctx, 560 * s, 90 * s, 7 * s, 1.2, '#FF5E7E', null);
  },
};

/* ---------- Dessins d'obstacles (époques 6–10) ---------- */
const DessinsObstaclesB = {
  /* USINES */
  caisse(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w / 2, -h, w, h, 4 * s, '#B8945B', n, 3.4 * s);
    Art.line(ctx, -w * .42, -h * .16, w * .42, -h * .16, '#8A6A3A', 3 * s);
    Art.line(ctx, -w * .42, -h * .84, w * .42, -h * .84, '#8A6A3A', 3 * s);
    ctx.strokeStyle = n; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.lineTo(w / 2, 0); ctx.moveTo(w / 2, -h); ctx.lineTo(-w / 2, 0); ctx.stroke();
    Art.rr(ctx, -w * .3, -h * .6, w * .6, h * .22, 3 * s, '#FFF6E3', n, 2.4 * s);
    Art.txt(ctx, T('FRAGILE'), 0, -h * .49, { size: 12, fill: '#C0392B', gras: true, s: 1 });
  },
  barricade(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    for (const lx of [-w * .3, w * .3]) {
      ctx.save(); ctx.translate(lx, 0); ctx.rotate(lx < 0 ? -0.14 : 0.14);
      Art.line(ctx, 0, 0, 0, -h, '#8A6A4A', 8 * s);
      ctx.restore();
    }
    for (let i = 0; i < 4; i++)
      Art.rr(ctx, -w / 2 + i * w * .25, -h * .82 + (i % 2) * h * .28, w * .25, h * .28, 0, i % 2 ? '#E8B84D' : '#3A3A42', n, 2.6 * s);
    Art.rr(ctx, -w * .32, -h * 1.12, w * .64, h * .3, 3 * s, '#FFF6E3', n, 2.6 * s);
    Art.txt(ctx, T('1874'), 0, -h * .97, { size: 13, fill: '#5B4423', gras: true, s: 1 });
  },
  tuyau(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .38, -h, w * .76, h, w * .3, '#7E8E7E', n, 3.4 * s);
    for (let i = 0; i < 3; i++) Art.rr(ctx, -w * .42, -h * .25 - i * h * .3, w * .84, h * .12, 3 * s, '#5E6E5E', n, 2.6 * s);
    Art.circ(ctx, w * .18, -h * .5, w * .16, '#E8B84D', n, 2.8 * s);
    Art.line(ctx, w * .1, -h * .5, w * .26, -h * .5, n, 3 * s);
    if ((t * 2) % 2 < 1) Art.nuage(ctx, -w * .3, -h - 14 * s, 22 * s, '#E8E4D9', .7);
  },
  robot_moustache(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour, m = '#B8945B';
    Art.rr(ctx, -w * .4, -h * .8, w * .8, h * .5, 8 * s, m, n, 3.4 * s); // corps cuivré
    Art.circ(ctx, -w * .22, -h * .52, w * .1, '#3A3A2A', null); Art.circ(ctx, -w * .22, -h * .52, w * .06, '#FFB84D', null);
    Art.circ(ctx, w * .22, -h * .52, w * .1, '#3A3A2A', null); Art.circ(ctx, w * .22, -h * .52, w * .06, '#FFB84D', null);
    Art.rr(ctx, -w * .46, -h * .34, w * .92, h * .34, 4 * s, '#8A6A3A', n, 3 * s); // socle
    for (const rx of [-w * .26, w * .26]) { Art.circ(ctx, rx, -h * .12, h * .1, '#3A3A2A', n, 3 * s); Art.circ(ctx, rx, -h * .12, h * .04, '#C9C9C9', null); }
    // tête haute-de-forme + moustache
    Art.rr(ctx, -w * .3, -h * 1.06, w * .6, h * .2, 6 * s, '#3A3A2A', n, 3 * s);
    Art.ell(ctx, -w * .05, -h * .84, w * .22, h * .05, '#3A3A2A', n, 2.4 * s);
    Art.circ(ctx, -w * .16, -h * .92, w * .05, n, null); Art.circ(ctx, w * .06, -h * .92, w * .05, n, null);
    Art.line(ctx, -w * .2, -h * 1.06, w * .2, -h * 1.06, '#C0392B', 4 * s);
  },
  telephone_vapeur(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .4, -h * .55, w * .8, h * .55, 8 * s, '#B8945B', n, 3.4 * s);
    Art.circ(ctx, 0, -h * .27, w * .18, '#3A3A2A', n, 3 * s); // embout
    Art.rr(ctx, -w * .34, -h * .62, w * .68, h * .12, 4 * s, '#C9A468', n, 2.8 * s);
    Art.rr(ctx, -w * .16, -h * .92, w * .32, h * .34, 3 * s, '#E8E4D9', n, 2.8 * s); // petit écran nuage
    Art.nuage(ctx, 0, -h * .76, w * .1, '#FFFFFF', .9);
    Art.line(ctx, -w * .3, -h * .55, -w * .5, -h * .3, n, 3 * s); // cornillon
    Art.circ(ctx, -w * .52, -h * .28, w * .08, '#B8945B', n, 2.4 * s);
    if ((t * 3) % 2 < 1) Art.circ(ctx, w * .3, -h * 1.02, 6 * s, U.hexA('#E8E4D9', .8), null);
    Art.txt(ctx, T('Télé-Vapeur'), 0, -h * .08, { size: 11, fill: '#5B4423', s: 1 });
  },
  engrenage(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    ctx.save(); ctx.translate(0, -h / 2); ctx.rotate(t * 1.6);
    ctx.fillStyle = '#9E8E6E';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; Art.rr(ctx, Math.cos(a) * h * .38 - h * .09, Math.sin(a) * h * .38 - h * .09, h * .18, h * .18, 3 * s, '#9E8E6E', null); }
    Art.circ(ctx, 0, 0, h * .38, '#B8945B', n, 3 * s);
    Art.circ(ctx, 0, 0, h * .16, '#8A6A3A', n, 2.6 * s);
    ctx.restore();
  },
  colis(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    // parachute
    ctx.beginPath(); ctx.arc(0, -h * 1.7, w * .55, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#E85A5A'; ctx.fill(); ctx.strokeStyle = n; ctx.lineWidth = 2.8 * s; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w * .55, -h * 1.7); ctx.lineTo(-w * .18, -h * .62);
    ctx.moveTo(0, -h * 1.7); ctx.lineTo(0, -h * .62); ctx.moveTo(w * .55, -h * 1.7); ctx.lineTo(w * .18, -h * .62);
    ctx.strokeStyle = n; ctx.lineWidth = 2 * s; ctx.stroke();
    Art.rr(ctx, -w * .3, -h * .58, w * .6, h * .58, 3 * s, '#C9A468', n, 2.8 * s);
    Art.line(ctx, -w * .3, -h * .3, w * .3, -h * .3, '#8A6A3A', 2.6 * s);
    Art.txt(ctx, T('POSTE'), 0, -h * .3, { size: 10, fill: '#5B4423', s: 1 });
  },

  /* ANNÉES NÉON */
  borne_arcade(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#120A2E';
    Art.rr(ctx, -w * .48, -h, w * .96, h, 8 * s, '#3A3A5E', n, 3.4 * s);
    Art.rr(ctx, -w * .36, -h * .92, w * .72, h * .48, 5 * s, '#0A0A1E', n, 3 * s);
    // mini dino pixel sur l'écran
    const c = Math.floor(t * 4) % 2 ? '#00E9FF' : '#FF3FA4';
    ctx.fillStyle = c;
    for (const [px, py, pw, ph2] of [[-8, -18, 7, 5], [-1, -22, 7, 6], [4, -15, 6, 4], [-12, -8, 5, 8]])
      ctx.fillRect((-w * .3 + px * s * 1.2), (-h * .78 + py * s * 1.2), pw * s * 1.2, ph2 * s * 1.2);
    Art.circ(ctx, w * .18, -h * .7, 5 * s, '#FFF6E3', n, 2 * s);
    Art.line(ctx, -w * .2, -h * .34, -w * .02, -h * .34, '#FF3FA4', 4 * s); // manette
    Art.circ(ctx, -w * .26, -h * .34, 6 * s, '#FF3FA4', n, 2.4 * s);
    Art.rr(ctx, -w * .48, -h * .08, w * .96, h * .08, 4 * s, '#00E9FF', null);
    Art.txt(ctx, T('DINO RUN'), 0, -h * .36, { size: 12, fill: '#00E9FF', gras: true, s: 1 });
  },
  cassette(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#120A2E';
    Art.rr(ctx, -w / 2, -h, w, h, 8 * s, '#241D4E', n, 3.4 * s);
    Art.rr(ctx, -w * .36, -h * .72, w * .72, h * .34, 4 * s, '#C9C9D9', n, 2.8 * s);
    const rr2 = w * .07;
    Art.circ(ctx, -w * .18, -h * .55, rr2, '#120A2E', null);
    Art.circ(ctx, w * .18, -h * .55, rr2, '#120A2E', null);
    Art.rr(ctx, -w * .3, -h * .26, w * .6, h * .12, 3 * s, '#FF3FA4', n, 2.4 * s);
    Art.txt(ctx, T('MIX ÉTÉ 87'), 0, -h * .2, { size: 11, fill: '#FFFFFF', gras: true, s: 1 });
    Art.rr(ctx, -w * .42, -h * .92, w * .84, h * .08, 2 * s, '#4A3A8A', null);
  },
  synthe(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#120A2E';
    Art.rr(ctx, -w / 2, -h, w, h * .5, 6 * s, '#C9A468', n, 3.4 * s);
    Art.rr(ctx, -w / 2, -h, w, h * .14, 6 * s, '#8A6A3A', null);
    const nb = 10;
    for (let i = 0; i < nb; i++) {
      const cw = w * .085, x = -w * .45 + i * w * .09;
      const blanche = i % 3 !== 1;
      Art.rr(ctx, x, -h * .42, cw, blanche ? h * .34 : h * .2, 2 * s, blanche ? '#FFF6E3' : '#241D4E', n, 2 * s);
    }
    Art.rr(ctx, -w * .34, -h * .02, w * .16, h * .04, 2 * s, '#FF3FA4', null);
    Art.rr(ctx, w * .18, -h * .02, w * .16, h * .04, 2 * s, '#00E9FF', null);
  },
  boombox(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#120A2E';
    Art.rr(ctx, -w / 2, -h, w, h, 8 * s, '#2A2A4E', n, 3.4 * s);
    Art.circ(ctx, -w * .26, -h * .52, h * .26, '#4A3A6E', n, 2.8 * s);
    Art.circ(ctx, -w * .26, -h * .52, h * .1, '#00E9FF', null);
    Art.circ(ctx, w * .26, -h * .52, h * .26, '#4A3A6E', n, 2.8 * s);
    Art.circ(ctx, w * .26, -h * .52, h * .1, '#FF3FA4', null);
    Art.rr(ctx, -w * .2, -h * .84, w * .4, h * .14, 3 * s, '#0A0A1E', n, 2.4 * s);
    Art.txt(ctx, T('BASS MAX'), 0, -h * .77, { size: 11, fill: '#00E9FF', gras: true, s: 1 });
    for (let i = 0; i < 3; i++) Art.circ(ctx, -w * .44 + i * w * .09, -h * .16, 3.4 * s, '#FF3FA4', null);
    Art.line(ctx, -w * .5, -h * 1.05, w * .5, -h * 1.05, '#8A8AAE', 3 * s); // antenne
  },
  vr87(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#120A2E';
    Art.rr(ctx, -w * .42, -h * .82, w * .84, h * .5, 16 * s, '#C9C9D9', n, 3.4 * s);
    Art.rr(ctx, -w * .34, -h * .72, w * .68, h * .3, 10 * s, '#0A0A1E', n, 2.8 * s);
    Art.txt(ctx, T('1987'), 0, -h * .57, { size: 15, fill: '#00E9FF', gras: true, s: 1 });
    Art.line(ctx, -w * .42, -h * .7, -w * .7, -h * .3, '#8A8AAE', 3 * s);
    Art.line(ctx, w * .42, -h * .7, w * .7, -h * .3, '#8A8AAE', 3 * s);
    Art.circ(ctx, 0, -h * .92, w * .08, '#FF3FA4', n, 2.4 * s);
    Art.txt(ctx, T('VR'), 0, -h * .18, { size: 13, fill: '#FFFFFF', gras: true, s: 1 });
  },
  drone_radio(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#120A2E';
    Art.rr(ctx, -w * .28, -h * .62, w * .56, h * .3, 8 * s, '#3A3A5E', n, 2.8 * s);
    Art.rr(ctx, -w * .14, -h * .84, w * .28, h * .24, 6 * s, '#FF3FA4', n, 2.6 * s);
    Art.eye(ctx, 0, -h * .7, 4 * s, { vx: .3, noir: '#00E9FF' });
    for (const cx of [-w * .42, w * .42]) {
      Art.line(ctx, cx, -h * .5, cx * 1.25, -h * .1, n, 3 * s);
      const bat = Math.sin(t * 30) * 4;
      Art.ell(ctx, cx * 1.25, -h * .1, w * .2 + bat * s * .3, 3 * s, U.hexA('#00E9FF', .8), null);
    }
  },
  frisbee(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s;
    ctx.save(); ctx.rotate(Math.sin(t * 4) * .3);
    Art.ell(ctx, 0, -h / 2, w / 2, h / 2, '#00E9FF', '#120A2E', 3 * s);
    Art.ell(ctx, 0, -h * .56, w * .3, h * .24, '#FF3FA4', '#120A2E', 2.4 * s);
    ctx.restore();
    Art.circ(ctx, w * .4, -h * .9, 3 * s, U.hexA('#00E9FF', .8), null);
    Art.circ(ctx, -w * .45, -h * 1.1, 2.4 * s, U.hexA('#FF3FA4', .8), null);
  },

  /* ÉPOQUE ACTUELLE */
  voiture(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42', c = '#E85A5A';
    Art.rr(ctx, -w * .48, -h * .62, w * .96, h * .44, 12 * s, c, n, 3.4 * s);
    ctx.beginPath(); ctx.moveTo(-w * .26, -h * .6);
    ctx.quadraticCurveTo(-w * .18, -h * 1.05, 0, -h * 1.02);
    ctx.quadraticCurveTo(w * .18, -h * 1.0, w * .28, -h * .6);
    ctx.lineTo(-w * .26, -h * .6); ctx.closePath();
    ctx.fillStyle = U.shade(c, .15); ctx.fill(); ctx.strokeStyle = n; ctx.lineWidth = 3 * s; ctx.stroke();
    ctx.fillStyle = '#BDE3F5';
    ctx.beginPath(); ctx.moveTo(-w * .2, -h * .64); ctx.quadraticCurveTo(-w * .14, -h * .95, 0, -h * .93); ctx.quadraticCurveTo(w * .12, -h * .92, w * .2, -h * .64); ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (const rx of [-w * .26, w * .26]) { Art.circ(ctx, rx, -h * .14, h * .13, '#3A3A42', n, 3 * s); Art.circ(ctx, rx, -h * .14, h * .05, '#C9C9C9', null); }
    Art.circ(ctx, w * .44, -h * .4, 5 * s, '#FFF6E3', n, 2.4 * s);
  },
  lampadaire(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42';
    Art.line(ctx, 0, 0, 0, -h * .82, n, 8 * s);
    Art.rr(ctx, -w * .38, -h * .18, w * .76, h * .18, 3 * s, '#5E5E66', n, 3 * s);
    ctx.beginPath(); ctx.moveTo(0, -h * .82); ctx.quadraticCurveTo(w * .55, -h * .95, w * .5, -h * .74); ctx.strokeStyle = n; ctx.lineWidth = 6 * s; ctx.stroke();
    Art.rr(ctx, w * .3, -h * .76, w * .44, h * .09, 4 * s, '#FFF6C9', n, 2.8 * s);
    Art.glow(ctx, w * .52, -h * .7, 26 * s, '#FFE98A', .5);
    // petit écran morse anachronique
    Art.circ(ctx, 0, -h * .5, w * .14, '#5E8E9E', n, 2.4 * s);
    Art.txt(ctx, T('· · ·'), 0, -h * .5, { size: 10, fill: '#FFFFFF', gras: true, s: 1 });
  },
  food_truck(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42';
    Art.rr(ctx, -w * .48, -h * .95, w * .96, h * .62, 8 * s, '#4E9E5E', n, 3.4 * s);
    Art.rr(ctx, -w * .48, -h * .34, w * .96, h * .34, 5 * s, '#3F8A4E', n, 3 * s);
    for (const rx of [-w * .28, w * .28]) { Art.circ(ctx, rx, -h * .1, h * .1, '#3A3A42', n, 3 * s); Art.circ(ctx, rx, -h * .1, h * .035, '#C9C9C9', null); }
    Art.rr(ctx, -w * .34, -h * .84, w * .3, h * .34, 4 * s, '#BDE3F5', n, 2.8 * s);
    for (let i = 0; i < 4; i++) Art.rr(ctx, -w * .48 + i * w * .24, -h * 1.08, w * .24, h * .14, 0, i % 2 ? '#E85A5A' : '#FFF6E3', n, 2 * s);
    Art.txt(ctx, T('WRAPS'), w * .16, -h * .5, { size: 15, fill: '#FFF6E3', gras: true, s: 1 });
    Art.txt(ctx, T('du Futur'), w * .16, -h * .34, { size: 11, fill: '#FFE9B8', s: 1 });
  },
  poubelle(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42';
    Art.rr(ctx, -w * .42, -h * .82, w * .84, h * .82, 6 * s, '#5E8E9E', n, 3.4 * s);
    for (let i = 0; i < 3; i++) Art.line(ctx, -w * .42 + 8 * s, -h * .7 + i * h * .26, w * .42 - 8 * s, -h * .7 + i * h * .26, n, 3 * s);
    Art.ell(ctx, 0, -h * .82, w * .5, h * .1, '#4A7A8A', n, 3 * s);
    Art.rr(ctx, -w * .1, -h * .96, w * .2, h * .12, 2 * s, '#4A7A8A', n, 2.4 * s);
    Art.txt(ctx, T('TRI'), 0, -h * .4, { size: 12, fill: '#FFFFFF', gras: true, s: 1 });
  },
  station_velo(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42';
    for (let i = 0; i < 3; i++) Art.rr(ctx, -w * .42 + i * w * .34, -h * .5, w * .08, h * .5, 2 * s, '#8A9EAF', n, 2.6 * s);
    // vélo unique et bancal
    ctx.save(); ctx.translate(w * .1, -h * .46); ctx.scale(s, s);
    ctx.strokeStyle = '#E85A5A'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-22, 10, 14, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(22, 10, 14, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-4, -14); ctx.lineTo(12, -12); ctx.lineTo(22, 10); ctx.moveTo(-4, -14); ctx.lineTo(10, -16); ctx.stroke();
    Art.line(ctx, 8, -18, 14, -30, '#E85A5A', 4);
    Art.txt(ctx, T('plus de roues…'), 34, 14, { size: 10, fill: '#5E5E66', s: 1, align: 'left' });
    ctx.restore();
    Art.txt(ctx, T('VÉLIB\''), -w * .3, -h * .6, { size: 11, fill: '#1A1A24', gras: true, s: 1 });
  },
  pigeon(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42', c = '#8A94A8';
    const bat = Math.sin(t * 9) * .5;
    ctx.save(); ctx.rotate(bat * .2);
    Art.poly(ctx, [[-w * .06, -h * .5], [-w * .5, -h * .95], [w * .04, -h * .55]], U.shade(c, .15), n, 2.6 * s);
    ctx.restore();
    Art.ell(ctx, 0, -h * .45, w * .26, h * .3, c, n, 3 * s);
    Art.circ(ctx, w * .18, -h * .66, h * .16, c, n, 2.8 * s);
    Art.eye(ctx, w * .2, -h * .68, 3.4 * s, { vx: .3 });
    Art.poly(ctx, [[w * .28, -h * .66], [w * .42, -h * .6], [w * .28, -h * .56]], '#E8A94D', n, 2 * s);
    // attaché-case
    Art.rr(ctx, -w * .38, -h * .4, w * .22, h * .16, 2 * s, '#6E4A26', n, 2.2 * s);
    // lunettes + nœud papillon
    Art.circ(ctx, w * .14, -h * .68, 4.6 * s, null, n, 2 * s);
    Art.circ(ctx, w * .27, -h * .66, 4.6 * s, null, n, 2 * s);
    Art.tri(ctx, w * .06, -h * .5, 8 * s, 7 * s, '#E85A5A', n, 1.6 * s);
  },
  drone_colis(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#3A3A42';
    for (const cx of [-w * .3, w * .3]) {
      Art.line(ctx, cx, -h * .42, cx, -h * .2, n, 3 * s);
      const bat = Math.sin(t * 30) * 3;
      /* rayon d'hélice CLAMPÉ : ne doit jamais devenir négatif (plantage v1.3) */
      Art.ell(ctx, cx, -h * .12, w * .16, Math.max(.8 * s, 2.6 * s + bat * s), U.hexA('#C9C9C9', .9), null);
    }
    Art.rr(ctx, -w * .32, -h * .52, w * .64, h * .26, 6 * s, '#C9C9C9', n, 2.8 * s);
    Art.eye(ctx, 0, -h * .39, 4 * s, { vx: .3 });
    Art.rr(ctx, -w * .24, -h * .24, w * .48, h * .5, 4 * s, '#C96A3D', n, 2.6 * s);
    Art.line(ctx, -w * .24, -h * .04, w * .24, -h * .04, '#8A4A26', 2.6 * s);
    Art.txt(ctx, T('COLIS'), 0, -h * .14, { size: 10, fill: '#FFFFFF', gras: true, s: 1 });
  },

  /* FUTUR */
  robot_patrouille(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour, c = '#2A4A6E';
    Art.rr(ctx, -w * .38, -h * .82, w * .76, h * .52, 10 * s, c, n, 3.4 * s);
    Art.rr(ctx, -w * .28, -h * 1.08, w * .56, h * .24, 8 * s, '#1E3A5E', n, 3 * s);
    // visière lumineuse
    Art.rr(ctx, -w * .2, -h * 1.02, w * .4, h * .12, 4 * s, '#00D9FF', n, 2.4 * s);
    Art.circ(ctx, -w * .14, -h * .96, 3 * s, '#FF00AA', null);
    Art.circ(ctx, w * .14, -h * .96, 3 * s, '#FF00AA', null);
    // badge humeur
    Art.rr(ctx, -w * .14, -h * .62, w * .28, h * .16, 3 * s, '#0A1428', n, 2 * s);
    Art.txt(ctx, T('GRRR'), 0, -h * .54, { size: 10, fill: '#00D9FF', gras: true, s: 1 });
    Art.rr(ctx, -w * .3, -h * .3, w * .6, h * .22, 6 * s, '#16345A', n, 3 * s);
    for (const rx of [-w * .22, w * .22]) { Art.circ(ctx, rx, -h * .1, h * .1, '#0A1428', n, 2.8 * s); Art.circ(ctx, rx, -h * .1, h * .04, '#00D9FF', null); }
    Art.line(ctx, 0, -h * .82, 0, -h * 1.24, n, 3 * s);
    Art.circ(ctx, 0, -h * 1.26, 5 * s, '#FF00AA', n, 2 * s);
  },
  barriere_holo(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s;
    for (const lx of [-w * .38, w * .38]) {
      Art.rr(ctx, lx - w * .04, -h, w * .08, h, 3 * s, '#16345A', '#081226', 2.8 * s);
      Art.circ(ctx, lx, -h, 5 * s, '#00D9FF', '#081226', 2 * s);
    }
    const gl = ctx.createLinearGradient(0, -h, 0, 0);
    gl.addColorStop(0, U.hexA('#FF00AA', .55)); gl.addColorStop(1, U.hexA('#00D9FF', .3));
    Art.rr(ctx, -w * .38, -h, w * .76, h, 4 * s, gl, '#081226', 2.4 * s);
    for (let i = 0; i < 5; i++) Art.line(ctx, -w * .34, -h * .2 - i * h * .2 + ((t * 30 * s) % (h * .2)), w * .34, -h * .2 - i * h * .2 + ((t * 30 * s) % (h * .2)), U.hexA('#FFFFFF', .35), 2 * s);
    Art.txt(ctx, T('ACCÈS NIÉ'), 0, -h * .5, { size: 12, fill: '#FFFFFF', gras: true, s: 1 });
  },
  capsule(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.ell(ctx, 0, -h * .55, w * .46, h * .5, '#1E4A78', n, 3.4 * s);
    Art.ell(ctx, 0, -h * .55, w * .34, h * .38, U.hexA('#00D9FF', .5), n, 2.6 * s);
    Art.circ(ctx, 0, -h * .55, w * .18, '#0A1428', n, 2.4 * s);
    Art.circ(ctx, 0, -h * .55, w * .08, '#00D9FF', null);
    Art.rr(ctx, -w * .3, -h * .12, w * .6, h * .12, 5 * s, '#16345A', n, 2.8 * s);
    for (let i = 0; i < 3; i++) Art.circ(ctx, -w * .18 + i * w * .18, -h * .06, 2.6 * s, '#FF00AA', null);
  },
  distributeur2061(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;   /* LIGNE MANQUANTE en v1.3 → plantage époque 9 (v1.4-T1) */
    Art.rr(ctx, -w * .38, -h * .88, w * .76, h * .56, 6 * s, '#0A1428', n, 3 * s);
    Art.txt(ctx, T('SODA 2199'), 0, -h * .78, { size: 12, fill: '#00D9FF', gras: true, s: 1 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++)
      Art.rr(ctx, -w * .3 + c * w * .32, -h * .64 + r * h * .2, w * .24, h * .15, 3 * s, ['#FF00AA', '#00D9FF'][(r + c) % 2], null);
    Art.rr(ctx, -w * .3, -h * .22, w * .6, h * .14, 3 * s, '#FF00AA', n, 2.4 * s);
    Art.txt(ctx, T('BTC REFUSÉ'), 0, -h * .15, { size: 10, fill: '#FFFFFF', gras: true, s: 1 });
  },
  caesar_holo(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    // émetteur
    Art.rr(ctx, -w * .3, -h * .16, w * .6, h * .16, 4 * s, '#16345A', n, 3 * s);
    Art.circ(ctx, 0, -h * .18, 6 * s, '#00D9FF', n, 2 * s);
    // statue holo (alpha puis scanlines, textes par-dessus)
    ctx.globalAlpha = .8;
    const gl = ctx.createLinearGradient(0, -h, 0, -h * .16);
    gl.addColorStop(0, U.hexA('#FFDD55', .75)); gl.addColorStop(1, U.hexA('#FF00AA', .6));
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.ellipse(0, -h * .5, w * .3, h * .3, 0, 0, 7); ctx.fill(); // toge
    ctx.strokeStyle = '#081226'; ctx.lineWidth = 2.6 * s; ctx.stroke();
    Art.circ(ctx, 0, -h * .85, w * .16, gl, '#081226', 2.4 * s);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) Art.line(ctx, -w * .26, -h * .32 - i * h * .16, w * .26, -h * .32 - i * h * .16, U.hexA('#00D9FF', .4), 2 * s);
    // lauriers
    for (const cx of [-1, 1]) Art.circ(ctx, cx * w * .1, -h * .95, w * .05, '#4DE1A0', null);
    Art.txt(ctx, T('VENI'), 0, -h * .07, { size: 10, fill: '#FFDD55', gras: true, s: 1 });
  },
  drone_surveillance(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .26, -h * .58, w * .52, h * .28, 6 * s, '#16345A', n, 2.8 * s);
    Art.eye(ctx, 0, -h * .44, 5 * s, { vx: .3, noir: '#FF00AA' });
    Art.circ(ctx, -w * .14, -h * .44, 6.4 * s, null, '#00D9FF', 2 * s);
    for (const cx of [-w * .4, w * .4]) {
      Art.line(ctx, cx, -h * .5, cx * 1.2, -h * .14, n, 3 * s);
      const bat = Math.sin(t * 28) * 3;
      /* rayon d'hélice CLAMPÉ : ne doit jamais devenir négatif (plantage v1.3) */
      Art.ell(ctx, cx * 1.2, -h * .08, w * .18, Math.max(.8 * s, 2.6 * s + bat * s), U.hexA('#00D9FF', .9), null);
    }
    Art.txt(ctx, T('8/20'), w * .26, -h * .7, { size: 9, fill: '#FF00AA', gras: true, s: 1, align: 'left' });
  },
  voiture_volante(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour, c = '#FF00AA';
    Art.rr(ctx, -w * .44, -h * .55, w * .88, h * .4, 10 * s, c, n, 3 * s);
    ctx.beginPath(); ctx.moveTo(-w * .22, -h * .55); ctx.quadraticCurveTo(0, -h * .95, w * .26, -h * .55); ctx.closePath();
    ctx.fillStyle = U.shade(c, .3); ctx.fill(); ctx.strokeStyle = n; ctx.lineWidth = 2.8 * s; ctx.stroke();
    ctx.fillStyle = U.hexA('#00D9FF', .8);
    ctx.beginPath(); ctx.moveTo(-w * .16, -h * .57); ctx.quadraticCurveTo(0, -h * .88, w * .2, -h * .57); ctx.closePath(); ctx.fill();
    Art.glow(ctx, 0, -h * .08, 30 * s, '#00D9FF', .5);
    Art.ell(ctx, 0, -h * .12, w * .3, h * .1, U.hexA('#00D9FF', .5), null);
    Art.circ(ctx, -w * .44, -h * .34, 4.4 * s, '#FFF6E3', n, 2 * s);
    Art.txt(ctx, T('PERMIS ?'), w * .05, -h * .34, { size: 9, fill: '#FFFFFF', gras: true, s: 1 });
  },

  /* ROYAUME MAGIQUE */
  champignon(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.rr(ctx, -w * .24, -h * .52, w * .48, h * .52, 10 * s, '#FFF0D9', n, 3.4 * s);
    Art.ell(ctx, 0, -h * .55, w * .5, h * .44, '#FF5E7E', n, 3.4 * s);
    for (const [px, py, pr] of [[-w * .22, -h * .68, w * .1], [w * .16, -h * .5, w * .12], [-w * .02, -h * .82, w * .08]])
      Art.circ(ctx, px, py, pr, '#FFE14D', null);
    Art.eye(ctx, -w * .1, -h * .28, 4.4 * s, { vx: .3 });
    Art.eye(ctx, w * .1, -h * .28, 4.4 * s, { vx: .3 });
    ctx.beginPath(); ctx.arc(0, -h * .18, w * .1, .4, 2.7); ctx.strokeStyle = '#B85C7A'; ctx.lineWidth = 2.6 * s; ctx.stroke();
  },
  berlingot(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    ctx.save(); ctx.rotate(.14);
    Art.rr(ctx, -w * .18, -h * .96, w * .36, h * .96, 8 * s, '#FFFFFF', n, 3.4 * s);
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.translate(0, -h * .9 + i * h * .16); ctx.rotate(.7);
      Art.rr(ctx, -w * .18, -h * .05, w * .36, h * .09, 0, ['#FF5E7E', '#FFE14D', '#4DE1A0', '#5EB1FF'][i % 4], null);
      ctx.restore();
    }
    ctx.restore();
  },
  gateau(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    const etage = (yw, ww, cc, hh) => { Art.rr(ctx, -ww, yw - hh, ww * 2, hh, 6 * s, cc, n, 3 * s); Art.rr(ctx, -ww, yw - hh, ww * 2, hh * .18, 4 * s, '#FFF6E3', n, 2.4 * s); };
    etage(-h * .36, w * .5, '#F5A0C9', h * .36);
    etage(-h * .64, w * .38, '#C9A7E8', h * .3);
    etage(-h * .88, w * .26, '#F5C0DC', h * .26);
    Art.circ(ctx, 0, -h * .94, 8 * s, '#E85A5A', n, 2.6 * s);
    for (let i = 0; i < 4; i++) Art.circ(ctx, -w * .36 + i * w * .24, -h * .78 + (i % 2) * 8 * s, 4 * s, '#FFE14D', null);
  },
  nuage_mouton(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    Art.nuage(ctx, 0, -h * .55, w * .5, '#FFFFFF', 1);
    Art.circ(ctx, w * .34, -h * .6, h * .18, '#FDF6FF', n, 3 * s);
    Art.eye(ctx, w * .38, -h * .64, 4 * s, { vx: .3 });
    Art.line(ctx, -w * .16, -h * .18, -w * .16, 0, '#E8C9A8', 4.4 * s);
    Art.line(ctx, w * .12, -h * .18, w * .12, 0, '#E8C9A8', 4.4 * s);
  },
  peage(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = pal.contour;
    for (const lx of [-w * .36, w * .36]) Art.rr(ctx, lx - 5 * s, -h, 10 * s, h, 3 * s, '#C9A7E8', n, 3 * s);
    // barrière arc-en-ciel rayée
    const cols = ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF'];
    for (let i = 0; i < 5; i++) Art.rr(ctx, -w * .38 + i * w * .16, -h * .72, w * .16, h * .18, 0, cols[i], n, 2.4 * s);
    Art.rr(ctx, -w * .3, -h, w * .6, h * .2, 4 * s, '#FFF6E3', n, 2.8 * s);
    Art.txt(ctx, T('PÉAGE MAGIQUE'), 0, -h * .9, { size: 10, fill: '#5B3A82', gras: true, s: 1 });
    Art.circ(ctx, -w * .36, -h * .62, 7 * s, '#FF5E7E', n, 2.4 * s);
    Art.circ(ctx, w * .36, -h * .62, 7 * s, '#5EB1FF', n, 2.4 * s);
  },
  licorne_concurrente(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#5B3A82', c = '#FDF6FF';
    const bat = Math.sin(t * 8) * .4;
    ctx.save(); ctx.rotate(bat * .2);
    Art.poly(ctx, [[-w * .1, -h * .5], [-w * .5, -h * .9], [w * .06, -h * .52]], '#FFFFFF', n, 2.8 * s);
    ctx.restore();
    Art.ell(ctx, 0, -h * .48, w * .3, h * .3, c, n, 3 * s);
    Art.circ(ctx, w * .24, -h * .7, h * .18, c, n, 2.8 * s);
    Art.tri(ctx, w * .26, -h * .9, 8 * s, 18 * s, '#FFD23F', n, 2 * s);
    const cols = PAL_LICORNE.criniere;
    for (let i = 0; i < 4; i++) Art.ell(ctx, w * .1 - i * 7 * s, -h * .82 + i * 6 * s, 5 * s, 8 * s, cols[i], null);
    Art.eye(ctx, w * .26, -h * .74, 4 * s, { vx: .3 });
    Art.line(ctx, w * .2, -h * .78, w * .28, -h * .84, n, 2 * s);
    // petite valise (elle voyage aussi)
    Art.rr(ctx, -w * .34, -h * .36, w * .14, h * .14, 2 * s, '#FFB84D', n, 2 * s);
  },
  papillon(ctx, o, pal, s, t) {
    const w = o.w * s, h = o.h * s, n = '#5B3A82';
    const bat = Math.sin(t * 10) * .35;
    ctx.save(); ctx.rotate(bat * .3);
    Art.ell(ctx, -w * .22, -h * .5, w * .26, h * .34, '#FFB84D', n, 2.8 * s);
    Art.ell(ctx, w * .22, -h * .5, w * .26, h * .34, '#C89BFF', n, 2.8 * s);
    ctx.restore();
    for (const cx of [-w * .26, w * .26]) Art.circ(ctx, cx, -h * .6, w * .07, '#FFE14D', n, 2 * s);
    Art.ell(ctx, 0, -h * .46, w * .06, h * .22, '#5B3A82', null);
    Art.line(ctx, 0, -h * .66, -w * .06, -h * .82, n, 2.4 * s);
    Art.line(ctx, 0, -h * .66, w * .06, -h * .82, n, 2.4 * s);
  },
};

/* ---------- 11. JEU ORIGINAL (v1.7) — désert monochrome de 2014 ---------- */
PeintresEpoques.original = {
  loin(ctx, pal, s) {
    // dômes lointains, silhouettes pâles
    ctx.fillStyle = pal.loin2;
    ctx.beginPath(); ctx.moveTo(0, 440 * s);
    ctx.quadraticCurveTo(260 * s, 360 * s, 520 * s, 408 * s);
    ctx.quadraticCurveTo(820 * s, 448 * s, 1180 * s, 372 * s);
    ctx.quadraticCurveTo(1560 * s, 316 * s, 1900 * s, 396 * s);
    ctx.quadraticCurveTo(2160 * s, 440 * s, 2400 * s, 386 * s);
    ctx.lineTo(2400 * s, 440 * s); ctx.closePath(); ctx.fill();
    // petites mesas plates
    ctx.fillStyle = pal.loin1;
    for (const [x, w, h] of [[300, 130, 46], [1120, 180, 58], [1980, 120, 40]]) {
      ctx.fillRect(x * s, (440 - h) * s, w * s, h * s);
    }
  },
  mi(ctx, pal, s) {
    // cactus géants lointains (silhouettes grises, dessinés à la main)
    const cactus = (x, h, ech) => {
      const w = 14 * s * ech;
      ctx.fillStyle = pal.mi1;
      ctx.fillRect(x - w / 2, 368 * s - h * s, w, h * s);
      ctx.fillRect(x - w * 2.1, 368 * s - h * .62 * s, w * .75, h * .34 * s);
      ctx.fillRect(x + w * 1.35, 368 * s - h * .55 * s, w * .75, h * .3 * s);
    };
    cactus(420 * s, 64, 1); cactus(980 * s, 46, .8); cactus(1560 * s, 72, 1.1); cactus(2100 * s, 40, .7);
    // rochers roulés
    ctx.fillStyle = pal.mi2;
    for (const [x, r] of [[240, 8], [760, 6], [1360, 9], [1880, 7], [2280, 6]]) {
      ctx.beginPath(); ctx.arc(x * s, 366 * s, r * s, Math.PI, 0); ctx.fill();
    }
  },
  sol(ctx, pal, s) {
    // ligne d'horizon nette (le trait du sol du classique)
    ctx.fillStyle = pal.contour;
    ctx.fillRect(0, 0, 760 * s, 2.6 * s);
    // cailloux espacés + bosses discrètes
    ctx.fillStyle = pal.tache;
    for (let i = 0; i < 16; i++) {
      const x = (i * 127 + 43) % 760;
      const y = 8 + ((i * 53) % 40);
      const r = 2 + (i % 3);
      ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = pal.contour; ctx.lineWidth = 2 * s; ctx.globalAlpha = .45;
    ctx.beginPath(); ctx.moveTo(0, 3 * s);
    for (let x = 0; x <= 760; x += 40) ctx.lineTo(x * s, (5 + ((x / 40) % 3)) * s);
    ctx.stroke(); ctx.globalAlpha = 1;
  },
};

/* ---------- Assemblage : fabrique de couches + table de dessins ---------- */
const EraArt = {
  tuile(w, h, fn) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.ceil(w)); cv.height = Math.max(2, Math.ceil(h));
    const ctx = cv.getContext('2d');
    fn(ctx);
    return { cv, w: cv.width, h: cv.height };
  },
  construire(era, s, pal) {
    const P = PeintresEpoques[era.id];
    if (!P) return null;
    pal = pal || era.pal;
    const loin = this.tuile(2400 * s, 440 * s, (ctx) => P.loin(ctx, pal, s));
    const mi = this.tuile(1700 * s, 368 * s, (ctx) => P.mi(ctx, pal, s));
    const sol = this.tuile(760 * s, 120 * s, (ctx) => P.sol(ctx, pal, s));
    return { loin, mi, sol };
  },
  dessine: Object.assign({}, DessinsObstaclesA, DessinsObstaclesB, DessinsObstaclesNuit),
};
