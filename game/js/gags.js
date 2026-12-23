/* DINOCHRONO v1.10 — GAGS D'ARRIÈRE-PLAN (course infinie uniquement)
   ==========================================================================
   Petites scènes humoristiques peintes dans le LOINTAIN, « plus ou moins
   en rapport avec l'époque traversée » : la météorite du Chixculub et des
   dinosaures qui la regardent venir, des OVNI qui enlèvent des vaches (et
   essuient un refus avec un T-Rex), le combat de cowboys et d'indiens du
   Far West, la catapulte à vaches du Moyen Âge, les robots en grève des
   usines, le pigeon à la baguette, le rodéo de licorne…

   RÈGLES :
   • visibles UNIQUEMENT en COURSE INFINIE (pas dans les tableaux, ni au
     menu, ni en JEU ORIGINAL — l'époque « original » reste épurée) ;
   • dessinées par époque, entre la couche « loin » et la brume (2D) et en
     billboards hors piste derrière les murets (3D) — jamais sur la piste ;
   • chaque peintre reçoit (ctx, pal, s, t) et dessine sa scène centrée,
     ligne de sol à y = 0, largeur ≈ 380 unités.

   Peintres volontairement NAÏFS (silhouettes franches) : ce sont des
   gags de fond, pas des obstacles. */
'use strict';

/* ---------- petites figurines partagées ---------- */
const GagFig = {
  /* dino minuscule de profil (regard vers la gauche) */
  dino(ctx, x, y, ech, corps, contour) {
    ctx.save(); ctx.translate(x, y); ctx.scale(ech, ech);
    ctx.fillStyle = corps;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-30, -18); ctx.lineTo(-12, -26);
    ctx.lineTo(6, -30); ctx.lineTo(2, -24); ctx.lineTo(14, -22);
    ctx.lineTo(22, -14); ctx.lineTo(30, -14); ctx.lineTo(24, -8); ctx.lineTo(26, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = contour || '#4A3347'; ctx.lineWidth = 2; ctx.stroke();
    Art.circ(ctx, 26, -20, 3.4, '#FFFFFF', contour, 1);
    Art.circ(ctx, 27.4, -20, 1.4, '#241D33', null);
    /* pattes */
    ctx.strokeStyle = contour || '#4A3347'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(-20, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -2); ctx.lineTo(22, 4); ctx.stroke();
    ctx.restore();
  },
  /* vache de profil — pattes ballantes si soulevée */
  vache(ctx, x, y, ech, corps, contour, ballante, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(ech, ech);
    const bal = ballante ? Math.sin(t * 6) * 3 : 0;
    ctx.fillStyle = corps;
    ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(22, -6);
    ctx.lineTo(24, -20); ctx.lineTo(-22, -20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = contour; ctx.lineWidth = 2; ctx.stroke();
    /* taches */
    ctx.fillStyle = contour;
    Art.ell(ctx, -8, -14, 6, 4, contour, null);
    Art.ell(ctx, 10, -12, 5, 3.4, contour, null);
    /* tête */
    ctx.fillStyle = corps;
    Art.rr(ctx, 20, -28, 16, 12, 4, corps, contour, 2);
    Art.circ(ctx, 33, -19, 2.2, contour, null);   /* museau */
    Art.eye(ctx, 26, -25, 2, { vx: .3 });
    /* cornes + oreille */
    Art.poly(ctx, [[24, -30], [22, -35], [26, -31]], '#E8DCC8', contour, 1.4);
    /* pattes */
    ctx.strokeStyle = contour; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const px of [-16, -4, 8, 18]) {
      ctx.beginPath(); ctx.moveTo(px, -6); ctx.lineTo(px + (ballante ? bal : 0), ballante ? 6 : 0); ctx.stroke();
    }
    ctx.restore();
  },
  /* OVNI avec coupole — option : rayon tracteur */
  ovni(ctx, x, y, ech, t, rayon) {
    ctx.save(); ctx.translate(x, y); ctx.scale(ech, ech);
    const osc = Math.sin(t * 2.4) * 3;
    ctx.translate(0, osc);
    Art.glow(ctx, 0, 0, 46, '#9BFFD2', .30 + Math.sin(t * 5) * .06);
    /* soucoupe */
    Art.ell(ctx, 0, 0, 42, 12, '#B8C4D8', '#5E6E8E', 2.4);
    Art.ell(ctx, 0, -3, 44, 9, '#8E9EBE', null);
    /* coupole */
    ctx.beginPath(); ctx.arc(0, -6, 18, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = 'rgba(190,255,240,0.85)'; ctx.fill();
    ctx.strokeStyle = '#5E6E8E'; ctx.lineWidth = 2; ctx.stroke();
    /* petit alien */
    Art.circ(ctx, 0, -10, 4.6, '#9BE89B', '#4A7A4A', 1.2);
    Art.eye(ctx, -1.8, -11, 1.1, { vx: .3 }); Art.eye(ctx, 1.8, -11, 1.1, { vx: .3 });
    /* lumières */
    for (let i = -2; i <= 2; i++) {
      const on = Math.floor(t * 6 + i) & 1;
      Art.circ(ctx, i * 15, 3, 2.4, on ? '#FFD23F' : '#5E6E8E', null);
    }
    /* rayon tracteur */
    if (rayon) {
      const g = ctx.createLinearGradient(0, 6, 0, rayon);
      g.addColorStop(0, 'rgba(155,255,210,0.55)');
      g.addColorStop(1, 'rgba(155,255,210,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-12, 6); ctx.lineTo(12, 6);
      ctx.lineTo(rayon * .5 + 26, rayon); ctx.lineTo(-rayon * .5 - 26, rayon);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(155,255,210,0.5)'; ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  },
  /* cheval au galop (cavalier dessiné par l'appelant par-dessus) */
  cheval(ctx, x, y, ech, corps, contour, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(ech, ech);
    const ph = t * 10;
    ctx.fillStyle = corps;
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-24, -14); ctx.lineTo(-12, -18);
    ctx.lineTo(-2, -26); ctx.lineTo(8, -26); ctx.lineTo(10, -18);
    ctx.lineTo(20, -14); ctx.lineTo(24, -12); ctx.lineTo(20, -8); ctx.lineTo(22, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = contour; ctx.lineWidth = 2; ctx.stroke();
    /* museau + crinière */
    Art.poly(ctx, [[20, -26], [30, -24], [21, -20]], corps, contour, 1.6);
    ctx.strokeStyle = contour; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-2, -26); ctx.quadraticCurveTo(-8, -30, -14, -28); ctx.stroke();
    Art.eye(ctx, 15, -23, 2, { vx: -.3 });
    /* 4 pattes galop */
    ctx.strokeStyle = contour; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const amp = 7;
    for (const [i, av] of [[-18, 1], [-12, 0], [14, 0], [18, 1]]) {
      const dy = av ? Math.sin(ph + (i > 0 ? 0 : Math.PI)) * amp : Math.cos(ph) * amp * .7;
      ctx.beginPath(); ctx.moveTo(i, -2); ctx.lineTo(i + dy * .5, dy > 0 ? 4 : -1); ctx.stroke();
    }
    ctx.restore();
  },
  /* panneau de manifestation */
  panneau(ctx, x, y, ech, txt, pal) {
    ctx.save(); ctx.translate(x, y); ctx.scale(ech, ech);
    const largeur = Math.max(46, txt.length * 4.6);
    Art.rr(ctx, -largeur / 2, -34, largeur, 18, 3, '#E8DCC8', '#4A3347', 2);
    Art.rr(ctx, -2, -18, 4, 18, 1.5, '#8A6A4A', '#4A3347', 1.4);
    Art.txt(ctx, txt, 0, -25, { size: 10.5, fill: '#4A3347', gras: true, s: 1, lw: 0 });
    ctx.restore();
  },
};

/* ---------- les scènes, par époque ---------- */
const GAGS = {
  prehistoire: [
    /* 1. LA MÉTÉORITE DU CHIXCULUB — elle arrive, tout le monde regarde */
    (ctx, pal, s, t) => {
      const tombe = (t * 14) % 90;
      const mx = 120 - tombe * .8, my = -215 + tombe * .6;
      /* traînée */
      const g = ctx.createLinearGradient(mx + 60, my - 60, mx, my);
      g.addColorStop(0, 'rgba(255,180,80,0)');
      g.addColorStop(1, 'rgba(255,150,60,0.8)');
      ctx.strokeStyle = g; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx + 64, my - 62); ctx.lineTo(mx, my); ctx.stroke();
      Art.circ(ctx, mx, my, 16 * s, '#FF9E4D', '#B85A20', 2.4 * s);
      Art.circ(ctx, mx - 4 * s, my - 4 * s, 5 * s, '#FFE14D', null);
      /* trois petits dinos qui regardent venir la fin des temps */
      GagFig.dino(ctx, -120 * s, 0, .8 * s, pal.mi1, pal.contour);
      GagFig.dino(ctx, -70 * s, 0, .6 * s, pal.mi2, pal.contour);
      GagFig.dino(ctx, -30 * s, 0, .5 * s, pal.accent, pal.contour);
      /* bulles « !! » */
      for (const dx of [-120, -70, -30]) {
        Art.txt(ctx, '!', dx * s, -46 * s, { police: F_UI, gras: true, size: 17, fill: '#FFFFFF', lw: 3 * s, contour: '#241D33', s });
      }
    },
    /* 2. ABDUCTION RATÉE — la soucoupe essaie d'enlever un T-Rex */
    (ctx, pal, s, t) => {
      GagFig.ovni(ctx, 0, -170 * s, 1.1 * s, t, 90 * s);
      /* le T-Rex suspendu par le rayon, furieux */
      const bal = Math.sin(t * 3) * 8 * s;
      ctx.save();
      ctx.translate(bal, -78 * s);
      GagFig.dino(ctx, 0, 0, 1.15 * s, pal.accent, pal.contour);
      ctx.restore();
      /* gouttes de sueur (la soucoupe force) */
      for (let i = 0; i < 3; i++) {
        const a = t * 4 + i * 2.1;
        Art.circ(ctx, Math.cos(a) * 30 * s, -180 * s + Math.sin(a) * 8 * s, 2.2 * s, 'rgba(155,255,210,0.8)', null);
      }
    },
  ],

  egypte: [
    /* 1. PYRAMIDE ASSISTÉE — l'OVNI pose (ou porte) les blocs */
    (ctx, pal, s, t) => {
      /* pyramide à moitié finie */
      ctx.fillStyle = pal.mi1;
      ctx.beginPath(); ctx.moveTo(-90 * s, 0); ctx.lineTo(-30 * s, -96 * s); ctx.lineTo(30 * s, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.4 * s; ctx.stroke();
      /* rangées de blocs */
      ctx.strokeStyle = U.hexA(pal.contour, .5); ctx.lineWidth = 1.4 * s;
      for (let i = 1; i < 4; i++) {
        const y = -i * 24 * s, w = (90 - i * 22) * s;
        ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.stroke();
      }
      /* le bloc volant + rayon */
      const mont = Math.sin(t * 1.6) * 14 * s;
      GagFig.ovni(ctx, -60 * s, -150 * s, .9 * s, t, 0);
      const g = ctx.createLinearGradient(-60 * s, -140 * s, -60 * s, -96 * s + mont);
      g.addColorStop(0, 'rgba(155,255,210,0.5)'); g.addColorStop(1, 'rgba(155,255,210,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-74 * s, -140 * s, 28 * s, 44 * s - mont);
      Art.rr(ctx, -74 * s, -96 * s + mont, 28 * s, 20 * s, 3 * s, pal.mi2, pal.contour, 2 * s);
      /* deux ouvriers qui superviennent, bras croisés */
      for (const ox of [30, 58]) {
        ctx.fillStyle = pal.accent;
        Art.rr(ctx, ox * s, -26 * s, 9 * s, 26 * s, 3 * s, pal.accent, pal.contour, 1.6 * s);
        Art.circ(ctx, (ox + 4.5) * s, -32 * s, 6 * s, pal.accent, pal.contour, 1.6 * s);
      }
    },
    /* 2. LE CHAT DU PHARAON — divin, il dort, on ne le réveille pas */
    (ctx, pal, s, t) => {
      /* piédestal */
      Art.rr(ctx, -60 * s, -34 * s, 120 * s, 34 * s, 5 * s, pal.mi1, pal.contour, 2.2 * s);
      Art.rr(ctx, -66 * s, -40 * s, 132 * s, 10 * s, 4 * s, pal.mi2, pal.contour, 2 * s);
      /* chat sphinx roux, boule */
      ctx.fillStyle = '#E8A25A';
      Art.ell(ctx, 0, -52 * s, 44 * s, 22 * s, '#E8A25A', '#B87A3A', 2.4 * s);
      Art.rr(ctx, 34 * s, -74 * s, 22 * s, 18 * s, 7 * s, '#E8A25A', '#B87A3A', 2 * s);
      Art.poly(ctx, [[36 * s, -72 * s], [34 * s, -80 * s], [41 * s, -73 * s]], '#E8A25A', '#B87A3A', 1.4 * s);
      Art.poly(ctx, [[48 * s, -72 * s], [50 * s, -80 * s], [43 * s, -73 * s]], '#E8A25A', '#B87A3A', 1.4 * s);
      Art.eye(ctx, 40 * s, -68 * s, 1.8 * s, { vx: 0 });   /* yeux fermés (trait) */
      /* queue qui bat le KEEP CALM */
      const q = Math.sin(t * 2.2) * 10 * s;
      ctx.strokeStyle = '#B87A3A'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-42 * s, -50 * s);
      ctx.quadraticCurveTo(-64 * s, -58 * s, -56 * s + q, -72 * s); ctx.stroke();
      /* Zzz */
      for (let i = 0; i < 3; i++) {
        const fl = Math.sin(t * 2 + i) * .5 + .5;
        Art.txt(ctx, 'z', (54 + i * 12) * s, (-86 - i * 12) * s, { police: F_UI, gras: true, size: 12 + i * 3, fill: 'rgba(255,255,255,' + (.3 + fl * .4).toFixed(2) + ')', s });
      }
      /* gardes qui veillent mais n'osent pas */
      for (const ox of [-96, 96]) {
        Art.rr(ctx, ox * s, -30 * s, 10 * s, 30 * s, 3 * s, pal.accent, pal.contour, 1.6 * s);
      }
    },
  ],

  rome: [
    /* 1. COMBAT DE GLADIATEURS — arbitré par un lion (en pause syndicale) */
    (ctx, pal, s, t) => {
      /* sabbles de l'arène */
      Art.ell(ctx, 0, -6 * s, 130 * s, 22 * s, '#E8C99A', pal.contour, 2.2 * s);
      const feinte = Math.sin(t * 6) * 16 * s;
      /* gladiateur 1 (gauche) */
      const g1 = -46 * s - feinte * .4;
      ctx.fillStyle = '#C89BFF';
      Art.rr(ctx, g1, -34 * s, 11 * s, 34 * s, 3 * s, '#C89BFF', pal.contour, 1.8 * s);
      Art.circ(ctx, g1 + 5 * s, -40 * s, 6 * s, '#C89BFF', pal.contour, 1.8 * s);
      Art.rr(ctx, g1 + 4 * s, -47 * s, 12 * s, 5 * s, 2 * s, pal.accent, pal.contour, 1.2 * s);
      Art.line(ctx, g1 + 11 * s, -26 * s, g1 + 30 * s, -40 * s - Math.sin(t * 6) * 6 * s, '#8A6A4A', 2.6 * s);
      /* gladiateur 2 (droite) */
      const g2 = 40 * s + feinte * .4;
      ctx.fillStyle = '#7EE0FF';
      Art.rr(ctx, g2, -34 * s, 11 * s, 34 * s, 3 * s, '#7EE0FF', pal.contour, 1.8 * s);
      Art.circ(ctx, g2 + 5 * s, -40 * s, 6 * s, '#7EE0FF', pal.contour, 1.8 * s);
      Art.rr(ctx, g2 - 1 * s, -47 * s, 12 * s, 5 * s, 2 * s, pal.accent, pal.contour, 1.2 * s);
      Art.line(ctx, g2, -26 * s, g2 - 20 * s, -40 * s + Math.sin(t * 6) * 6 * s, '#8A6A4A', 2.6 * s);
      /* étincelle des lames */
      const cx = (g1 + g2) / 2 + 5 * s;
      Art.star(ctx, cx, -44 * s, 7 * s, t * 8, '#FFE14D', null);
      /* le lion arbitre — assis, il attend la pause déjeuner */
      ctx.fillStyle = '#E8A25A';
      Art.ell(ctx, cx, -16 * s, 20 * s, 12 * s, '#E8A25A', '#B87A3A', 2 * s);
      Art.circ(ctx, cx + 16 * s, -26 * s, 9 * s, '#E8A25A', '#B87A3A', 1.8 * s);
      for (const a of [-1, 0, 1]) Art.poly(ctx, [[(cx + 16 + a * 5) * s, -34 * s], [(cx + 17 + a * 4) * s, -40 * s], [(cx + 12 + a * 4) * s, -33 * s]], '#E8A25A', '#B87A3A', 1.2 * s);
      /* panneau PAUSE (tenu par le lion) */
      GagFig.panneau(ctx, cx + 34 * s, -18 * s, s, T('PAUSE'), pal);
      /* foule (points) */
      for (let i = 0; i < 14; i++) {
        const fx = (i * 19 - 130) * s;
        Art.circ(ctx, fx, -58 * s, 2.6 * s, U.hexA(pal.contour, .75), null);
      }
    },
    /* 2. LE VÉSUVE — éruption + petites toges qui fuient */
    (ctx, pal, s, t) => {
      /* volcan */
      ctx.fillStyle = pal.loin1;
      ctx.beginPath(); ctx.moveTo(-110 * s, 0); ctx.lineTo(-16 * s, -96 * s); ctx.lineTo(70 * s, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.2 * s; ctx.stroke();
      /* panache */
      const pan = (t * 12) % 40;
      for (let i = 0; i < 4; i++) {
        const py = -100 * s - i * 22 * s - pan * .4;
        Art.circ(ctx, (-16 + Math.sin(t * 2 + i) * 16) * s, py, (12 + i * 7) * s, U.hexA('#B9B0A0', .5 - i * .09), null);
      }
      Art.circ(ctx, -16 * s, -96 * s, 10 * s, '#FF5A3C', null);
      /* coulée */
      const g = ctx.createLinearGradient(-16 * s, -92 * s, 8 * s, 0);
      g.addColorStop(0, '#FF5A3C'); g.addColorStop(1, 'rgba(255,90,60,0.1)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-22 * s, -92 * s); ctx.lineTo(-10 * s, -92 * s); ctx.lineTo(6 * s, 0); ctx.lineTo(-14 * s, 0); ctx.closePath(); ctx.fill();
      /* toges en fuite (vers la gauche, normalement) */
      for (const ox of [64, 92, 116]) {
        const fx = ox * s - (t * 30 % 28) * s;
        ctx.fillStyle = '#FFF6E3';
        Art.rr(ctx, fx, -18 * s, 8 * s, 18 * s, 2 * s, '#FFF6E3', pal.contour, 1.4 * s);
        Art.circ(ctx, fx + 4 * s, -22 * s, 4.6 * s, '#FFF6E3', pal.contour, 1.4 * s);
        /* jambes qui pédalent */
        ctx.strokeStyle = pal.contour; ctx.lineWidth = 2 * s;
        const ph = t * 14 + ox;
        ctx.beginPath(); ctx.moveTo(fx + 2 * s, -2 * s); ctx.lineTo(fx + (Math.sin(ph) * 6 - 2) * s, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx + 6 * s, -2 * s); ctx.lineTo(fx + (Math.sin(ph + Math.PI) * 6 + 6) * s, 0); ctx.stroke();
      }
    },
  ],

  moyenage: [
    /* 1. LA CATAPULTE À VACHES (tirs de suppression mutuelle du donjon) */
    (ctx, pal, s, t) => {
      /* château cible */
      ctx.fillStyle = pal.mi1;
      Art.rr(ctx, 90 * s, -78 * s, 90 * s, 78 * s, 4 * s, pal.mi1, pal.contour, 2.2 * s);
      for (let i = 0; i < 3; i++) Art.rr(ctx, (96 + i * 30) * s, -92 * s, 16 * s, 18 * s, 2 * s, pal.mi1, pal.contour, 2 * s);
      /* catapulte */
      ctx.strokeStyle = '#8A6A4A'; ctx.lineWidth = 5 * s;
      Art.rr(ctx, -96 * s, -14 * s, 76 * s, 14 * s, 3 * s, '#8A6A4A', pal.contour, 2 * s);
      const ang = -.5 + Math.sin(t * 2.4) * .5;
      ctx.save();
      ctx.translate(-58 * s, -14 * s);
      ctx.rotate(ang);
      ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 6 * s;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70 * s, 0); ctx.stroke();
      Art.rr(ctx, 62 * s, -8 * s, 16 * s, 10 * s, 2 * s, '#8A6A4A', pal.contour, 1.6 * s);
      ctx.restore();
      /* la vache en vol balistique */
      const k = (t * .5) % 1;
      const vx = -40 * s + k * 150 * s;
      const vy = -60 * s - Math.sin(k * Math.PI) * 110 * s;
      GagFig.vache(ctx, vx, vy, .9 * s, '#FFF6E3', pal.contour, true, t);
      /* moo distinctif */
      if (k > .45 && k < .6) Art.txt(ctx, T('meuh !'), vx, vy - 34 * s, { police: F_UI, gras: true, size: 15, fill: '#FFFFFF', lw: 3 * s, contour: '#241D33', s });
      /* servants qui rechargent (une autre vache attend, peu motivée) */
      GagFig.vache(ctx, -120 * s, 0, .9 * s, '#FFF6E3', pal.contour, false, t);
    },
    /* 2. LA PRINCESSE PROMÈNE SON DRAGON */
    (ctx, pal, s, t) => {
      /* princesse */
      ctx.fillStyle = '#FFB8D9';
      Art.rr(ctx, -120 * s, -40 * s, 12 * s, 40 * s, 4 * s, '#FFB8D9', pal.contour, 1.8 * s);
      Art.circ(ctx, -114 * s, -46 * s, 7 * s, '#FFB8D9', pal.contour, 1.8 * s);
      Art.poly(ctx, [[-118 * s, -50 * s], [-122 * s, -58 * s], [-110 * s, -54 * s]], '#FFD23F', pal.contour, 1.2 * s);
      /* laisse */
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 2 * s;
      const tang = Math.sin(t * 3) * .1;
      ctx.beginPath(); ctx.moveTo(-108 * s, -36 * s);
      ctx.quadraticCurveTo(-70 * s, (-60 + tang * 40) * s, -26 * s, -70 * s); ctx.stroke();
      /* dragon de compagnie — recueil : crache un petit cœur */
      ctx.save();
      ctx.translate(-26 * s, -14 * s);
      const d = Math.sin(t * 2.6) * 4 * s;
      ctx.translate(0, d);
      ctx.fillStyle = '#9BE86A';
      ctx.beginPath(); ctx.moveTo(-40 * s, 0); ctx.lineTo(-34 * s, -34 * s); ctx.lineTo(-6 * s, -40 * s);
      ctx.lineTo(14 * s, -30 * s); ctx.lineTo(30 * s, -34 * s); ctx.lineTo(26 * s, -18 * s);
      ctx.lineTo(34 * s, -6 * s); ctx.lineTo(24 * s, 0); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.2 * s; ctx.stroke();
      /* aile membrane */
      ctx.fillStyle = 'rgba(155,232,106,0.6)';
      ctx.beginPath(); ctx.moveTo(-8 * s, -32 * s); ctx.quadraticCurveTo(6 * s, -58 * s, 28 * s, -30 * s); ctx.closePath(); ctx.fill();
      Art.eye(ctx, 24 * s, -30 * s, 3 * s, { vx: -.3 });
      /* petit feu… affectueux */
      const fx = 44 * s + Math.sin(t * 4) * 6 * s, fy = -40 * s - Math.abs(Math.sin(t * 4)) * 10 * s;
      Art.poly(ctx, [[fx, fy], [fx + 5 * s, fy - 9 * s], [fx + 9 * s, fy - 3 * s], [fx + 12 * s, fy - 12 * s], [fx + 14 * s, fy - 2 * s], [fx + 18 * s, fy - 6 * s], [fx + 8 * s, fy + 4 * s]], '#FF7AD9', null);
      ctx.restore();
      /* étiquette du dressage */
      GagFig.panneau(ctx, 70 * s, -12 * s, s, T('SIT. ASSIS.'), pal);
    },
  ],

  farwest: [
    /* 1. LE GRAND COMBAT — cowboys et indiens se poursuivent à cheval */
    (ctx, pal, s, t) => {
      /* poussière du déluge */
      for (let i = 0; i < 3; i++) {
        const px = (150 - ((t * 60 + i * 60) % 260)) * s;
        Art.circ(ctx, px, -8 * s, (12 + i * 5) * s, U.hexA(pal.tache, .35), null);
      }
      /* deux cowboys */
      GagFig.cheval(ctx, -80 * s, 0, 1.05 * s, '#B8865A', pal.contour, t);
      ctx.fillStyle = '#FF9E6B'; /* cow-boy 1 : chapeau + pistol */
      Art.rr(ctx, -88 * s, -46 * s, 10 * s, 22 * s, 3 * s, '#FF9E6B', pal.contour, 1.6 * s);
      Art.circ(ctx, -83 * s, -52 * s, 5 * s, '#FF9E6B', pal.contour, 1.4 * s);
      Art.rr(ctx, -90 * s, -58 * s, 14 * s, 4 * s, 2 * s, '#8A6A4A', pal.contour, 1.2 * s);
      const bang = Math.sin(t * 8) > .6;
      if (bang) Art.star(ctx, -66 * s, -44 * s, 6 * s, t * 8, '#FFE14D', null);
      GagFig.cheval(ctx, 40 * s, 0, .95 * s, '#D8A96C', pal.contour, t + 1);
      /* cow-boy 2 avec lasso au-dessus de la tête */
      Art.rr(ctx, 32 * s, -44 * s, 10 * s, 22 * s, 3 * s, '#FFB84D', pal.contour, 1.6 * s);
      Art.circ(ctx, 37 * s, -50 * s, 5 * s, '#FFB84D', pal.contour, 1.4 * s);
      Art.rr(ctx, 34 * s, -56 * s, 14 * s, 4 * s, 2 * s, '#8A6A4A', pal.contour, 1.2 * s);
      ctx.strokeStyle = '#E8DCC8'; ctx.lineWidth = 1.8 * s;
      ctx.beginPath(); ctx.arc(37 * s, -66 * s, 8 * s, 0, 7); ctx.stroke();
      /* deux indiens (plumes, arcs décochés) */
      GagFig.cheval(ctx, -180 * s, 0, 1 * s, '#C89BFF', pal.contour, t + .5);
      ctx.fillStyle = '#9B7EFF';
      Art.rr(ctx, -188 * s, -44 * s, 10 * s, 22 * s, 3 * s, '#9B7EFF', pal.contour, 1.6 * s);
      Art.circ(ctx, -183 * s, -50 * s, 5 * s, '#9B7EFF', pal.contour, 1.4 * s);
      for (const [px2, py2] of [[-186, -60], [-180, -61]]) {
        Art.poly(ctx, [[px2 * s, py2 * s], [(px2 + 2) * s, (py2 - 10) * s], [(px2 + 5) * s, (py2 - 1) * s]], '#FF5E7E', pal.contour, 1 * s);
      }
      /* flèches en l'air */
      for (let i = 0; i < 2; i++) {
        const ax = (-150 + ((t * 90 + i * 70) % 220)) * s;
        const ay = (-70 - i * 26) * s + Math.sin(t * 5 + i) * 5 * s;
        Art.line(ctx, ax, ay, ax + 18 * s, ay + 4 * s, '#8A6A4A', 2 * s);
        Art.poly(ctx, [[ax + 18 * s, ay + 4 * s], [ax + 24 * s, ay + 2 * s], [ax + 19 * s, ay + 7 * s]], pal.contour, null, .8 * s);
      }
    },
    /* 2. ENLÈVEMENT DE VACHES — le classique intersidéral */
    (ctx, pal, s, t) => {
      GagFig.ovni(ctx, -20 * s, -150 * s, 1.15 * s, t, 86 * s);
      /* la victime aspire doucement, pattes ballantes */
      const monte = Math.sin(t * 1.4) * 8 * s;
      GagFig.vache(ctx, -20 * s, -80 * s + monte, 1.05 * s, '#FFF6E3', pal.contour, true, t);
      /* meuh de détresse */
      const mm = (t % 2) < 1;
      if (mm) Art.txt(ctx, T('MEUH !'), -20 * s, -118 * s, { police: F_LOGO, size: 18, fill: '#FFFFFF', lw: 3.6 * s, contour: '#241D33', s });
      /* le troupeau indifférent */
      GagFig.vache(ctx, 90 * s, 0, .95 * s, '#FFF6E3', pal.contour, false, t);
      GagFig.vache(ctx, 150 * s, 0, .8 * s, pal.brume, pal.contour, false, t + 2);
      GagFig.vache(ctx, 190 * s, 0, .7 * s, '#FFF6E3', pal.contour, false, t + 4);
    },
  ],

  usines: [
    /* 1. GRÈVE DES ROBOTS — la pause sirène est non négociable */
    (ctx, pal, s, t) => {
      const robot = (x, ech, panneauTxt, couleur) => {
        ctx.save(); ctx.translate(x, 0); ctx.scale(ech, ech);
        Art.rr(ctx, -12, -34, 24, 20, 4, couleur, pal.contour, 2);
        Art.rr(ctx, -9, -46, 18, 12, 4, couleur, pal.contour, 2);
        Art.circ(ctx, -3, -40, 2.6, '#FF5E7E', null);
        Art.circ(ctx, 4, -40, 2.6, '#FF5E7E', null);
        Art.rr(ctx, -14, -14, 28, 14, 3, U.shade(couleur, -.15), pal.contour, 2);
        ctx.strokeStyle = pal.contour; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-10, 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10, 8); ctx.stroke();
        /* bras levé : tient le panneau */
        ctx.beginPath(); ctx.moveTo(-12, -30); ctx.lineTo(-26, -52); ctx.stroke();
        if (panneauTxt) GagFig.panneau(ctx, -30, -60, 1, panneauTxt, pal);
        ctx.restore();
      };
      const bob = Math.sin(t * 2) * 3 * s;
      robot(-90 * s + bob, 1.1 * s, T('PAUSE SIRÈNE'), '#B8C4D8');
      robot(0, 1 * s + bob * .5, T('RÉPARATION'), '#FF9E6B');
      /* le petit robot fondeur d'huile, seul à travailler */
      ctx.save(); ctx.translate(110 * s, 0); ctx.scale(.85 * s, .85 * s);
      Art.rr(ctx, -10, -30, 20, 17, 4, '#9BE86A', pal.contour, 2);
      Art.rr(ctx, -7, -40, 14, 10, 4, '#9BE86A', pal.contour, 2);
      Art.eye(ctx, 0, -35, 2.4, { vx: .3 });
      Art.rr(ctx, -11, -13, 22, 13, 3, '#7AB84A', pal.contour, 2);
      /* canette d'huile 20W-50 */
      Art.rr(ctx, 12, -26, 8, 12, 2, '#FFD23F', pal.contour, 1.2);
      ctx.restore();
    },
    /* 2. LA ROUE ÉCHAPPÉE — le contremaître court après (référence au char) */
    (ctx, pal, s, t) => {
      /* roue qui file (roulement + floppé) */
      const rx = (t * 120) % 300;
      const wx = -150 * s + rx * s * .9;
      ctx.save(); ctx.translate(wx, -16 * s);
      ctx.rotate(t * 8);
      Art.circ(ctx, 0, 0, 15 * s, '#8A6A4A', pal.contour, 2.4 * s);
      Art.circ(ctx, 0, 0, 5 * s, pal.contour, null);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        Art.line(ctx, Math.cos(a) * 5 * s, Math.sin(a) * 5 * s, Math.cos(a) * 14 * s, Math.sin(a) * 14 * s, pal.contour, 2 * s);
      }
      ctx.restore();
      /* traces de dérapage */
      ctx.strokeStyle = U.hexA(pal.contour, .4); ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(-150 * s, -3 * s); ctx.lineTo(-60 * s, -6 * s); ctx.stroke();
      /* contremaître (casquette + sifflet) qui poursuit */
      const cx2 = wx - 60 * s;
      ctx.fillStyle = '#7EE0FF';
      Art.rr(ctx, cx2, -30 * s, 10 * s, 30 * s, 3 * s, '#7EE0FF', pal.contour, 1.6 * s);
      Art.circ(ctx, cx2 + 5 * s, -36 * s, 6 * s, '#7EE0FF', pal.contour, 1.6 * s);
      Art.rr(ctx, cx2 - 1 * s, -41 * s, 12 * s, 4 * s, 2 * s, '#241D33', pal.contour, 1 * s);
      const ph = t * 16;
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.moveTo(cx2 + 2 * s, -2 * s); ctx.lineTo(cx2 + (Math.sin(ph) * 8 - 2) * s, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx2 + 8 * s, -2 * s); ctx.lineTo(cx2 + (Math.sin(ph + Math.PI) * 8 + 8) * s, 0); ctx.stroke();
      /* geston */
      Art.txt(ctx, T('REVIENS !'), cx2, -52 * s, { police: F_UI, gras: true, size: 15, fill: '#FFFFFF', lw: 3 * s, contour: '#241D33', s });
    },
  ],

  neon: [
    /* 1. BATTLE DE CASHES — deux walkmans se défient, éclairs entre */
    (ctx, pal, s, t) => {
      const cassette = (x, miroir, couleur) => {
        ctx.save(); ctx.translate(x, -30 * s); if (miroir) ctx.scale(-1, 1);
        Art.rr(ctx, -34 * s, -20 * s, 68 * s, 40 * s, 5 * s, couleur, pal.contour, 2.4 * s);
        Art.rr(ctx, -24 * s, -12 * s, 48 * s, 24 * s, 3 * s, '#241D33', null);
        Art.circ(ctx, -12 * s, 0, 6 * s, '#FFF6E3', null);
        Art.circ(ctx, 12 * s, 0, 6 * s, '#FFF6E3', null);
        /* bandes spectrales fictives */
        for (let i = 0; i < 5; i++) Art.line(ctx, (-20 + i * 2) * s, -8 * s, (-20 + i * 2) * s, 8 * s, '#4DE1A0', 1.2 * s);
        ctx.restore();
      };
      cassette(-90 * s, true, '#FF5E7E');
      cassette(90 * s, false, '#5EB1FF');
      /* éclair entre les deux */
      const zig = Math.sin(t * 10) * 4 * s;
      ctx.strokeStyle = '#FFE14D'; ctx.lineWidth = 3 * s; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-58 * s, -30 * s + zig);
      ctx.lineTo(-20 * s, -40 * s - zig); ctx.lineTo(-14 * s, -24 * s + zig);
      ctx.lineTo(20 * s, -38 * s - zig); ctx.lineTo(58 * s, -28 * s + zig);
      ctx.stroke();
      Art.glow(ctx, 0, -32 * s, 70 * s, '#FFE14D', .25);
      /* boum du beat */
      const r = 6 + Math.abs(Math.sin(t * 6)) * 8;
      Art.circ(ctx, 0, -30 * s, r * s, 'rgba(255,225,77,0.25)', null);
      /* public gomme (ombres qui dansent) */
      for (let i = 0; i < 5; i++) {
        const dx = (-80 + i * 40) * s;
        const dz = Math.sin(t * 6 + i) * 6 * s;
        Art.ell(ctx, dx, -8 * s + dz * .3, 6 * s, 12 * s, U.hexA(pal.contour, .6), null);
      }
    },
    /* 2. OVNI BOÎTE DE NUIT — boule à facettes + lasers */
    (ctx, pal, s, t) => {
      GagFig.ovni(ctx, 0, -140 * s, 1.2 * s, t, 0);
      /* boule à facettes suspendue */
      const bal = Math.sin(t * 1.8) * 10 * s;
      Art.line(ctx, 0, -128 * s, bal, -100 * s, '#B8C4D8', 2 * s);
      ctx.save(); ctx.translate(bal, -96 * s);
      Art.circ(ctx, 0, 0, 16 * s, '#B8C4D8', pal.contour, 2 * s);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + t;
        Art.circ(ctx, Math.cos(a) * 10 * s, Math.sin(a) * 10 * s, 2.2 * s, 'rgba(255,255,255,0.9)', null);
      }
      ctx.restore();
      /* rayons lasers qui balayent */
      const cols = ['#FF5E7E', '#4DE1A0', '#5EB1FF', '#FFD23F'];
      for (let i = 0; i < 4; i++) {
        const a = t * (1.5 + i * .3) + i;
        const lx = Math.cos(a) * 150 * s, ly = -60 * s + Math.sin(a) * 40 * s;
        ctx.strokeStyle = U.hexA(cols[i], .5); ctx.lineWidth = 2.4 * s;
        ctx.beginPath(); ctx.moveTo(bal, -96 * s); ctx.lineTo(lx, ly); ctx.stroke();
      }
      /* danseurs (punctiformes, ambiance) */
      for (let i = 0; i < 4; i++) {
        const dx = (-90 + i * 60) * s;
        const dz = Math.abs(Math.sin(t * 5 + i * 1.3)) * 10 * s;
        Art.ell(ctx, dx, -16 * s, 5 * s, 16 * s - dz * .4, U.hexA(cols[i % 4], .5), null);
      }
    },
  ],

  ville: [
    /* 1. LE PIGEON À LA BAGUETTE (et son béret, évidemment) */
    (ctx, pal, s, t) => {
      const pigeon = (x, ech, avecBaguette) => {
        ctx.save(); ctx.translate(x, 0); ctx.scale(ech, ech);
        const bob = Math.sin(t * 3 + x) * 2;
        ctx.fillStyle = '#B8C4D8';
        ctx.beginPath(); ctx.ellipse(0, -14 + bob, 16, 11, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = pal.contour; ctx.lineWidth = 1.6; ctx.stroke();
        Art.circ(ctx, 12, -24 + bob, 6.4, '#B8C4D8', pal.contour, 1.6);
        /* béret */
        Art.ell(ctx, 10, -29 + bob, 7, 3.4, '#241D33', null);
        /* œil + bec */
        Art.eye(ctx, 14, -25 + bob, 1.8, { vx: -.3 });
        Art.poly(ctx, [[18, -24 + bob], [24, -22 + bob], [18, -21 + bob]], '#FF9E6B', pal.contour, 1);
        /* pattes */
        ctx.strokeStyle = '#FF9E6B'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-2, -4 + bob); ctx.lineTo(-4, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, -4 + bob); ctx.lineTo(6, 0); ctx.stroke();
        /* baguette sous l'aile */
        if (avecBaguette) {
          ctx.save(); ctx.translate(-4, -18 + bob); ctx.rotate(-.6);
          Art.rr(ctx, -16, -3, 34, 6, 3, '#E8C99A', '#B8936A', 1.4);
          ctx.restore();
        }
        ctx.restore();
      };
      pigeon(-60 * s, 1.1 * s, true);
      pigeon(20 * s, .9 * s, true);
      pigeon(80 * s, .8 * s, false);
      /* miettes */
      for (let i = 0; i < 5; i++) Art.circ(ctx, (-30 + i * 16) * s, -2 * s, 1.8 * s, '#E8C99A', null);
      /* banc parisien */
      Art.rr(ctx, 130 * s, -20 * s, 60 * s, 6 * s, 3 * s, '#8A6A4A', pal.contour, 1.8 * s);
      Art.rr(ctx, 134 * s, -14 * s, 5 * s, 14 * s, 2 * s, '#6A4A2A', null);
      Art.rr(ctx, 182 * s, -14 * s, 5 * s, 14 * s, 2 * s, '#6A4A2A', null);
    },
    /* 2. TROUPEAU DE TROTTINETTES SAUVAGES (elles n'attendent plus personne) */
    (ctx, pal, s, t) => {
      const trott = (x, ech, teinte, ph) => {
        ctx.save(); ctx.translate(x, 0); ctx.scale(ech, ech);
        const hop = Math.abs(Math.sin(t * 7 + ph)) * 7;
        ctx.translate(0, -hop);
        /* plateau */
        Art.rr(ctx, -22, -12, 44, 5, 2.4, teinte, pal.contour, 1.6);
        /* guidon */
        ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(16, -10); ctx.lineTo(20, -30); ctx.stroke();
        Art.rr(ctx, 15, -33, 12, 3, 1.4, teinte, null);
        /* roues */
        Art.circ(ctx, -14, -4, 5, '#241D33', pal.contour, 1.4);
        Art.circ(ctx, 14, -4, 5, '#241D33', pal.contour, 1.4);
        ctx.restore();
      };
      const cols = ['#FF5E7E', '#FFD23F', '#4DE1A0', '#5EB1FF'];
      for (let i = 0; i < 5; i++) {
        const gx = (-160 + i * 78) * s;
        trott(gx, (1 - i * .09) * s, cols[i % 4], i * 1.7);
      }
      /* poussière du troupeau */
      for (let i = 0; i < 3; i++) Art.circ(ctx, (170 - i * 34) * s, -8 * s, (8 + i * 4) * s, U.hexA(pal.tache, .3), null);
      /* panneau du parc à trottinettes */
      GagFig.panneau(ctx, -170 * s, -14 * s, s, T('PARC SAUVAGE'), pal);
    },
  ],

  cyberpunk: [
    /* 1. LIVRAISON PAR DRONE — pizza chaude, chat clandestin dessus */
    (ctx, pal, s, t) => {
      ctx.save(); ctx.translate(0, -130 * s + Math.sin(t * 2.2) * 8 * s);
      /* drone porteur */
      Art.rr(ctx, -34 * s, -10 * s, 68 * s, 16 * s, 5 * s, '#B8C4D8', pal.contour, 2.2 * s);
      for (const dx of [-26, -9, 9, 26]) {
        /* hélices tournantes */
        const a = t * 30 + dx;
        Art.circ(ctx, dx * s, -16 * s, 3 * s, '#241D33', null);
        ctx.strokeStyle = 'rgba(200,220,255,0.8)'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(dx * s - 9 * s, -16 * s + Math.sin(a) * 3 * s); ctx.lineTo(dx * s + 9 * s, -16 * s - Math.sin(a) * 3 * s); ctx.stroke();
      }
      /* voyant */
      const blink = (t * 4 | 0) & 1;
      Art.circ(ctx, 0, -4 * s, 3 * s, blink ? '#FF5E7E' : '#5E6E8E', null);
      /* câbles + boîte pizza */
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.moveTo(-16 * s, 6 * s); ctx.lineTo(-14 * s, 30 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16 * s, 6 * s); ctx.lineTo(14 * s, 30 * s); ctx.stroke();
      Art.rr(ctx, -20 * s, 30 * s, 40 * s, 12 * s, 3 * s, '#FFB84D', pal.contour, 1.8 * s);
      Art.txt(ctx, T('PIZZA'), 0, 37 * s, { size: 8, fill: '#241D33', gras: true, s: 1, lw: 0 });
      ctx.restore();
      /* le chat clandestin sur la boîte */
      ctx.save(); ctx.translate(0, -92 * s + Math.sin(t * 2.2) * 8 * s);
      ctx.fillStyle = '#241D33';
      Art.ell(ctx, 0, 0, 12 * s, 7 * s, '#241D33', null);
      Art.circ(ctx, 10 * s, -5 * s, 5 * s, '#241D33', null);
      Art.poly(ctx, [[6 * s, -8 * s], [5 * s, -12 * s], [9 * s, -8 * s]], '#241D33', null);
      /* queue qui pend */
      ctx.strokeStyle = '#241D33'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.quadraticCurveTo(-18 * s, 6 * s, -14 * s + Math.sin(t * 4) * 4 * s, 12 * s); ctx.stroke();
      /* yeux lasers (le chat surveille) */
      Art.eye(ctx, 11 * s, -6 * s, 1.4 * s, { vx: .3 });
      ctx.restore();
    },
    /* 2. CHAT HACKER — clavier géant + pluie de code */
    (ctx, pal, s, t) => {
      /* pluie de glyphes */
      const glyphs = '01アカサタナハマヤラワ';
      for (let i = 0; i < 14; i++) {
        const gx2 = ((i * 37) % 190 - 95) * s;
        const gy = ((t * 40 + i * 53) % 200) * s;
        ctx.fillStyle = 'rgba(77,225,160,' + (.5 - gy / 480).toFixed(2) + ')';
        Art.txt(ctx, glyphs[i % glyphs.length], gx2, -160 * s + gy, { police: F_UI, gras: true, size: 11, fill: 'rgba(77,225,160,0.45)', s, lw: 0 });
      }
      /* clavier géant incliné */
      ctx.save();
      ctx.translate(0, -46 * s); ctx.rotate(-.08);
      Art.rr(ctx, -80 * s, 0, 160 * s, 34 * s, 6 * s, '#241D33', '#4DE1A0', 2 * s);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) {
        const on = ((t * 6 + r + c) | 0) & 1;
        Art.rr(ctx, (-74 + c * 12.6) * s, (5 + r * 10) * s, 10 * s, 7 * s, 2 * s, on ? '#4DE1A0' : '#3A3450', null);
      }
      ctx.restore();
      /* le chat : assis, deux pattes sur les touches */
      ctx.save(); ctx.translate(0, -12 * s);
      ctx.fillStyle = '#4DE1A0';
      Art.ell(ctx, 0, -34 * s, 26 * s, 22 * s, '#4DE1A0', '#1E7A4A', 2.4 * s);
      Art.circ(ctx, 26 * s, -52 * s, 13 * s, '#4DE1A0', '#1E7A4A', 2.2 * s);
      Art.poly(ctx, [[20 * s, -60 * s], [18 * s, -70 * s], [27 * s, -61 * s]], '#4DE1A0', '#1E7A4A', 1.4 * s);
      Art.poly(ctx, [[32 * s, -60 * s], [34 * s, -70 * s], [37 * s, -61 * s]], '#4DE1A0', '#1E7A4A', 1.4 * s);
      /* lunettes de hacker */
      Art.circ(ctx, 21 * s, -52 * s, 4.4 * s, 'rgba(200,220,255,0.35)', '#241D33', 1.2 * s);
      Art.circ(ctx, 31 * s, -52 * s, 4.4 * s, 'rgba(200,220,255,0.35)', '#241D33', 1.2 * s);
      Art.line(ctx, 25 * s, -52 * s, 27 * s, -52 * s, '#241D33', 1.2 * s);
      /* pattes frénétiques */
      const fr = Math.sin(t * 20) * 4 * s;
      Art.rr(ctx, (12 + fr) * s, -22 * s, 16 * s, 5 * s, 2 * s, '#4DE1A0', '#1E7A4A', 1.2 * s);
      Art.rr(ctx, (-26 + fr) * s, -22 * s, 16 * s, 5 * s, 2 * s, '#4DE1A0', '#1E7A4A', 1.2 * s);
      ctx.restore();
    },
  ],

  magique: [
    /* 1. RODÉO DE LICORNE — le chevalier ne tiendra pas 8 secondes */
    (ctx, pal, s, t) => {
      /* licorne qui ruer */
      const ang = Math.sin(t * 5) * .35;
      ctx.save(); ctx.translate(-20 * s, -60 * s); ctx.rotate(ang);
      /* corps */
      ctx.fillStyle = '#FFF0F8';
      ctx.beginPath(); ctx.moveTo(-42 * s, 0); ctx.lineTo(-38 * s, -26 * s); ctx.lineTo(-16 * s, -34 * s);
      ctx.lineTo(6 * s, -30 * s); ctx.lineTo(22 * s, -26 * s); ctx.lineTo(34 * s, -30 * s); ctx.lineTo(30 * s, -16 * s);
      ctx.lineTo(38 * s, -8 * s); ctx.lineTo(30 * s, 0); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.4 * s; ctx.stroke();
      /* crinière arc-en-ciel */
      const cols = PAL_LICORNE.criniere;
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = cols[i]; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo((-14 + i * 8) * s, -30 * s);
        ctx.quadraticCurveTo((-22 + i * 8) * s, -44 * s, (-30 + i * 8) * s, -36 * s); ctx.stroke();
      }
      /* tête + corne + œil déterminé */
      Art.circ(ctx, 38 * s, -34 * s, 11 * s, '#FFF0F8', pal.contour, 2 * s);
      Art.poly(ctx, [[42 * s, -42 * s], [46 * s, -56 * s], [50 * s, -40 * s]], '#FFD23F', '#B8860B', 1.2 * s);
      Art.eye(ctx, 38 * s, -36 * s, 2.4 * s, { vx: -.3 });
      /* pattes ruant */
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
      for (const [px2, av] of [[-32, 0], [-22, 1], [18, 1], [28, 0]]) {
        const ru = av ? Math.sin(t * 5 + px2) * 16 : 0;
        ctx.beginPath(); ctx.moveTo(px2 * s, 0); ctx.lineTo((px2 + ru * .6) * s, (av ? 22 : 0) * s); ctx.stroke();
      }
      /* le chevalier accroché : une main sur la corne */
      ctx.save();
      ctx.translate(30 * s, -34 * s);
      const tilt = Math.sin(t * 5 + 1) * .3;
      ctx.rotate(tilt);
      ctx.fillStyle = '#C89BFF';
      Art.rr(ctx, -8 * s, -22 * s, 12 * s, 22 * s, 3 * s, '#C89BFF', pal.contour, 1.6 * s);
      Art.circ(ctx, -2 * s, -27 * s, 6 * s, '#C89BFF', pal.contour, 1.6 * s);
      Art.rr(ctx, -8 * s, -31 * s, 14 * s, 5 * s, 2 * s, pal.accent, pal.contour, 1.2 * s);
      /* une botte envolée */
      ctx.restore();
      const bx = Math.sin(t * 3) * 30 * s;
      Art.rr(ctx, (70 + bx) * s, -70 * s, 8 * s, 12 * s, 3 * s, '#FFB84D', pal.contour, 1.2 * s);
      /* poussière + arc-en-ciel de trajectoire */
      for (let i = 0; i < 3; i++) Art.circ(ctx, (-70 - i * 18) * s, -6 * s, (7 + i * 4) * s, U.hexA('#FFFFFF', .35), null);
      ctx.strokeStyle = 'rgba(200,155,255,0.5)'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(-90 * s, -20 * s); ctx.quadraticCurveTo(-40 * s, -80 * s, -20 * s, -60 * s); ctx.stroke();
      ctx.restore();
    },
    /* 2. LE MAGICIEN A RATÉ SON SORT — le lapin déborde du chapeau */
    (ctx, pal, s, t) => {
      /* magicien (robe étoilée) */
      ctx.fillStyle = '#8F5DDE';
      ctx.beginPath(); ctx.moveTo(-24 * s, 0); ctx.lineTo(-14 * s, -44 * s); ctx.lineTo(6 * s, -44 * s); ctx.lineTo(16 * s, 0); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = pal.contour; ctx.lineWidth = 2 * s; ctx.stroke();
      Art.circ(ctx, -4 * s, -50 * s, 7 * s, '#FFF6E3', pal.contour, 1.8 * s);
      Art.poly(ctx, [[-14 * s, -52 * s], [-4 * s, -72 * s], [6 * s, -54 * s]], '#8F5DDE', pal.contour, 1.8 * s);
      Art.circ(ctx, -6 * s, -50 * s, 1.2 * s, '#241D33', null);
      /* étoiles de la robe */
      for (const [sx, sy] of [[-14, -30], [0, -22], [8, -34]]) Art.star(ctx, sx * s, sy * s, 3.4 * s, t, '#FFD23F', null);
      /* baguette + étincelles ratées */
      Art.line(ctx, 6 * s, -46 * s, 34 * s, -66 * s, '#8A6A4A', 3 * s);
      Art.star(ctx, 34 * s, -66 * s, 6 * s, t * 9, '#FFE14D', null);
      /* le chapeau + le lapin GÉANT qui en sort (raté, mais alors…) */
      const gonfle = 1 + Math.sin(t * 2.2) * .12;
      ctx.save();
      ctx.translate(96 * s, 0);
      /* chapeau */
      Art.rr(ctx, -26 * s, -22 * s, 52 * s, 22 * s, 4 * s, '#241D33', pal.contour, 2 * s);
      Art.rr(ctx, -14 * s, -30 * s, 28 * s, 10 * s, 4 * s, '#241D33', pal.contour, 2 * s);
      /* lapin débordant */
      ctx.scale(1, gonfle);
      ctx.fillStyle = '#FFF6E3';
      Art.ell(ctx, 0, -46 * s, 30 * s, 22 * s, '#FFF6E3', pal.contour, 2.2 * s);
      Art.circ(ctx, 22 * s, -66 * s, 10 * s, '#FFF6E3', pal.contour, 2 * s);
      Art.ell(ctx, 22 * s, -66 * s, 4 * s, 9 * s, '#FFF6E3', null);
      Art.eye(ctx, 24 * s, -67 * s, 1.8 * s, { vx: .3 });
      /* pattes de lapin ballantes */
      ctx.strokeStyle = pal.contour; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16 * s, -30 * s); ctx.lineTo(-24 * s, -14 * s + Math.sin(t * 4) * 5 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16 * s, -30 * s); ctx.lineTo(24 * s, -14 * s - Math.sin(t * 4) * 5 * s); ctx.stroke();
      /* oreilles qui dépassent VRAIMENT */
      for (const s2 of [-1, 1]) {
        ctx.fillStyle = '#FFF6E3';
        Art.rr(ctx, (14 + s2 * 6) * s, -104 * s, 8 * s, 34 * s, 4 * s, '#FFF6E3', pal.contour, 1.6 * s);
      }
      ctx.restore();
      /* éclats de sort raté */
      for (let i = 0; i < 4; i++) {
        const a = t * 3 + i * 1.6;
        Art.star(ctx, (60 + Math.cos(a) * 30) * s, (-80 + Math.sin(a) * 20) * s, 4 * s, a, '#FF7AD9', null);
      }
    },
  ],

  /* =====================================================================
     v1.11 — GAGS NOCTURNES EXCLUSIFS : quand la nuit tombe (nuit > 0,5),
     le LOINTAIN ne montre plus les scènes de jour mais des scènes DE NUIT :
     les raptors au coin du feu, les momies en pyjama-party, les loups-garous
     aux cartes, le saloon des fantômes, la LIVRAISON DE NUIT par
     chauves-souris, le CONVOI D'OVNIS (ils sont plus nombreux, la nuit)…
     Les scènes partagées (nuitPartage) tournent dans toutes les époques ;
     la sélection A/B reste la même (alternance du rang).
     ===================================================================== */
  nuit: {
    prehistoire: [
      /* LES RAPTORS AU COIN DU FEU — grillades de marshmallows, sansstress */
      (ctx, pal, s, t) => {
        /* feu de camp qui craque */
        const fl = Math.sin(t * 9) * 3 * s;
        Art.glow(ctx, 0, -14 * s, 60 * s, '#FF8A3D', .4 + Math.sin(t * 8) * .06);
        for (let i = 0; i < 3; i++) {
          const py = -10 * s - i * 9 * s - (t * 14 % 12) * .4 * s;
          Art.circ(ctx, Math.sin(t * 3 + i) * 8 * s, py, (9 - i * 2) * s, U.hexA('#FF9E4D', .5 - i * .12), null);
        }
        Art.poly(ctx, [[-14 * s, 0], [0, -26 * s - fl], [14 * s, 0]], '#FF5A3C', '#B85A20', 2 * s);
        /* trois raptors autour, chacun sa brochette */
        for (const [rx, ech] of [[-74, .8], [46, .7], [96, .55]]) {
          const R = (x, e2) => { /* petit raptor assis */
            ctx.save(); ctx.translate(x, 0); ctx.scale(e2, e2);
            ctx.fillStyle = pal.mi1;
            ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-14, -26); ctx.lineTo(4, -34);
            ctx.lineTo(16, -26); ctx.lineTo(20, 0); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = pal.contour; ctx.lineWidth = 2; ctx.stroke();
            Art.eye(ctx, 8, -30, 2.4, { vx: -.2 });
            ctx.restore();
          };
          R(rx, ech);
          /* la brochette : bâton + chamallow qui rôtit */
          const bx = rx + 30 * ech;
          Art.line(ctx, bx, -18 * ech, bx + 22 * ech, -30 * ech, '#8A6A4A', 2 * s);
          Art.circ(ctx, bx + 24 * ech, -32 * ech, 4.4 * ech, '#FFF6E3', pal.contour, 1 * s);
        }
        /* Zzz de celui qui a trop mangé */
        Art.txt(ctx, T('zzz'), -96 * s, -58 * s, { police: F_UI, gras: true, size: 14, fill: 'rgba(255,255,255,0.6)', s });
      },
    ],
    egypte: [
      /* MOMIES EN PYJAMA-PARTY — méditation de pleine lune, supervisée */
      (ctx, pal, s, t) => {
        for (const [mx, rot] of [[-60, 0], [0, 1], [60, 0]]) {
          ctx.save(); ctx.translate(mx * s, 0); ctx.rotate(Math.sin(t * 1.4 + rot) * .08);
          ctx.fillStyle = '#E8DCC8';
          Art.rr(ctx, -12 * s, -52 * s, 24 * s, 52 * s, 10 * s, '#E8DCC8', '#B8A98C', 2 * s);
          Art.circ(ctx, 0, -60 * s, 10 * s, '#E8DCC8', '#B8A98C', 2 * s);
          /* œil qui regarde la lune */
          Art.eye(ctx, 3 * s, -61 * s, 2.2 * s, { vx: .3 });
          /* bandelettes qui traînent */
          ctx.strokeStyle = '#B8A98C'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.moveTo(-12 * s, -30 * s); ctx.lineTo(-26 * s, -20 * s + Math.sin(t * 2 + rot) * 4 * s); ctx.stroke();
          ctx.restore();
        }
        /* le chat-sphinx supervise, assis sur un socle */
        Art.rr(ctx, 100 * s, -26 * s, 52 * s, 26 * s, 4 * s, pal.mi1, pal.contour, 1.8 * s);
        const q = Math.sin(t * 2.4) * 8 * s;
        ctx.strokeStyle = '#B87A3A'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(100 * s, -30 * s); ctx.quadraticCurveTo(84 * s, -38 * s, 88 * s + q, -48 * s); ctx.stroke();
        Art.ell(ctx, 118 * s, -44 * s, 20 * s, 11 * s, '#E8A25A', '#B87A3A', 1.8 * s);
        Art.rr(ctx, 132 * s, -56 * s, 12 * s, 12 * s, 4 * s, '#E8A25A', '#B87A3A', 1.4 * s);
        Art.txt(ctx, T('chut.'), 118 * s, -66 * s, { police: F_UI, gras: true, size: 11, fill: '#FFF6E3', lw: 2.4 * s, contour: '#241D33', s });
      },
    ],
    rome: [
      /* LA LOUVE RACONTE — lecture aux louveteaux, lanterne de vigile */
      (ctx, pal, s, t) => {
        /* la louve, un rouleau déployé, la lune pour lisible */
        ctx.save(); ctx.translate(-30 * s, 0);
        ctx.fillStyle = '#8A748C';
        Art.ell(ctx, 0, -26 * s, 30 * s, 16 * s, '#8A748C', pal.contour, 2 * s);
        Art.circ(ctx, 22 * s, -38 * s, 11 * s, '#8A748C', pal.contour, 1.8 * s);
        Art.poly(ctx, [[18 * s, -46 * s], [26 * s, -50 * s], [24 * s, -43 * s]], '#8A748C', pal.contour, 1.2 * s);
        Art.eye(ctx, 22 * s, -39 * s, 2.2 * s, { vx: -.2 });
        /* rouleau du récit */
        Art.rr(ctx, 26 * s, -34 * s, 34 * s, 8 * s, 3 * s, '#FFF6E3', pal.contour, 1.2 * s);
        ctx.restore();
        /* deux louveteaux attentifs (la moitié) */
        for (const [ox, ech] of [[34, .5], [70, .4]]) {
          ctx.fillStyle = '#A89AAC';
          Art.ell(ctx, ox * s, -14 * ech * s, 18 * ech * s, 10 * ech * s, '#A89AAC', pal.contour, 1.6 * s);
          Art.circ(ctx, (ox + 14 * ech) * s, -20 * ech * s, 7 * ech * s, '#A89AAC', pal.contour, 1.4 * s);
          Art.eye(ctx, (ox + 15 * ech) * s, -21 * ech * s, 1.8 * ech * s, { vx: .3 });
        }
        /* lanterne de vigile qui balance */
        const sw = Math.sin(t * 1.6) * 6 * s;
        Art.line(ctx, 116 * s, 0, 120 * s + sw, -60 * s, '#8A6A4A', 2 * s);
        Art.rr(ctx, (114 + sw / s) * s, -60 * s, 12 * s, 16 * s, 3 * s, '#FFB84D', '#8A6A4A', 1.6 * s);
        Art.glow(ctx, 120 * s + sw, -52 * s, 26 * s, '#FFB84D', .5);
        /* Zzz d'un auditeur tombé de fatigue */
        Art.txt(ctx, T('zzz'), 74 * s, -34 * s, { police: F_UI, gras: true, size: 12, fill: 'rgba(255,255,255,0.55)', s });
      },
    ],
    moyenage: [
      /* LOUPS-GAROUS AUX CARTES — partie suspicieuse à la pleine lune */
      (ctx, pal, s, t) => {
        /* pleine lune démesurée */
        Art.glow(ctx, -110 * s, -130 * s, 60 * s, '#E6ECFC', .45);
        Art.circ(ctx, -110 * s, -130 * s, 30 * s, '#E6ECFC', null);
        /* table ronde + cartes */
        Art.ell(ctx, 0, -26 * s, 58 * s, 16 * s, '#8A6A4A', pal.contour, 2 * s);
        for (let i = 0; i < 4; i++) {
          const ang = i * 1.9;
          Art.rr(ctx, (-30 + i * 16 + Math.sin(t + i) * 2) * s, -34 * s, 10 * s, 14 * s, 2 * s, '#FFF6E3', pal.contour, 1 * s);
        }
        /* trois joueurs poilus — un acrobate qui triche */
        for (const [wx, ech, malin] of [[-80, .8, false], [66, .75, false], [-8, .7, true]]) {
          ctx.save(); ctx.translate(wx * s, 0); ctx.scale(ech, ech);
          ctx.fillStyle = '#5E6E8E';
          Art.ell(ctx, 0, -30 * s, 20 * s, 26 * s, '#5E6E8E', pal.contour, 2 * s);
          Art.circ(ctx, 6 * s, -62 * s, 13 * s, '#5E6E8E', pal.contour, 1.8 * s);
          /* museau + oreilles pointues */
          Art.ell(ctx, 16 * s, -58 * s, 9 * s, 6 * s, '#5E6E8E', pal.contour, 1.2 * s);
          Art.poly(ctx, [[-2 * s, -72 * s], [2 * s, -84 * s], [8 * s, -72 * s]], '#5E6E8E', pal.contour, 1.2 * s);
          Art.poly(ctx, [[8 * s, -72 * s], [14 * s, -82 * s], [16 * s, -70 * s]], '#5E6E8E', pal.contour, 1.2 * s);
          Art.eye(ctx, 6 * s, -64 * s, 2.6 * s, { vx: -.3 });
          if (malin) {
            /* la carte cachée derrière l'oreille */
            Art.rr(ctx, 18 * s, -76 * s, 8 * s, 11 * s, 1.6 * s, '#FFF6E3', pal.contour, 1 * s);
            Art.txt(ctx, T('hein ?'), -34 * s, -96 * s, { police: F_UI, gras: true, size: 12, fill: '#FFFFFF', lw: 2.4 * s, contour: '#241D33', s });
          }
          ctx.restore();
        }
      },
    ],
    farwest: [
      /* LE SALOON DES FANTÔMES — piano mécanique et barman squelette */
      (ctx, pal, s, t) => {
        /* saloon en façade, fenêtres allumées */
        Art.rr(ctx, -110 * s, -90 * s, 150 * s, 90 * s, 4 * s, '#6A4A2A', pal.contour, 2.2 * s);
        Art.poly(ctx, [[-118 * s, -90 * s], [-35 * s, -126 * s], [48 * s, -90 * s]], '#8A5A3A', pal.contour, 2 * s);
        for (const wx of [-80, -30, 20]) {
          const on = Math.sin(t * 3 + wx) > -.6;
          Art.rr(ctx, wx * s, -66 * s, 22 * s, 26 * s, 2 * s, on ? 'rgba(255,214,90,0.75)' : '#3A2E58', pal.contour, 1.4 * s);
        }
        /* enseigne SALOON en pointillés fantomatiques */
        Art.txt(ctx, T('SALOON'), -35 * s, -102 * s, { police: F_LOGO, size: 14, fill: 'rgba(190,255,240,0.85)', lw: 0, s });
        /* le fantôme pianiste (sort du piano à rouleau) */
        const fl = Math.sin(t * 2.2) * 5 * s;
        ctx.fillStyle = 'rgba(220,238,255,0.72)';
        ctx.beginPath(); ctx.moveTo(70 * s, -8 * s);
        ctx.quadraticCurveTo(64 * s, -58 * s - fl, 92 * s, -60 * s - fl);
        ctx.quadraticCurveTo(122 * s, -56 * s - fl, 116 * s, -6 * s);
        ctx.quadraticCurveTo(94 * s, 10 * s, 70 * s, -8 * s); ctx.fill();
        ctx.strokeStyle = 'rgba(120,150,190,0.6)'; ctx.lineWidth = 1.6 * s; ctx.stroke();
        Art.eye(ctx, 86 * s, -48 * s - fl, 2.6 * s, { vx: .2 });
        Art.eye(ctx, 100 * s, -48 * s - fl, 2.6 * s, { vx: .2 });
        /* petit piano */
        Art.rr(ctx, 66 * s, -12 * s, 56 * s, 12 * s, 2 * s, '#241D33', pal.contour, 1.6 * s);
        for (let i = 0; i < 6; i++) Art.rr(ctx, (72 + i * 9) * s, -14 * s, 4 * s, 4 * s, 1 * s, '#FFF6E3', null);
        /* notes de musique qui flottent */
        for (let i = 0; i < 3; i++) {
          const a = t * 1.1 + i * 2.2;
          Art.txt(ctx, T('♪'), (120 + Math.sin(a) * 20) * s, (-70 - (t * 8 + i * 24) % 50) * s,
            { police: F_UI, gras: true, size: 13, fill: 'rgba(190,255,240,0.75)', s });
        }
      },
    ],
    usines: [
      /* LES ROBOTS RECHARGENT — pause obligatoire, un seul veilleur */
      (ctx, pal, s, t) => {
        /* prise murale géante */
        Art.rr(ctx, -120 * s, -60 * s, 30 * s, 60 * s, 4 * s, '#5E6E8E', pal.contour, 2 * s);
        Art.circ(ctx, -105 * s, -34 * s, 6 * s, '#241D33', null);
        for (let i = 0; i < 3; i++) {
          const rx = (-70 + i * 52) * s, fl = Math.sin(t * 2 + i) * 2 * s;
          /* robot endormi, prise branchée */
          Art.rr(ctx, rx, -46 * s + fl, 28 * s, 46 * s, 5 * s, '#8E9EBE', pal.contour, 1.8 * s);
          Art.circ(ctx, rx + 14 * s, -54 * s + fl, 9 * s, '#8E9EBE', pal.contour, 1.6 * s);
          Art.eye(ctx, rx + 14 * s, -55 * s + fl, 2 * s, { vx: 0 });   /* yeux fermés (trait) */
          /* câble vers la prise */
          ctx.strokeStyle = '#241D33'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.moveTo(rx, -30 * s + fl);
          ctx.quadraticCurveTo(rx - 20 * s, -18 * s, -92 * s, -34 * s); ctx.stroke();
          /* recharge en cours : diode qui clignote */
          const on = Math.floor(t * 3 + i) & 1;
          Art.circ(ctx, rx + 14 * s, -40 * s + fl, 2.6 * s, on ? '#4DE1A0' : '#3A2E58', null);
          Art.txt(ctx, T('zzz'), rx + 34 * s, -50 * s + fl, { police: F_UI, gras: true, size: 11, fill: 'rgba(255,255,255,0.6)', s });
        }
        /* le veilleur : lampe braquée sur nous */
        const sw = Math.sin(t * 1.2) * 10 * s;
        Art.rr(ctx, 100 * s, -46 * s, 26 * s, 46 * s, 5 * s, '#B8C4D8', pal.contour, 1.8 * s);
        Art.eye(ctx, 113 * s, -54 * s, 2.4 * s, { vx: -.4 });
        Art.line(ctx, 114 * s, -46 * s, 130 * s + sw, -70 * s, '#241D33', 3 * s);
        const g = ctx.createRadialGradient(130 * s + sw, -70 * s, 2 * s, 130 * s + sw, -70 * s, 60 * s);
        g.addColorStop(0, 'rgba(255,234,150,0.5)'); g.addColorStop(1, 'rgba(255,234,150,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(130 * s + sw, -70 * s);
        ctx.arc(130 * s + sw, -70 * s, 60 * s, -2.2, 1.9); ctx.closePath(); ctx.fill();
      },
    ],
    neon: [
      /* LA BORNATHON NOCTURNE — les bornes d'arcade jouent toutes seules */
      (ctx, pal, s, t) => {
        for (let i = 0; i < 3; i++) {
          const bx = (-96 + i * 60) * s;
          /* borne d'arcade rétro-éclairée */
          Art.rr(ctx, bx, -78 * s, 44 * s, 78 * s, 4 * s, '#3A2E58', pal.contour, 2 * s);
          const g2 = ctx.createLinearGradient(0, -78 * s, 0, -20 * s);
          g2.addColorStop(0, U.hexA(pal.accent, .5)); g2.addColorStop(1, 'rgba(20,14,38,0)');
          Art.rr(ctx, bx + 5 * s, -70 * s, 34 * s, 30 * s, 3 * s, g2, pal.contour, 1.4 * s);
          /* écran : petit fantôme qui joue tout seul */
          const on = Math.floor(t * 4 + i) & 1;
          Art.rr(ctx, bx + 10 * s, -60 * s, 10 * s, 10 * s, 3 * s, on ? '#FFD23F' : '#7EE0FF', null);
          /* reflet clignotant au sol */
          ctx.globalAlpha = .3;
          Art.ell(ctx, bx + 22 * s, -2 * s, 26 * s, 5 * s, U.hexA(pal.accent, .8), null);
          ctx.globalAlpha = 1;
          /* haut-parleur : la musique fuit */
          if (i === 1) {
            for (let k2 = 0; k2 < 2; k2++) {
              const a = t * 1.4 + k2 * 2.6;
              Art.txt(ctx, T('♪'), (bx + 40 + Math.sin(a) * 14) * s, (-88 - (t * 10 + k2 * 20) % 40) * s,
                { police: F_UI, gras: true, size: 13, fill: U.hexA(pal.accent, .9), s });
            }
          }
        }
        /* un adjudant cassette arbitre, lueur verte */
        Art.glow(ctx, 90 * s, -40 * s, 40 * s, '#7EE0FF', .35);
      },
    ],
    ville: [
      /* L'OPÉRA DES CHATS DE GOUTTIERE — sous la lune, personne ne dort */
      (ctx, pal, s, t) => {
        /* toits en escalier */
        ctx.fillStyle = pal.loin1;
        ctx.fillRect(-120 * s, -70 * s, 240 * s, 70 * s);
        ctx.fillStyle = U.hexA(pal.contour, .5);
        for (let i = 0; i < 8; i++) ctx.fillRect((-116 + i * 30) * s, -84 * s + (i % 2) * 8 * s, 18 * s, 16 * s);
        /* la lune, projecteur impitoyable */
        Art.glow(ctx, 90 * s, -110 * s, 50 * s, '#E6ECFC', .4);
        /* quatre chats choristes + le chef de chœur */
        for (let i = 0; i < 4; i++) {
          const cx2 = (-60 + i * 34) * s, chant = Math.sin(t * 4 + i * 1.3) * 4 * s;
          const chef = i === 3;
          ctx.fillStyle = chef ? '#241D33' : ['#E8A25A', '#FFF6E3', '#8A748C'][i % 3];
          Art.ell(ctx, cx2, -74 * s, 13 * s, 11 * s, ctx.fillStyle, pal.contour, 1.6 * s);
          Art.circ(ctx, cx2 + 10 * s, -84 * s, 7 * s, ctx.fillStyle, pal.contour, 1.4 * s);
          /* gueule grande ouverte : le MIAOU choral */
          Art.circ(ctx, cx2 + 15 * s, -82 * s - chant * .3, 3.4 * s, '#241D33', null);
          if (chef) {
            Art.line(ctx, cx2 + 12 * s, -92 * s, cx2 + 26 * s, -96 * s, '#241D33', 2 * s);
            Art.circ(ctx, cx2 + 28 * s, -97 * s, 2.6 * s, '#FFD23F', null);
          }
          /* note portée */
          Art.txt(ctx, T('♪'), cx2 - 8 * s, (-96 - chant) * s, { police: F_UI, gras: true, size: 12, fill: 'rgba(255,255,255,0.8)', s });
        }
        /* un voisin furieux ferme sa fenêtre (double) */
        Art.rr(ctx, -116 * s, -120 * s, 26 * s, 22 * s, 2 * s, '#241D33', pal.contour, 1.4 * s);
        Art.txt(ctx, T('chut !'), -103 * s, -132 * s, { police: F_UI, gras: true, size: 11, fill: '#FFF6E3', lw: 2.4 * s, contour: '#241D33', s });
      },
    ],
    cyberpunk: [
      /* LE CHAT HACKER — pluie de code verte, le monde est à lui */
      (ctx, pal, s, t) => {
        /* pluie de code : colonnes de petits glyphes */
        for (let c = 0; c < 7; c++) {
          const x = (-110 + c * 34) * s;
          const speed = 26 + (c % 3) * 12;
          for (let k2 = 0; k2 < 4; k2++) {
            const y = (-20 - (t * speed + k2 * 26 + c * 9) % 110) * s;
            ctx.globalAlpha = .25 + .2 * (k2 === 3 ? 1 : 0);
            Art.txt(ctx, (c + k2) % 2 ? '01' : '10', x, y, { police: F_UI, gras: true, size: 10, fill: '#4DE1A0', lw: 0, s });
          }
        }
        ctx.globalAlpha = 1;
        /* écran géant où siège le chat hacker */
        Art.rr(ctx, -50 * s, -108 * s, 110 * s, 74 * s, 6 * s, 'rgba(10,30,22,0.92)', '#4DE1A0', 2.4 * s);
        const g2 = ctx.createLinearGradient(0, -108 * s, 0, -34 * s);
        g2.addColorStop(0, 'rgba(77,225,160,0.16)'); g2.addColorStop(1, 'rgba(77,225,160,0)');
        ctx.fillStyle = g2; ctx.fillRect(-44 * s, -104 * s, 98 * s, 66 * s);
        /* le chat, casque sur les oreilles, face à ses 3 écrans */
        ctx.fillStyle = '#0E1A12';
        Art.ell(ctx, 0, -56 * s, 30 * s, 22 * s, '#12241A', '#4DE1A0', 2 * s);
        Art.circ(ctx, 22 * s, -70 * s, 11 * s, '#12241A', '#4DE1A0', 1.8 * s);
        /* oreilles coincées DANS le casque */
        Art.poly(ctx, [[16 * s, -78 * s], [20 * s, -90 * s], [26 * s, -78 * s]], '#12241A', '#4DE1A0', 1.2 * s);
        Art.eye(ctx, 24 * s, -71 * s, 2.4 * s, { vx: .3 });
        /* patte sur le clavier : la frappe furieuse */
        const ty = Math.sin(t * 16) * 2 * s;
        Art.line(ctx, 20 * s, -50 * s, 44 * s, -44 * s + ty, '#12241A', 3.4 * s);
        /* ligne d'accès : IL EST PARTOUT */
        Art.txt(ctx, T('ACCESS GRANTED'), 0, -92 * s, { police: F_LOGO, size: 13, fill: '#4DE1A0', lw: 0, s });
      },
    ],
    magique: [
      /* GOBLINS AU CLAIR DE LUNE — bain de lune réglementaire */
      (ctx, pal, s, t) => {
        /* grande lune pastille + reflet sur l'eau (le bassin) */
        Art.glow(ctx, -90 * s, -120 * s, 54 * s, '#E8DFFC', .5);
        Art.circ(ctx, -90 * s, -120 * s, 26 * s, '#E8DFFC', null);
        Art.ell(ctx, 10 * s, -6 * s, 64 * s, 10 * s, 'rgba(120,150,220,0.35)', pal.contour, 1.4 * s);
        for (let i = 0; i < 3; i++) {
          const rx = (10 + Math.sin(t * 1.6 + i * 2) * 22) * s;
          ctx.strokeStyle = 'rgba(200,215,255,0.4)'; ctx.lineWidth = 1.4 * s;
          ctx.beginPath(); ctx.moveTo(rx - 14 * s, -6 * s); ctx.lineTo(rx + 14 * s, -6 * s); ctx.stroke();
        }
        /* deux goblins sur des transats */
        for (const [gx, ech] of [[-44, .8], [54, .7]]) {
          ctx.save(); ctx.translate(gx * s, 0); ctx.scale(ech, ech);
          /* transat */
          Art.poly(ctx, [[-30, 0], [30, 0], [4, -30]], '#8A6A4A', pal.contour, 1.6 * s);
          /* goblin : lune-bains sur le ventre */
          ctx.fillStyle = '#7FAF5A';
          Art.ell(ctx, 0, -34 * s, 17 * s, 13 * s, '#7FAF5A', pal.contour, 1.6 * s);
          Art.circ(ctx, 12 * s, -44 * s, 8 * s, '#7FAF5A', pal.contour, 1.4 * s);
          Art.poly(ctx, [[6 * s, -50 * s], [8 * s, -60 * s], [12 * s, -50 * s]], '#7FAF5A', pal.contour, 1 * s);
          Art.eye(ctx, 13 * s, -45 * s, 1.8 * s, { vx: .3 });
          /* du teint au lunaires : il lève son verre de lune */
          Art.circ(ctx, -12 * s, -46 * s + Math.sin(t * 3) * 2 * s, 5 * s, '#E8DFFC', pal.contour, 1 * s);
          ctx.restore();
        }
        /* le maître-nageur : un crocodile de garde, menton haut */
        Art.ell(ctx, -100 * s, -18 * s, 34 * s, 12 * s, '#5E8C61', pal.contour, 1.8 * s);
        Art.circ(ctx, -128 * s, -26 * s, 8 * s, '#5E8C61', pal.contour, 1.4 * s);
        Art.eye(ctx, -129 * s, -27 * s, 1.8 * s, { vx: .2 });
      },
    ],
  },

  /* scènes nocturnes PARTAGÉES (toutes époques) — la livraison du petit
     matin par chauves-souris et le convoi d'OVNIS (la nuit, ils sont
     simplement PLUS NOMBREUX — c'est statistique) */
  nuitPartage: [
    /* LA LIVRAISON DE NUIT — chauves-souris commissionnées, colis garantis */
    (ctx, pal, s, t) => {
      for (let i = 0; i < 3; i++) {
        const bx = (-90 + i * 66) * s;
        const bat = Math.sin(t * 7 + i * 1.9) * 9 * s;
        const y = -120 * s - i * 16 * s + bat;
        /* chauve-souris porteuse : ailes écartées + colis sous le ventre */
        ctx.save(); ctx.translate(bx, y);
        ctx.fillStyle = '#3A2E58';
        ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-30, -10 + Math.sin(t * 7 + i) * 4); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(30, -10 - Math.sin(t * 7 + i) * 4); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill();
        Art.circ(ctx, 0, -6, 8 * s, '#3A2E58', pal.contour, 1.6 * s);
        Art.eye(ctx, 2, -7, 1.8, { vx: .3 });
        /* le colis ficelé */
        Art.rr(ctx, -11, 6, 22, 16, 3, '#D9A05B', pal.contour, 1.4 * s);
        ctx.strokeStyle = pal.contour; ctx.lineWidth = 1.2 * s;
        ctx.beginPath(); ctx.moveTo(-11, 14); ctx.lineTo(11, 14); ctx.stroke();
        /* la mini-lampe frontale du livreur (travail de nuit sérieux) */
        Art.glow(ctx, 6, -2, 14, '#FFE14D', .5);
        ctx.restore();
      }
      /* l'adresse : un panneau de gouttière louche */
      Art.rr(ctx, 96 * s, -46 * s, 40 * s, 26 * s, 4 * s, '#6A4A2A', pal.contour, 1.6 * s);
      Art.txt(ctx, T('COLIS'), 116 * s, -36 * s, { police: F_UI, gras: true, size: 10, fill: '#FFE9B8', lw: 0, s });
      Art.txt(ctx, T('EXPRESS'), 116 * s, -26 * s, { police: F_UI, gras: true, size: 10, fill: '#FFE9B8', lw: 0, s });
    },
    /* LE CONVOI D'OVNIS — trois soucoupes en formation, la nuit c'est
       l'heure de pointe du raptement */
    (ctx, pal, s, t) => {
      for (let i = 0; i < 3; i++) {
        const ox = (-70 + i * 62) * s;
        const oy = (-100 - (i % 2) * 26) * s + Math.sin(t * 2.2 + i) * 7 * s;
        const ech = .8 - i * .12;
        GagFig.ovni(ctx, ox, oy, ech * s, t + i, i === 1 ? 0 : 0);
        /* faisceau du chef de convoi : un chapeau de gaucho à tester */
        if (i === 1) {
          const g = ctx.createLinearGradient(ox, oy + 12 * s, ox, oy + 66 * s);
          g.addColorStop(0, 'rgba(155,255,210,0.45)'); g.addColorStop(1, 'rgba(155,255,210,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(ox - 10 * s, oy + 10 * s); ctx.lineTo(ox + 10 * s, oy + 10 * s);
          ctx.lineTo(ox + 40 * s, oy + 66 * s); ctx.lineTo(ox - 40 * s, oy + 66 * s); ctx.closePath(); ctx.fill();
          /* le suspect hissé : un chapeau de cow-boy, purement analytique */
          Art.rr(ctx, ox - 22 * s, oy + 52 * s, 44 * s, 12 * s, 3 * s, '#8A6A4A', pal.contour, 1.4 * s);
          Art.ell(ctx, ox, oy + 52 * s, 30 * s, 7 * s, '#8A6A4A', pal.contour, 1.4 * s);
        }
      }
      /* panneau céleste : circulation organisée */
      GagFig.panneau(ctx, 118 * s, -20 * s, s, T('TURBULENCES'), pal);
    },
  ],
};

/* ---------- assemblage + placement ---------- */
/* module greffé sur GAGS (les crochets d'appel vivent dans game.js/mode3d.js) */
Object.assign(GAGS, {
  /* visibles uniquement en course infinie (jamais au menu, ni JEU ORIGINAL,
     ni l'époque « original » qui reste épurée par principe) */
  _actif(J) {
    if (!J.infini || J.original) return false;
    if (!['joue', 'intro', 'pause', 'mort'].includes(J.etat)) return false;
    return !!(GAGS[J.era && J.era.id] || []).length;
  },

  _nuit(J) { return 1 - .45 * (J.nuit || 0); },

  /* v1.11 — GAGS NOCTURNES : la liste effective par rang. La nuit tombée
     (nuit > 0,5), les scènes DE JOUR disparaissent au profit des scènes
     nocturnes : l'alternance A/B croise la scène d'époque et une scène
     partagée (livraison de nuit, convoi d'OVNIS…).
     v1.12 — RETOUR CLIENT : « il en faudrait 3 différents spécifiques à
     chaque tableau… affichés plus rarement… de manière un peu plus
     voyante… car sinon ça se remarque peu ». Le tapis de jour
     (alternance A/B ininterrompue, petites silhouettes lointaines) est
     RETIRÉ : le jour, les gags deviennent des ÉVÉNEMENTS rares et
     VOYANTS — 1 gag INTERACTIF garanti par époque (il touche le dino)
     + 2 easter eggs tirés à ~45 % chacun, re-stylés « vedette »
     (halo doré, fanion GAG !, échelle ×1,45) — cf. GAGS.maj() et
     GAGS.INTERACTIFS plus bas. La NUIT garde son folklore v1.11 :
     les scènes nocturnes défilent comme avant. */
  _liste(rang, J) {
    const id = J.era && J.era.id;
    const nuitEra = (GAGS.nuit && GAGS.nuit[id]) || [];
    const partage = (GAGS.nuitPartage || []);
    const nocturne = (J.nuit || 0) > .5;
    if (nocturne) {
      /* la scène partagée ne se répète que s'il n'y a pas de scène d'époque */
      const choix = ((Math.abs(rang) >> 1) % 2 + 2) % 2;
      const peintre = choix === 0
        ? nuitEra[0]
        : partage[Math.abs(rang) % partage.length];
      return peintre || nuitEra[0] || partage[0] || null;
    }
    return null;   /* v1.12 : plus de tapis de jour — place aux événements */
  },

  /* intensité d'un gag nocturne : peinte POUR la nuit, pas assombrie en
     plus (le voile nocturne du monde s'en charge) */
  _alpha(J) {
    return (J.nuit || 0) > .5 ? .95 : GAGS._nuit(J);
  },

  /* ---------- 2D : la NUIT garde son folklore ; le JOUR, les easter
     eggs « vedette » passent en gros plan (plus de tapis de fond) ---------- */
  dessine2D(ctx, J) {
    if (!GAGS._actif(J)) return;
    GAGS._dbg2d = (GAGS._dbg2d || 0) + 1;   /* sonde de test */
    if ((J.nuit || 0) > .5) GAGS._dbgNuit2d = (GAGS._dbgNuit2d || 0) + 1;   /* v1.11 : sonde nocturne */
    const s = J.s;
    const alpha = GAGS._alpha(J);

    /* — v1.11 : le TAPIS NOCTURNE, à l'identique (une scène ~ tous les
       écrans 1/2, alternance scène d'époque / scène partagée) —
       v1.13.2 (retour client) : les scènes sont ANCRÉES À LA LIGNE DE
       SOL (plus de folklore suspendu en plein ciel — les personnages
       non volants posent les pieds sur l'horizon, derrière la bande de
       sol qui masque leurs talons). — */
    if ((J.nuit || 0) > .5) {
      const parallax = .2;                 /* à peine plus vite que le fond */
      const perio = 1600 * s;
      const sw = J.scrollX * parallax;
      const base = Math.floor(sw / perio);
      const y = J.gy;
      for (let i = base; i <= base + 2; i++) {
        const x = i * perio + perio * .5 - sw;
        if (x < -460 * s || x > J.W + 460 * s) continue;
        const peintre = GAGS._liste(i, J);
        if (!peintre) continue;
        ctx.save();
        ctx.globalAlpha = alpha * .96;
        ctx.translate(x, y);
        try { peintre(ctx, J.pal, s, J.t); } catch (e) { /* un gag ne doit JAMAIS casser la boucle de rendu */ }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      return;   /* la nuit, pas de vedettes en même temps que le folklore */
    }

    /* — v1.12 : les EASTER EGGS « vedette » en cours (rares, gros,
       fêtés d'un halo et d'un fanion — cf. GAGS.maj) —
       v1.13.2 (retour client) : la vedette POSSE SES PIEDS sur la
       ligne d'horizon (J.gy − 190 → J.gy) : les dinos spectateurs, les
       ouvriers, les gardes… ne donnent plus l'impression d'être
       suspendus en l'air ; la bande de sol repeinte après eux masque
       leurs talons — ils sont « plantés » au fond de la piste. — */
    for (const a of GAGS._actifs) {
      if (a.type !== 'egg' || a.eraIdx !== J.eraIdx) continue;
      if (a.x < -700 * s || a.x > J.W + 700 * s) continue;
      ctx.save();
      ctx.globalAlpha = .97;
      ctx.translate(a.x, J.gy);   /* v1.13.2 : ancrées au sol (avant : gy − 190) */
      try { GAGS._vedette(ctx, J.pal, 2.05 * s, J.t, (GAGS[J.era.id] || [])[a.idx]);   /* v1.12a : 1,45 → 2,05 */ }
      catch (e) { /* filet : jamais casser la boucle 2D */ }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  },

  /* ---------- 3D : la NUIT garde ses billboards ; le JOUR, les
     easter eggs passent PRÈS DE LA PISTE, en grand — jamais dessus ---------- */
  dessine3D(ctx, m3d) {
    const J = Jeu;
    if (!GAGS._actif(J)) return;
    GAGS._dbg3d = (GAGS._dbg3d || 0) + 1;   /* sonde de test */
    if ((J.nuit || 0) > .5) GAGS._dbgNuit3d = (GAGS._dbgNuit3d || 0) + 1;   /* v1.11 : sonde nocturne */
    const alpha = GAGS._alpha(J);

    /* — v1.11 : le TAPIS NOCTURNE, à l'identique — */
    if ((J.nuit || 0) > .5) {
      if (J.trans) return;   /* pendant la transition d'époque, on laisse le fondu seul */
      const KD = 1100;                     /* une scène tous les 1100 u de profondeur */
      const u = m3d.u;
      const k0 = Math.floor((u - 400) / KD), k1 = k0 + Math.ceil((m3d.FOG_D - 400) / KD);
      for (let k = k1; k >= k0; k--) {
        const d = k * KD - u + 240;
        if (d < 400 || d > m3d.FOG_D + 100) continue;
        const fogA = m3d.fog(d);
        if (fogA <= .03) continue;
        const cote = (k & 1) ? 1 : -1;
        const peintre = GAGS._liste(k, J);
        if (!peintre) continue;
        const off = m3d.TRACK_HW + 26 + 300 + (Math.abs(k * 7919) % 260);   /* empreinte hors piste */
        const p = m3d.proj(cote * off, 0, d);
        const sc = m3d.pk(d) * 1.05;
        if (sc <= 0) continue;
        ctx.save();
        ctx.globalAlpha = fogA * alpha;
        ctx.translate(p.x, p.y);
        try {
          peintre(ctx, J.pal, sc, J.t);
        } catch (e) { /* filet : jamais casser la boucle 3D */ }
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      return;
    }

    /* — v1.12 : les EASTER EGGS « vedette » — billboards plus proches de
       la piste (mais toujours derrière les murets), plus grands, halo et
       fanion : l'effet goodies tant demandé — */
    for (const a of GAGS._actifs) {
      if (a.type !== 'egg' || a.eraIdx !== J.eraIdx) continue;
      const d = a.d;
      if (d < 30 || d > m3d.FOG_D + 100) continue;
      const fogA = m3d.fog(d);
      if (fogA <= .03) continue;
      const off = m3d.TRACK_HW + 26 + 130 + (a.cote || 0);   /* proche, mais hors piste */
      const p = m3d.proj((a.sens || 1) * off, 0, d);
      const sc = m3d.pk(d) * 1.85;   /* v1.12a : 1,35 → 1,85 — la vedette se voit vraiment */
      if (sc <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fogA * .97;
      ctx.translate(p.x, p.y);
      try { GAGS._vedette(ctx, J.pal, sc, J.t, (GAGS[J.era.id] || [])[a.idx]); }
      catch (e) { /* filet : jamais casser la boucle 3D */ }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  },

  /* ==================================================================
     v1.12 — LES TROIS GAGS BONUS PAR TABLEAU (course infinie)
     ==================================================================
     Retour client : « pour les gags bonus d'arrière-plan, il en
     faudrait 3 différents spécifiques à chaque tableau, dont 1 qui
     interagit directement avec le dinosaure (1 fois par tableau),
     affichés plus rarement (pour les 2 autres) et de manière un peu
     plus voyante pour un effet plus goodies/easter egg ».
     → chaque époque a désormais SON moment bonus :
       • 1 GAG INTERACTIF garanti par époque (INTERACTIFS[era]) : une
         créature ou un engin vient INTERAGIR AVEC LE DINO — largage
         du ptérodactyle, couronne de lauriers du char romain, tampon
         CONFORME du bras robot, chapeau de sorcier posé sur la tête…
         Purement COSMÉTIQUE : aucune boîte de collision, aucun effet
         sur records ni succès — ancré SUR le dino (pieds + tête).
       • 2 EASTER EGGS (les scènes d'époque existantes) tirés à ~45 %
         chacun par passage : rares, mais re-stylés « vedette » — halo
         doré, fanion « GAG ! », échelle ×1,45, près de la piste en 3D.
     La NUIT garde son folklore v1.11 (cf. _liste/dessine2D/3D). */

  /* enveloppe temporelle d'un interactif : entrée, action, pic, sortie */
  _env(p) {
    const ent = U.clamp(p / .14, 0, 1);
    const sor = U.clamp((1 - p) / .12, 0, 1);
    const act = U.clamp((p - .18) / .62, 0, 1);
    return { ent, sor, act, vis: Math.min(ent, sor) };
  },

  /* la bulle « ! »/« ? » du dino surpris — la réaction du gag.
     v1.13.5 (retour client) : bulle « interface » EN DIRECT — en PHOTO
     ANIMÉ l'ancien Art.rr/Art.poly crème passaient par MAT.shape : fond
     « MUR DE PIERRE » teinté (6 930 px pierre, 0 crème pur en sonde).
     Recette parade v1.13.4 : boîte + queue SANS matériau, crème uni,
     liseré, ombre douce — identique dans les 6 styles.
     v1.15.5 (retour client : « certaines bulles encore illisibles, police
     trop petite ») : 21 → 24 px et boîte 26 → 30 — même régime lisible que
     la famille étiquette/parade/gardien. */
  _sursaut(ctx, x, y, s, t, k, sym) {
    if (k <= .02) return;
    const bob = Math.sin(t * 7) * 4 * s;
    ctx.save();
    ctx.globalAlpha = U.clamp(k, 0, 1);
    ctx.translate(x, y + bob);
    ctx.scale(s, s);
    Art.bulleDirecte(ctx, -15, -38, 30, 30, 9, true);
    Art.txt(ctx, sym || '!', 0, -22, { police: F_LOGO, size: 24, fill: '#241D33', gras: true, lw: 0 });
    ctx.restore();
  },

  /* l'étoile de cartoon « PLOP ! / MEUH ! / TOC ! » — le bruit peint.
     v1.12a : le texte s'AUTO-AJUSTE (« IO TRIOMPHE ! » débordait de
     l'étoile et se chevauchait avec le décor derrière)
     v1.15.5 (retour client : « certaines bulles encore illisibles, police
     trop petite ») : l'étoile GRANDIT pour porter son texte à taille
     LISIBLE — 14-16 px (elle démarrant à 12 et se comprimant jusqu'à 6 px :
     illisible). Rayon qui pousse (26 → 64·s plafond), repli fs 12 seulement
     pour les textes vraiment longs (« IO TRIOMPHE ! » en FR). */
  _bang(ctx, x, y, s, txt, k) {
    if (k <= .02) return;
    let fs = 19;
    ctx.font = `700 ${fs * s}px ${F_LOGO}`;
    let tw = ctx.measureText(txt).width;
    /* repli mesuré : l'étoile pousse jusqu'à son plafond (88·s) ; si le
       texte ne tient pas encore, la police descend — 13 px plancher */
    while (fs > 13 && tw > (88 * s - 10 * s) * 1.35) {
      fs -= 1;
      ctx.font = `700 ${fs * s}px ${F_LOGO}`;
      tw = ctx.measureText(txt).width;
    }
    /* rayon : l'animation d'origine (17+26·k) MAIS jamais plus petit que
       ce qu'il faut pour porter le texte mesuré */
    const rAnim = (17 + 26 * U.back(U.clamp(k, 0, 1))) * s;
    const rTxt = (tw / 1.35 + 10) * s;
    const r = Math.min(88 * s, Math.max(rAnim, rTxt));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.12);
    ctx.globalAlpha = U.clamp(k * 1.3, 0, 1);
    const pts = [];
    for (let i = 0; i < 22; i++) {
      const rr = i % 2 ? r * .56 : r;
      const a = i / 22 * Math.PI * 2;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr * .8]);
    }
    /* v1.15.5 : l'étoile est peinte EN DIRECT (comme les bulles interface
       v1.13.5) — par MAT.shape, son remplissage jaune devenait TEXTURE DE
       PIERRE × jaune en PHOTO ANIMÉ : fond bruité, texte illisible (retour
       client : « certaines bulles encore illisibles »). Aplat #FFD23F uni
       + liseré : contraste maximal dans les 6 styles. */
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath();
    ctx.fillStyle = '#FFD23F';
    ctx.fill();
    ctx.strokeStyle = '#241D33';
    ctx.lineWidth = 2.2 * s;
    ctx.lineJoin = 'round';
    ctx.stroke();
    Art.txt(ctx, txt, 0, 1 * s, { police: F_LOGO, size: fs, fill: '#241D33', s, gras: true, lw: 0 });
    ctx.restore();
  },

  /* la mise en scène « vedette » d'un easter egg : halo doré pulsant,
     fanion « GAG ! » qui se balance, étoiles qui piquillent — l'effet
     goodies : rare, donc quand ÇA arrive, ça se VOIT */
  _vedette(ctx, pal, s, t, peintre) {
    /* v1.12a : mises en scène renforcées après revue — halo pulsant
       BIEN visible, PROJECTEUR doré au sol (la scène est « sur scène »,
       c'est un goodies) et pluie d'étoiles : impossible de le rater */
    Art.glow(ctx, 0, -120 * s, 270 * s, '#FFD23F', .34 + Math.sin(t * 3) * .07);
    /* le projecteur : ellipse dorée posée au pied de la scène */
    const g2 = ctx.createRadialGradient(0, 4 * s, 10 * s, 0, 4 * s, 235 * s);
    g2.addColorStop(0, 'rgba(255,226,120,0.58)');
    g2.addColorStop(1, 'rgba(255,226,120,0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 235 * s, 62 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    if (peintre) peintre(ctx, pal, s, t);
    /* v1.13.2 : le mât du fanion est PLANTÉ au sol de la scène, sur le
       côté (plus de fanion suspendu en plein ciel — retour client : les
       objets non volants ne flottent pas) ; il ondule autour de son pied. */
    ctx.save();
    ctx.translate(-168 * s, 0);
    ctx.rotate(Math.sin(t * 2.4) * .07);
    Art.rr(ctx, -3 * s, -305 * s, 6 * s, 305 * s, 2.5 * s, '#8A6A4A', '#4A3347', 2 * s);
    Art.poly(ctx, [[3 * s, -299 * s], [64 * s, -285 * s], [3 * s, -267 * s]], '#FFD23F', '#4A3347', 2.4 * s);
    Art.txt(ctx, T('GAG !'), 30 * s, -281 * s, { police: F_LOGO, size: 14, fill: '#241D33', s, gras: true, lw: 0 });
    ctx.restore();
    for (let i = 0; i < 7; i++) {
      const sx = Math.sin(t * 1.2 + i * 2.4) * (170 + i * 14) * s;
      const sy = -70 * s - Math.abs(Math.cos(t * .9 + i * 1.7)) * 150 * s;
      Art.star(ctx, sx, sy, (6 + (i % 3) * 2.4) * s, t * 2.5 + i, '#FFE14D', null);
    }
  },

  /* ---------- LES 10 GAGS INTERACTIFS (1 par tableau) ----------
     (ctx, pal, s, t, p, fx, fy, hx, hy) — (fx, fy) = pattes du dino,
     (hx, hy) = centre de sa tête ; p = phase 0→1 de la scène. */
  INTERACTIFS: {
    /* PRÉHISTOIRE — le ptérodactyle rase-mottes lâche son largage
       juste derrière le dino : PLOP !
       (v1.13.1 : orientation vérifiée — il file vers la DROITE, de
       fx-540 à fx+640, et son bec est peint à droite : déjà conforme.) */
    prehistoire(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const px = fx - 540 * s + e.act * 1180 * s;
      const py = fy - 235 * s + Math.sin(t * 2.6) * 9 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(px, py);
      const flap = Math.sin(t * 9) * .55;
      for (const cote of [-1, 1]) {
        ctx.save();
        ctx.scale(cote, 1);
        ctx.rotate(-.3 + flap * cote * -.6);
        Art.poly(ctx, [[-6 * s, -4 * s], [54 * s, -30 * s - flap * 10 * s], [30 * s, 6 * s]], pal.mi1, pal.contour, 2.4 * s);
        ctx.restore();
      }
      Art.ell(ctx, 0, 0, 17 * s, 10 * s, pal.mi2, pal.contour, 2.4 * s);
      Art.ell(ctx, 15 * s, -7 * s, 9 * s, 6 * s, pal.mi1, pal.contour, 2 * s);
      Art.poly(ctx, [[22 * s, -7 * s], [40 * s, -3 * s], [22 * s, -1 * s]], '#E8DCC8', pal.contour, 1.6 * s);
      Art.poly(ctx, [[12 * s, -12 * s], [4 * s, -21 * s], [11 * s, -9 * s]], pal.accent, pal.contour, 1.6 * s);
      Art.eye(ctx, 16 * s, -8 * s, 1.8 * s, { vx: .3 });
      ctx.restore();
      /* le largage qui tombe derrière le dino */
      const chute = U.clamp((p - .42) / .16, 0, 1);
      if (chute > 0 && chute < 1) {
        ctx.save(); ctx.globalAlpha = e.vis;
        Art.ell(ctx, fx + 128 * s, fy - 220 * s + U.back(chute) * 224 * s, 7 * s, 9 * s, '#F4F0E4', '#B8B0A0', 1.6 * s);
        ctx.restore();
      }
      /* le SPLAT + PLOP ! */
      if (p > .58) {
        const k = U.clamp((p - .58) / .1, 0, 1) * U.clamp((1 - p) / .18, 0, 1);
        ctx.save(); ctx.globalAlpha = k;
        ctx.translate(fx + 128 * s, fy + 2 * s);
        Art.ell(ctx, 0, 0, 17 * s, 5 * s, '#F4F0E4', '#B8B0A0', 1.6 * s);
        for (const dd of [[-14, -6, 3], [12, -5, 2.6], [4, -9, 2.2]])
          Art.circ(ctx, dd[0] * s, dd[1] * s, dd[2] * s, '#F4F0E4', null);
        ctx.restore();
        GAGS._bang(ctx, fx + 172 * s, fy - 66 * s, s, T('PLOP !'), k);
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 60 * s, s, t,
        U.clamp((p - .42) / .08, 0, 1) * U.clamp((.95 - p) / .12, 0, 1), '!');
    },

    /* ÉGYPTE — le scarabée d'or laisse tomber un petit ankh sur la
       tête du dino : CLING ! (porte-bonheur éphémère) */
    egypte(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const bx = fx + 460 * s - e.act * 900 * s;
      const by = hy - 128 * s + Math.sin(t * 3) * 8 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(bx, by);
      /* v1.13.1 — ORIENTATION : le scarabée file vers la GAUCHE (de la droite
         du dino vers sa gauche, en larguant l'ankh) ; dessiné vue de dessus,
         tête pointée vers le HAUT, il avançait de biais. Un quart de tour
         et la tête mène — vers le sens du déplacement. */
      ctx.rotate(-Math.PI / 2);
      Art.glow(ctx, 0, 0, 42 * s, '#FFD23F', .3);
      for (const pd of [[14, 10], [-14, 10]]) {
        ctx.strokeStyle = '#1D5A48'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(pd[0] * s, -2 * s); ctx.lineTo(pd[0] * s + (t % 2 - 1) * 5 * s, pd[1] * s); ctx.stroke();
      }
      Art.circ(ctx, 0, 0, 15 * s, '#37B89B', '#1D5A48', 2.2 * s);
      Art.circ(ctx, 0, -13 * s, 8 * s, '#2F9B84', '#1D5A48', 2 * s);
      Art.ell(ctx, 0, 2 * s, 6 * s, 10 * s, '#FFD23F', '#8A6A1A', 1.6 * s);
      Art.eye(ctx, -5 * s, -14 * s, 1.6 * s, { vx: .3 });
      ctx.restore();
      /* l'ankh tombe sur la tête, rebondit en étincelles */
      const ch = U.clamp((p - .4) / .18, 0, 1);
      if (ch > 0 && ch < 1) {
        const ay = hy - 118 * s + U.back(ch) * 80 * s;
        ctx.save();
        ctx.globalAlpha = e.vis;
        ctx.translate(hx + 4 * s, ay);
        ctx.rotate(Math.sin(ch * 9) * .25 * (1 - ch));
        ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(0, -13 * s, 7 * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-11 * s, 0); ctx.lineTo(11 * s, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 20 * s); ctx.stroke();
        ctx.restore();
      }
      if (p >= .58) {
        const k = U.clamp((p - .58) / .08, 0, 1) * U.clamp((.9 - p) / .14, 0, 1);
        for (let i = 0; i < 5; i++) {
          const a = t * 2 + i * 1.3;
          Art.star(ctx, hx + Math.cos(a) * 40 * s, hy - 44 * s + Math.sin(a * 1.3) * 18 * s, 4 * s, t * 3 + i, '#FFD23F', null);
        }
        GAGS._bang(ctx, hx + 76 * s, hy - 108 * s, s, T('CLING !'), k);
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 62 * s, s, t,
        U.clamp((p - .5) / .08, 0, 1) * U.clamp((.92 - p) / .12, 0, 1), '!');
    },

    /* ROME — v1.12a : L'AIGLE IMPÉRIAL survole le dino, une couronne de
       lauriers aux serres, et la lui dépose sur la tête : IO TRIOMPHE !
       (le char au premier plan se lisait mal en 3D — l'aigle est aérien,
       comme les autres gags) */
    rome(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const ex = fx + 620 * s - e.act * 1300 * s;
      const ey = hy - 175 * s + Math.sin(t * 3) * 9 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(ex, ey);
      /* v1.13.1 — ORIENTATION : l'aigle survole le dino en volant vers la
         GAUCHE (de fx+620 à fx-680) mais son bec était tourné vers la
         droite — il volait à reculons. Miroir : la tête et le bec
         mènent, dans le sens du déplacement. */
      ctx.scale(-1, 1);
      const batt = Math.sin(t * 4.5) * .28;
      for (const cote of [-1, 1]) {           /* les deux ailes déployées */
        ctx.save();
        ctx.scale(cote, 1);
        ctx.rotate(-.18 + batt * cote * -.7);
        Art.poly(ctx, [[-8 * s, -10 * s], [-92 * s, -34 * s], [-74 * s, -12 * s], [-88 * s, 2 * s], [-14 * s, 2 * s]],
          '#B8905A', pal.contour, 2.4 * s);
        ctx.restore();
      }
      Art.ell(ctx, 0, 0, 22 * s, 12 * s, '#8A6A3A', pal.contour, 2.4 * s);          /* corps */
      Art.ell(ctx, 0, 8 * s, 12 * s, 9 * s, '#E8DCC8', pal.contour, 2 * s);        /* queue blanche */
      Art.circ(ctx, 16 * s, -10 * s, 9 * s, '#F4F0E4', pal.contour, 2 * s);        /* tête blanche */
      Art.poly(ctx, [[23 * s, -10 * s], [36 * s, -6 * s], [23 * s, -4 * s]], '#FFC93C', pal.contour, 1.6 * s);  /* bec impérial */
      Art.eye(ctx, 18 * s, -12 * s, 1.7 * s, { vx: .3 });
      /* la couronne tenue dans les serres */
      if (p < .38) {
        ctx.save();
        ctx.translate(0, 34 * s);
        const tourn = t * 1.4;
        ctx.strokeStyle = '#2E8B57'; ctx.lineWidth = 4.2 * s;
        ctx.beginPath(); ctx.ellipse(0, 0, 15 * s, 7 * s, .2 + Math.sin(tourn) * .06, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + tourn * .4;
          Art.ell(ctx, Math.cos(a) * 15 * s, Math.sin(a) * 7 * s - 2 * s, 3.6 * s, 2.2 * s, '#3FA76A', '#1D5A34', 1);
        }
        ctx.restore();
        /* les serres dorées qui la tiennent */
        ctx.strokeStyle = '#FFC93C'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
        for (const cote of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(cote * 8 * s, 8 * s); ctx.lineTo(cote * 12 * s, 30 * s); ctx.stroke();
        }
      }
      ctx.restore();
      /* la couronne de lauriers : lâchée, tournoyante, posée sur la tête */
      const lance = U.clamp((p - .38) / .16, 0, 1);
      if (lance > 0 && lance < 1) {
        const lx = ex + (hx - ex) * U.easeInOut(lance);
        const ly = (ey + 34 * s) + ((hy - 46 * s) - (ey + 34 * s)) * lance;
        ctx.save();
        ctx.globalAlpha = e.vis;
        ctx.translate(lx, ly);
        ctx.rotate(lance * 5);
        ctx.strokeStyle = '#2E8B57'; ctx.lineWidth = 4.2 * s;
        ctx.beginPath(); ctx.ellipse(0, 0, 14 * s, 14 * s, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          Art.ell(ctx, Math.cos(a) * 14 * s, Math.sin(a) * 14 * s, 3.6 * s, 2.2 * s, '#3FA76A', '#1D5A34', 1);
        }
        ctx.restore();
      } else if (lance >= 1 && p < .8) {
        const k = U.clamp((.8 - p) / .1, 0, 1);
        ctx.save();
        ctx.globalAlpha = k;
        ctx.translate(hx + 2 * s, hy - 44 * s);
        ctx.strokeStyle = '#2E8B57'; ctx.lineWidth = 4.2 * s;
        ctx.beginPath(); ctx.ellipse(0, 0, 15 * s, 8 * s, -.1, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2;
          Art.ell(ctx, Math.cos(a) * 15 * s, Math.sin(a) * 8 * s - 2 * s, 3.4 * s, 2 * s, '#3FA76A', '#1D5A34', 1);
        }
        ctx.restore();
        GAGS._bang(ctx, hx + 76 * s, hy - 110 * s, s, T('IO TRIOMPHE !'),
          k * U.clamp((p - .56) / .08, 0, 1));
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 62 * s, s, t,
        U.clamp((p - .52) / .08, 0, 1) * U.clamp((.95 - p) / .12, 0, 1), '!');
    },

    /* MOYEN ÂGE — une vache catapultée décrit un arc au-dessus du
       dino : MEUH ! (elle vient d'on ne sait où, elle n'en dira rien) */
    moyenage(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const k = U.clamp((p - .12) / .74, 0, 1);
      const cx = fx + 520 * s + (fx - 560 * s - (fx + 520 * s)) * k;
      const cy = fy - 40 * s - Math.sin(k * Math.PI) * 250 * s;
      const ombr = 1 - Math.sin(k * Math.PI) * .6;
      ctx.save();
      ctx.globalAlpha = e.vis * .3;
      Art.ell(ctx, cx, fy + 6 * s, 30 * s * ombr, 7 * s * ombr, '#241D33', null);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(cx, cy);
      /* v1.13.1 — ORIENTATION : la vache catapultée décrit son arc de la
         DROITE vers la GAUCHE au-dessus du dino, mais GagFig.vache regarde
         vers la droite. Miroir : elle regarde là où elle va. */
      ctx.scale(-1, 1);
      ctx.rotate(Math.sin(k * Math.PI * 2) * .22);
      GagFig.vache(ctx, 0, 0, 1.25 * s, '#F4EFE0', '#4A3347', true, t * 2.2);
      ctx.restore();
      if (k > .38 && k < .66)
        GAGS._bang(ctx, fx + 60 * s, fy - 296 * s, s, T('MEUH !'), Math.sin((k - .38) / .28 * Math.PI));
      GAGS._sursaut(ctx, hx + 34 * s, hy - 62 * s, s, t,
        U.clamp((p - .4) / .08, 0, 1) * U.clamp((.82 - p) / .12, 0, 1), '!');
    },

    /* FAR WEST — v1.12a : LE LASSO VENU DE NULLE PART — la corde
       survole la queue du dino depuis le bord droit (le lanceur reste
       hors champ, western oblige), glisse : MANQUÉ ! … et le chapeau
       du rancher, vexé, roule au sol en attendant le générique. */
    farwest(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const W = (typeof Jeu !== 'undefined' && Jeu.W) ? Jeu.W : 1280;
      const departX = Math.max(W + 40 * s, fx + 700 * s);   /* hors champ, à droite */
      const departY = fy - 150 * s;
      const m3d = (typeof Jeu !== 'undefined' && Jeu.mode3d);
      const tx = fx - (m3d ? 24 : 66) * s, ty = fy - (m3d ? 34 : 58) * s;   /* la queue du dino (vue de dos en 3D) */
      const lance = U.clamp((p - .24) / .22, 0, 1);
      /* le lasso vole : boucle tournante + corde tendue jusqu'au hors-champ */
      if (lance > 0 && lance < 1) {
        const lx = departX + (tx - departX) * U.easeInOut(lance);
        const ly = departY * (1 - lance) + ty * lance - Math.sin(lance * Math.PI) * 60 * s;
        ctx.save();
        ctx.globalAlpha = e.vis;
        ctx.strokeStyle = '#D8B878'; ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.moveTo(departX, departY + 30 * s); ctx.lineTo(lx, ly); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(lx, ly, 22 * s, 13 * s, lance * 4, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      /* la boucle encercle un instant la queue, puis glisse et tombe */
      if (p >= .46 && p < .62) {
        const puls = 1 + Math.sin(t * 9) * .1;
        ctx.save();
        ctx.globalAlpha = e.vis;
        ctx.strokeStyle = '#D8B878'; ctx.lineWidth = 2.8 * s;
        ctx.beginPath(); ctx.ellipse(tx, ty, 22 * s * puls, 11 * s * puls, .1, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx + 18 * s, ty + 4 * s); ctx.lineTo(tx + 90 * s, ty - 26 * s); ctx.stroke();
        ctx.restore();
      }
      if (p >= .62 && p < .86) {
        const k = U.clamp((p - .62) / .08, 0, 1);
        ctx.save();
        ctx.globalAlpha = e.vis * (1 - k * .4);
        ctx.strokeStyle = '#D8B878'; ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.ellipse(tx, ty + k * 50 * s, 20 * s, 8 * s, k * 1.2, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(tx + 20 * s, ty + k * 50 * s);
        ctx.quadraticCurveTo(tx + 60 * s, ty + k * 40 * s, tx + 110 * s, ty + 10 * s);
        ctx.stroke();
        ctx.restore();
        GAGS._bang(ctx, fx - 140 * s, fy - 152 * s, s, T('MANQUÉ !'), k * U.clamp((.86 - p) / .12, 0, 1));
      }
      /* le chapeau du rancher roule au sol, vexé (dès que la corde a glissé) */
      if (p >= .68) {
        const roule = U.clamp((p - .68) / .32, 0, 1);
        const chx = Math.min(W + 60 * s, fx + 560 * s) - roule * (Math.min(W + 60 * s, fx + 560 * s) - (fx - 420 * s));
        const bond = Math.abs(Math.sin(roule * 9)) * 22 * s;   /* v1.12a : bondi plus haut, roulé plus lent */
        ctx.save();
        ctx.globalAlpha = e.vis * U.clamp((1 - p) / .12, 0, 1);
        ctx.translate(chx, fy - 14 * s - bond);
        ctx.rotate(Math.sin(roule * 9) * .8);   /* bascule d'avant en arrière : on lit le chapeau */
        Art.ell(ctx, 0, 0, 20 * s, 12 * s, '#8A6A4A', '#3A2418', 2.4 * s);        /* calotte bombée */
        Art.ell(ctx, 0, 8 * s, 26 * s, 4.6 * s, '#6A4A2E', '#3A2418', 2 * s);    /* bord large */
        Art.ell(ctx, -6 * s, -4 * s, 5 * s, 3 * s, '#5A3E26', null);             /* tache de cuir */
        ctx.restore();
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 62 * s, s, t,
        U.clamp((p - .5) / .08, 0, 1) * U.clamp((.92 - p) / .12, 0, 1), '!');
    },

    /* USINES — le bras robot du contrôle-qualité tamponne le dino :
       TOC ! CONFORME. (il repartira sans payer) */
    usines(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const desce = U.clamp((p - .15) / .3, 0, 1);
      const frappe = U.clamp((p - .5) / .08, 0, 1);
      const remonte = U.clamp((p - .62) / .3, 0, 1);
      /* v1.12a : le bras est ARTICULÉ (deux segments + coude en biais) —
         une simple ligne verticale passant devant le dino se lisait
         « poteau ». Il arrive du haut-GAUCHE, coude marqué, rivets. */
      const yArrive = -132 * s;
      const yBras = -460 * s + U.back(desce) * (yArrive + 460 * s) + frappe * 46 * s - remonte * 240 * s;
      const bx = fx - 4 * s;
      const coudeX = fx - 96 * s, coudeY = fy - 300 * s + (yBras + 460 * s) * .35;
      const sommetX = fx - 260 * s, sommetY = fy - 760 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.strokeStyle = '#5A6272'; ctx.lineWidth = 13 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sommetX, sommetY); ctx.lineTo(coudeX, coudeY); ctx.stroke();
      ctx.strokeStyle = '#434A58'; ctx.lineWidth = 10 * s;
      ctx.beginPath(); ctx.moveTo(coudeX, coudeY); ctx.lineTo(bx, fy + yBras); ctx.stroke();
      for (const [jx, jy] of [[sommetX, sommetY], [coudeX, coudeY]])
        Art.circ(ctx, jx, jy, 8 * s, '#8A93A8', '#333A48', 2.4 * s);
      Art.circ(ctx, bx, fy + yBras - 26 * s, 7 * s, '#8A93A8', '#333A48', 2.2 * s);
      Art.rr(ctx, bx - 24 * s, fy + yBras, 48 * s, 26 * s, 7 * s, '#D8DEE8', '#333A48', 2.6 * s);
      Art.rr(ctx, bx - 17 * s, fy + yBras + 6 * s, 34 * s, 14 * s, 4 * s, '#FF5E7E', '#333A48', 2 * s);
      ctx.restore();
      /* l'étiquette CONFORME imprimée au-dessus du dos */
      if (p >= .55 && p < .9) {
        const k = U.clamp((p - .55) / .07, 0, 1) * U.clamp((.9 - p) / .1, 0, 1);
        ctx.save();
        ctx.globalAlpha = k;
        Art.rr(ctx, fx - 46 * s, fy - 170 * s, 92 * s, 30 * s, 8 * s, 'rgba(77,225,160,0.95)', '#1D5A34', 2.4 * s);
        Art.txt(ctx, T('CONFORME'), fx, fy - 154 * s, { police: F_LOGO, size: 13, fill: '#12341F', gras: true, s, lw: 0 });
        ctx.restore();
        GAGS._bang(ctx, fx + 78 * s, fy - 152 * s, s, T('TOC !'), k);
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 62 * s, s, t,
        U.clamp((p - .52) / .08, 0, 1) * U.clamp((.95 - p) / .1, 0, 1), '!');
    },

    /* NÉON — la pince du salon d'arcade tente le dino, referme sur une
       pièce à la place : GAGNÉ ! (consolation, catégorie jackpot) */
    neon(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const desce = U.clamp((p - .15) / .32, 0, 1);
      const serre = U.clamp((p - .54) / .1, 0, 1);
      const remonte = U.clamp((p - .68) / .3, 0, 1);
      const cx = hx + 8 * s;
      const yArrive = hy - 96 * s;
      const cy = fy - 480 * s + U.back(desce) * (yArrive - (fy - 480 * s)) - remonte * 330 * s;
      /* v1.12a : le câble de la pince d'arcade — chainettes (tirets) et
         léger balancement : il se lit « griffe suspendue », plus « poteau » */
      const bal = Math.sin(t * 1.8) * 14 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.strokeStyle = '#8A93A8'; ctx.lineWidth = 3 * s;
      ctx.setLineDash([9 * s, 7 * s]);
      ctx.beginPath(); ctx.moveTo(cx + bal * 2.4, cy - 500 * s); ctx.lineTo(cx + bal, cy); ctx.stroke();
      ctx.setLineDash([]);
      Art.glow(ctx, cx, cy + 10 * s, 48 * s, '#FF7AD9', .28 + Math.sin(t * 6) * .06);
      Art.rr(ctx, cx - 14 * s, cy - 10 * s, 28 * s, 18 * s, 5 * s, '#C9D4EE', '#5E6E8E', 2.4 * s);
      for (const cote of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + cote * 10 * s, cy + 6 * s);
        ctx.rotate(cote * (.55 - serre * .42));
        ctx.strokeStyle = '#C9D4EE'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cote * 9 * s, 38 * s); ctx.stroke();
        ctx.strokeStyle = '#FF7AD9'; ctx.lineWidth = 2.6 * s;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cote * 9 * s, 38 * s); ctx.stroke();
        ctx.restore();
      }
      /* elle repart avec une pièce à la place du dino */
      if (serre > 0) {
        Art.glow(ctx, cx, cy + 46 * s, 24 * s, '#FFD23F', .5);
        Art.circ(ctx, cx, cy + 46 * s, 11 * s, '#FFD84D', '#B8860B', 2.4 * s);
        Art.txt(ctx, '$', cx, cy + 46 * s, { police: F_LOGO, size: 10, fill: '#8A6A1A', s, gras: true, lw: 0 });
      }
      ctx.restore();
      if (serre > 0)
        GAGS._bang(ctx, cx + 84 * s, cy + 40 * s, s, T('GAGNÉ !'),
          U.clamp((p - .58) / .08, 0, 1) * U.clamp((.95 - p) / .12, 0, 1));
      GAGS._sursaut(ctx, hx + 34 * s, hy - 64 * s, s, t,
        U.clamp((p - .5) / .08, 0, 1) * U.clamp((.92 - p) / .12, 0, 1), '!');
    },

    /* VILLE — le pigeon paparazzi mitraille le dino : CLIC ! la photo
       s'envole avec lui (une dans la lucarne, c'est déjà trop) */
    ville(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const arrive = U.clamp(p / .3, 0, 1);
      const part = U.clamp((p - .6) / .4, 0, 1);
      const px = fx + 420 * s - arrive * 320 * s + U.back(part) * 560 * s;
      const py = hy - 118 * s + Math.sin(t * 4) * 6 * s - part * 170 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(px, py);
      /* v1.13.1 — ORIENTATION : le pigeon ARRIVE en volant vers la GAUCHE
         (de fx+420 à fx+100) puis REPART vers la DROITE (+560). Dessiné
         bec à droite, il survolait le dino à reculons. Face à gauche à
         l'arrivée et pendant le shooting, retourné face à droite au
         départ — dans le sens du mouvement, à chaque instant. */
      if (p < .6) ctx.scale(-1, 1);
      const flap = Math.sin(t * 14) * .7;
      ctx.save();
      ctx.rotate(-.3 + flap * .5);
      Art.ell(ctx, -10 * s, -14 * s, 22 * s, 9 * s, '#9A94B8', '#4A4468', 2.2 * s);
      ctx.restore();
      Art.ell(ctx, 0, 0, 15 * s, 11 * s, '#B8B2D0', '#4A4468', 2.2 * s);
      Art.circ(ctx, 12 * s, -8 * s, 7 * s, '#C9C4E0', '#4A4468', 2 * s);
      Art.poly(ctx, [[17 * s, -8 * s], [26 * s, -5 * s], [17 * s, -3 * s]], '#E8A0B8', '#4A4468', 1.4 * s);
      Art.eye(ctx, 13 * s, -9 * s, 1.6 * s, { vx: .3 });
      ctx.save();
      ctx.translate(2 * s, 4 * s);
      ctx.rotate(.15);
      Art.rr(ctx, -7 * s, -6 * s, 16 * s, 12 * s, 3 * s, '#3A3450', '#241D33', 1.8 * s);
      Art.circ(ctx, 11 * s, 0, 5 * s, '#5E6E8E', '#241D33', 1.6 * s);
      ctx.restore();
      ctx.restore();
      /* LE FLASH */
      if (p > .46 && p < .6) {
        const k = Math.max(0, 1 - Math.abs(p - .5) / .05);
        ctx.save();
        ctx.globalAlpha = k * .85;
        Art.glow(ctx, hx + 16 * s, hy - 30 * s, 130 * s, '#FFFFFF', .8);
        ctx.fillStyle = 'rgba(255,255,255,' + (k * .18).toFixed(2) + ')';
        ctx.fillRect(fx - 700 * s, fy - 700 * s, 1400 * s, 800 * s);
        ctx.restore();
        GAGS._bang(ctx, hx + 84 * s, hy - 118 * s, s, T('CLIC !'), k);
      }
      /* la photo s'envole avec le pigeon */
      if (p >= .6) {
        const k = U.clamp((p - .6) / .06, 0, 1) * U.clamp((1 - p) / .12, 0, 1);
        ctx.save();
        ctx.globalAlpha = k;
        Art.rr(ctx, px + 14 * s, py + 8 * s, 22 * s, 18 * s, 2 * s, '#FFFFFF', '#8A93A8', 1.8 * s);
        ctx.save();
        ctx.translate(px + 25 * s, py + 24 * s);
        /* v1.13.1 — la photo montre le dino comme en jeu : il court vers la
           droite, GagFig.dino le peint vers la gauche → miroir. */
        ctx.scale(-1, 1);
        GagFig.dino(ctx, 0, 0, .3 * s, pal.accent, pal.contour);
        ctx.restore();
        ctx.restore();
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 64 * s, s, t,
        U.clamp((p - .48) / .07, 0, 1) * U.clamp((.9 - p) / .12, 0, 1), '!');
    },

    /* CYBERPUNK — le drone livreur descend un colis sous le museau du
       dino… puis se ravise et remporte tout : REFUSÉ ! (signature manquante) */
    cyberpunk(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const desce = U.clamp((p - .12) / .3, 0, 1);
      const remonte = U.clamp((p - .72) / .28, 0, 1);
      const dx = hx + 66 * s;
      const yArrive = hy - 150 * s;
      const dy = fy - 420 * s + U.back(desce) * (yArrive - (fy - 420 * s)) - remonte * 400 * s;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(dx, dy);
      Art.glow(ctx, 0, 0, 42 * s, '#7EE0FF', .25 + Math.sin(t * 8) * .05);
      Art.rr(ctx, -22 * s, -12 * s, 44 * s, 22 * s, 8 * s, '#3A4458', '#1A2234', 2.4 * s);
      Art.circ(ctx, 0, 4 * s, 6 * s, '#7EE0FF', '#1A2234', 2 * s);
      for (const rt of [[-30, -14], [30, -14], [-30, 8], [30, 8]]) {
        Art.rr(ctx, rt[0] * s - 2 * s, rt[1] * s - 1.4 * s, 4 * s, 2.8 * s, 1.4 * s, '#8A93A8', null);
        ctx.save();
        ctx.translate(rt[0] * s, rt[1] * s);
        ctx.rotate(t * 30);
        ctx.strokeStyle = 'rgba(126,224,255,0.6)'; ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.moveTo(-11 * s, 0); ctx.lineTo(11 * s, 0); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      /* le fil + le colis : descend vers le museau, puis repart */
      const bas = U.clamp((p - .4) / .2, 0, 1);
      const repart = U.clamp((p - .62) / .18, 0, 1);
      if ((bas > 0 && bas < 1) || (repart > 0 && repart < 1)) {
        const y0c = dy + 16 * s, y1c = hy - 30 * s;
        const cy2 = repart > 0 ? y1c + (y0c - y1c) * U.back(repart) : y0c + (y1c - y0c) * bas;
        ctx.save();
        ctx.globalAlpha = e.vis;
        ctx.strokeStyle = '#8A93A8'; ctx.lineWidth = 1.8 * s;
        ctx.beginPath(); ctx.moveTo(dx, dy + 12 * s); ctx.lineTo(dx, cy2 - 12 * s); ctx.stroke();
        Art.rr(ctx, dx - 15 * s, cy2 - 12 * s, 30 * s, 24 * s, 4 * s, '#C8985A', '#6A4A24', 2.2 * s);
        Art.line(ctx, dx - 15 * s, cy2, dx + 15 * s, cy2, '#6A4A24', 1.8 * s);
        Art.line(ctx, dx, cy2 - 12 * s, dx, cy2 + 12 * s, '#6A4A24', 1.8 * s);
        Art.rr(ctx, dx + 8 * s, cy2 - 8 * s, 18 * s, 10 * s, 2 * s, '#FF7AD9', '#241D33', 1.2 * s);
        ctx.restore();
        if (repart > .5)
          GAGS._bang(ctx, dx + 84 * s, cy2 - 44 * s, s, T('REFUSÉ !'),
            U.clamp((repart - .5) / .3, 0, 1) * U.clamp((1 - p) / .1, 0, 1));
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 64 * s, s, t,
        U.clamp((p - .5) / .08, 0, 1) * U.clamp((.9 - p) / .12, 0, 1), '?');
    },

    /* MAGIQUE — un mini portail lâche un chapeau de sorcier qui se pose
       sur la tête du dino : TA-DA ! (puis le portail le récupère) */
    magique(ctx, pal, s, t, p, fx, fy, hx, hy) {
      const e = GAGS._env(p);
      const px = hx + 2 * s, pyTop = hy - 192 * s;
      const ouvre = U.clamp(p / .18, 0, 1) * U.clamp((1 - p) / .16, 0, 1);
      ctx.save();
      ctx.globalAlpha = ouvre;
      Art.glow(ctx, px, pyTop, 62 * s, '#C89BFF', .35);
      ctx.strokeStyle = '#C89BFF'; ctx.lineWidth = 5 * s;
      ctx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const a = i / 26 * Math.PI * 2;
        const rr2 = (46 + Math.sin(a * 3 + t * 4) * 6) * s;
        const X = px + Math.cos(a + t * 2.2) * rr2, Y = pyTop + Math.sin(a + t * 2.2) * rr2 * .6;
        i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      }
      ctx.closePath(); ctx.stroke();
      for (let i = 0; i < 4; i++)
        Art.star(ctx, px + Math.cos(t * 2 + i * 1.6) * 54 * s, pyTop + Math.sin(t * 1.7 + i * 2.3) * 30 * s, 5 * s, t * 3 + i, '#FFE14D', null);
      ctx.restore();
      /* le chapeau : chute, pose sur la tête, remontée */
      const ch = U.clamp((p - .22) / .24, 0, 1);
      const env2 = U.clamp((p - .58) / .26, 0, 1);
      const yStart = pyTop + 6 * s, yTete = hy - 46 * s;
      let hyC = yStart + (yTete - yStart) * U.back(ch);
      if (env2 > 0) hyC = yTete + (yStart - yTete) * U.back(env2);
      const pose = ch >= 1 && env2 <= 0;
      ctx.save();
      ctx.globalAlpha = e.vis;
      ctx.translate(px, hyC);
      ctx.rotate(pose ? Math.sin(t * 5) * .05 : ch * .35 * (1 - ch * .5));
      Art.glow(ctx, 0, -12 * s, 34 * s, '#C89BFF', .18);
      Art.ell(ctx, 0, 0, 34 * s, 8 * s, '#6A3EA8', '#241D33', 2.4 * s);
      ctx.beginPath();
      ctx.moveTo(-22 * s, -2 * s);
      ctx.quadraticCurveTo(-6 * s, -16 * s, 4 * s, -52 * s);
      ctx.quadraticCurveTo(16 * s, -22 * s, 22 * s, -2 * s);
      ctx.closePath();
      ctx.fillStyle = '#7E4EC4'; ctx.fill();
      ctx.strokeStyle = '#241D33'; ctx.lineWidth = 2.4 * s; ctx.stroke();
      Art.star(ctx, 2 * s, -24 * s, 5 * s, .4, '#FFE14D', null);
      Art.circ(ctx, -8 * s, -34 * s, 2.6 * s, '#FFE14D', null);
      ctx.restore();
      if (pose) {
        const k = U.clamp((p - .46) / .08, 0, 1) * U.clamp((.86 - p) / .12, 0, 1);
        GAGS._bang(ctx, hx + 82 * s, hy - 116 * s, s, T('TA-DA !'), k);
        for (let i = 0; i < 5; i++) {
          const a = t * 3 + i * 1.3;
          Art.star(ctx, hx + Math.cos(a) * 46 * s, hy - 46 * s + Math.sin(a * 1.4) * 26 * s, 4 * s, t * 2 + i, '#C89BFF', null);
        }
      }
      GAGS._sursaut(ctx, hx + 34 * s, hy - 76 * s, s, t,
        U.clamp((p - .5) / .08, 0, 1) * U.clamp((.92 - p) / .12, 0, 1), '!');
    },
  },

  /* ---------- l'ordonnanceur des événements ----------
     _plan : ce que l'époque en cours a tiré (interactif garanti + easter
     eggs à ~45 %) ; _actifs : les scènes en cours de déroulement. */
  _plan: null,
  _actifs: [],

  resetEpoque() {
    GAGS._plan = null;
    GAGS._actifs = [];
  },

  _majPlan(J) {
    const eraId = J.era && J.era.id;
    const scenes = GAGS[eraId] || [];
    const plan = { eraIdx: J.eraIdx, interact: null, eggs: [] };
    if (eraId !== 'original' && scenes.length >= 2 && GAGS.INTERACTIFS && GAGS.INTERACTIFS[eraId]) {
      /* frontières d'époque : tous les 2600 m (cf. Jeu.majPartie) — on
         planifie dans la première moitié de l'époque, loin du boss des
         260 derniers mètres et de la transition d'entrée */
      const debut = Math.floor(J.dist / 2600) * 2600;
      const itDist = debut + U.rand(320, 1450);
      plan.interact = { dist: itDist, fait: false };
      for (let i = 0; i < 2; i++) {
        if (U.chance(.45)) {
          let d = debut + U.rand(450, 1650);
          if (Math.abs(d - itDist) < 260) d += 260;   /* pas deux événements collés */
          if (plan.eggs.length && Math.abs(d - plan.eggs[0].dist) < 260) d += 260;
          d = Math.min(d, debut + 1650);              /* jamais dans la zone du boss */
          plan.eggs.push({ idx: i, dist: d, fait: false });
        }
      }
    }
    GAGS._plan = plan;
    GAGS._dbgPlan = (GAGS._dbgPlan || 0) + 1;   /* sonde de test */
  },

  /* appelé par Jeu.majPartie (2D) et M3D.majPartie (3D) — vU = vitesse
     en unités monde/s (3D uniquement) */
  maj(J, dt, vU) {
    if (!J.infini || J.original || J.etat !== 'joue') return;
    if (!GAGS._plan || GAGS._plan.eraIdx !== J.eraIdx) GAGS._majPlan(J);
    const plan = GAGS._plan;
    if (!plan) return;
    /* l'interactif garanti de l'époque : 1 fois par tableau */
    if (plan.interact && !plan.interact.fait && J.dist >= plan.interact.dist) {
      plan.interact.fait = true;
      GAGS._actifs.push({ type: 'it', eraIdx: J.eraIdx, t: 0, duree: U.rand(5.2, 6) });
      GAGS._dbgIt = (GAGS._dbgIt || 0) + 1;   /* sonde de test */
      try { Au.gag(); } catch (err) { }
    }
    /* les easter eggs tirés au sort de l'époque */
    for (const eg of plan.eggs) {
      if (eg.fait || J.dist < eg.dist) continue;
      eg.fait = true;
      GAGS._actifs.push({
        type: 'egg', eraIdx: J.eraIdx, idx: eg.idx, t: 0,
        sens: U.chance(.5) ? 1 : -1, cote: U.rand(0, 90),        /* 3D : côté + écart */
        d: 2350,                                                  /* 3D : profondeur d'apparition */
        x: J.W + 480 * J.s,                                       /* 2D : hors écran à droite */
      });
      GAGS._dbgEgg = (GAGS._dbgEgg || 0) + 1;   /* sonde de test */
    }
    /* l'avancement des scènes en cours */
    for (const a of GAGS._actifs) {
      a.t += dt;
      if (a.type === 'egg') {
        if (J.mode3d && vU) a.d -= vU * dt;
        else a.x -= J.v * .55 * dt;   /* v1.12a : parallaxe premier plan — ça passe VITE, en grand */
      }
    }
    GAGS._actifs = GAGS._actifs.filter((a) => {
      if (a.eraIdx !== J.eraIdx) return false;   /* époque tournée : on laisse filer */
      if (a.type === 'it') return a.t < a.duree;
      return J.mode3d ? a.d > 30 : a.x > -640 * J.s;
    });
  },

  /* le gag interactif : dessiné PAR-DESSUS le dino (chapeau sur la
     tête, flash dans les yeux…), ancré pattes + tête, 2D comme 3D */
  dessineInteractif(ctx, J) {
    if (!J.infini || J.original) return;
    for (const a of GAGS._actifs) {
      if (a.type !== 'it' || a.eraIdx !== J.eraIdx) continue;
      const peintre = GAGS.INTERACTIFS && GAGS.INTERACTIFS[J.era && J.era.id];
      if (!peintre) continue;
      const p = U.clamp(a.t / a.duree, 0, 1);
      let fx, fy, hx, hy, sc;
      const g = (typeof CHEATS !== 'undefined' && CHEATS.geant) ? 1.35
        : ((typeof CHEATS !== 'undefined' && CHEATS.minus) ? .72 : 1);   /* codes déco suivis */
      if (J.mode3d && typeof M3D !== 'undefined') {
        const d = J.dino;
        const pf = M3D.proj(d.zw, d.alt, 0);
        const ph = M3D.proj(d.zw, d.alt + 112 * g, 0);   /* v1.12a : 100 → 112 — tête vue de dos */
        fx = pf.x; fy = pf.y; hx = ph.x; hy = ph.y;
        sc = M3D.pk(0) * 1.05 * g;
      } else {
        fx = J.dino.x; fy = J.dino.y;
        hx = J.dino.x + 30 * J.s * g; hy = J.dino.y - 92 * J.s * g;
        sc = J.s * g;
      }
      GAGS._dbgItDessin = (GAGS._dbgItDessin || 0) + 1;   /* sonde de test */
      ctx.save();
      try { peintre(ctx, J.pal, sc, J.t, p, fx, fy, hx, hy); }
      catch (err) { /* filet : un gag ne casse JAMAIS le rendu */ }
      ctx.restore();
    }
  },
});
