/* DINOCHRONO v1.3 — dessins des obstacles NOCTURNES (cycle jour/nuit)
   Convention identique aux autres dessins : (ctx, o, pal, s, t),
   origine au pied-centre de l'obstacle, o.w/o.h = boîte de collision.
   Particularité : silhouettes sombres + YEUX LUMINEUX (lisibles la nuit). */
'use strict';

const DessinsObstaclesNuit = {

  /* ---- silhouettes à yeux luisants (partagées entre époques via def.c) ---- */
  raptor_nuit(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = o.c || '#2C3A5E', c2 = o.c2 || '#222E4E', n = pal.contour;
    const pas = Math.sin(t * 11);
    // queue
    Art.poly(ctx, [[-w * .5, -h * .62], [-w * .95, -h * .78], [-w * .55, -h * .5]], c, n, 3 * s);
    // corps
    Art.ell(ctx, 0, -h * .55, w * .42, h * .3, c, n, 3 * s);
    // cou + tête
    Art.poly(ctx, [[w * .18, -h * .55], [w * .3, -h * .95], [w * .62, -h * .92]], c, n, 2.6 * s);
    Art.ell(ctx, w * .5, -h * .9, w * .16, h * .1, c, n, 2.6 * s);
    // mâchoire
    Art.poly(ctx, [[w * .38, -h * .86], [w * .75, -h * .84], [w * .4, -h * .78]], '#1A2340', n, 2 * s);
    // yeux luisants
    Art.glow(ctx, w * .56, -h * .93, 9 * s, '#FFE14D', .8);
    Art.circ(ctx, w * .56, -h * .93, 3.4 * s, '#FFE14D', null);
    Art.circ(ctx, w * .44, -h * .92, 2.6 * s, '#FFD23F', null);
    // pattes en course
    Art.line(ctx, -w * .12, -h * .3, -w * .12 + pas * w * .14, 0, c2, 5 * s);
    Art.line(ctx, w * .14, -h * .3, w * .14 - pas * w * .14, 0, c2, 5 * s);
    // bras courts
    Art.line(ctx, w * .16, -h * .6, w * .34, -h * .44, c2, 4 * s);
    Art.matiere(null);
  },

  champi_lum(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « bois » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('bois');
    const w = o.w * s, h = o.h * s, c = o.c || '#5B8F6E', n = pal.contour;
    const pulse = .6 + Math.sin(t * 2.6) * .25;
    // pied
    Art.rr(ctx, -w * .18, -h * .55, w * .36, h * .55, w * .15, '#E8DFC8', n, 2.8 * s);
    Art.eye(ctx, -w * .07, -h * .3, 4 * s, { vx: .3 });
    Art.eye(ctx, w * .13, -h * .3, 4 * s, { vx: .3 });
    // chapeau
    Art.ell(ctx, 0, -h * .62, w * .5, h * .34, c, n, 3 * s);
    // points phosphorescents
    const pts = [[-w * .26, -h * .66], [0, -h * .78], [w * .24, -h * .62], [-w * .1, -h * .56]];
    for (const [px, py] of pts) {
      Art.glow(ctx, px, py, 10 * s, o.lum || '#7CFFB0', .55 * pulse);
      Art.circ(ctx, px, py, 4.2 * s, o.lum || '#7CFFB0', null);
    }
    Art.matiere(null);
  },

  chauvesouris(ctx, o, pal, s, t) {
    /* v1.15.4 : matière plume sur la silhouette nocturne (retour client) */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, c = o.c || '#3A4668', c2 = o.c2 || '#2C3752', n = pal.contour;
    const bat = Math.sin(t * 12) * .55;
    // ailes
    for (const cote of [-1, 1]) {
      ctx.save();
      ctx.translate(-w * .05, -h * .6);
      ctx.rotate(cote * bat * .5);
      Art.poly(ctx, [[0, 0], [cote * w * .52, -h * .42], [cote * w * .4, -h * .06], [0, h * .12]], c2, n, 2.6 * s);
      ctx.restore();
    }
    // corps + tête
    Art.ell(ctx, 0, -h * .52, w * .17, h * .34, c, n, 2.6 * s);
    Art.circ(ctx, 0, -h * .88, w * .12, c, n, 2.4 * s);
    Art.poly(ctx, [[-w * .1, -h * .98], [-w * .06, -h * 1.12], [-w * .02, -h * .96]], c, n, 2 * s);
    Art.poly(ctx, [[w * .1, -h * .98], [w * .06, -h * 1.12], [w * .02, -h * .96]], c, n, 2 * s);
    // yeux luisants
    Art.glow(ctx, -w * .05, -h * .88, 7 * s, '#8AFFE0', .8);
    Art.circ(ctx, -w * .05, -h * .88, 2.6 * s, '#8AFFE0', null);
    Art.glow(ctx, w * .06, -h * .88, 7 * s, '#8AFFE0', .8);
    Art.circ(ctx, w * .06, -h * .88, 2.6 * s, '#8AFFE0', null);
    // crocs
    Art.poly(ctx, [[-w * .04, -h * .76], [0, -h * .68], [w * .04, -h * .76]], '#FFFFFF', null, 1.6 * s);
    Art.matiere(null);
  },

  scorpion_nuit(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = '#3A2E52', c2 = '#2C2242', n = pal.contour;
    // corps segmenté
    Art.ell(ctx, -w * .08, -h * .42, w * .3, h * .3, c, n, 2.8 * s);
    Art.ell(ctx, w * .16, -h * .4, w * .2, h * .24, c, n, 2.6 * s);
    // pinces
    for (const dy of [-h * .18, -h * .55]) {
      Art.ell(ctx, w * .38, dy, w * .13, h * .1, c2, n, 2.2 * s);
      Art.line(ctx, w * .28, -h * .42, w * .38, dy, c2, 4 * s);
    }
    // queue arquée
    ctx.save();
    ctx.strokeStyle = c2; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * .34, -h * .45);
    ctx.quadraticCurveTo(-w * .62, -h * .9, -w * .42, -h * 1.15); ctx.stroke();
    ctx.restore();
    // dard luisant
    Art.glow(ctx, -w * .42, -h * 1.15, 10 * s, '#FF7E5E', .85);
    Art.circ(ctx, -w * .42, -h * 1.15, 4.4 * s, '#FF7E5E', null);
    // yeux
    Art.glow(ctx, w * .2, -h * .52, 6 * s, '#FFE14D', .7);
    Art.circ(ctx, w * .2, -h * .52, 2.4 * s, '#FFE14D', null);
    // pattes
    for (let i = 0; i < 3; i++)
      Art.line(ctx, -w * .1 + i * w * .12, -h * .2, -w * .24 + i * w * .2, 0, c2, 3 * s);
    Art.matiere(null);
  },

  momie(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « tissu » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('tissu');
    const w = o.w * s, h = o.h * s, c = '#E8E0C8', n = pal.contour;
    const bal = Math.sin(t * 2.2) * .12;
    ctx.save(); ctx.rotate(bal * .5); ctx.translate(0, Math.abs(bal) * h * .03);
    // corps
    Art.rr(ctx, -w * .34, -h * .92, w * .68, h * .92, w * .3, c, n, 3 * s);
    // bandelettes
    ctx.strokeStyle = '#C9BC9E'; ctx.lineWidth = 3.4 * s;
    for (let i = 0; i < 7; i++) {
      const y = -h * .88 + i * h * .12;
      ctx.beginPath(); ctx.moveTo(-w * .34, y);
      ctx.quadraticCurveTo(w * .1, y - h * .06, w * .34, y - h * .1); ctx.stroke();
    }
    // bras tendus devant
    Art.line(ctx, -w * .2, -h * .55, w * .55, -h * .42, c, w * .16);
    Art.line(ctx, -w * .2, -h * .62, w * .5, -h * .58, c, w * .16);
    // un œil qui perce les bandelettes
    Art.glow(ctx, w * .08, -h * .78, 9 * s, '#8AFFE0', .85);
    Art.circ(ctx, w * .08, -h * .78, 3.6 * s, '#8AFFE0', null);
    ctx.restore();
    Art.matiere(null);
  },

  loup_nuit(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = o.c || '#3A4258', c2 = o.c2 || '#2C3346', n = pal.contour;
    // arrière-train assis
    Art.ell(ctx, -w * .22, -h * .34, w * .26, h * .34, c, n, 3 * s);
    // avant / poitrail
    Art.rr(ctx, -w * .3, -h * .72, w * .34, h * .5, w * .12, c, n, 2.8 * s);
    // cou + tête levée (hurlement)
    Art.poly(ctx, [[-w * .12, -h * .72], [w * .1, -h * .98], [w * .34, -h * .92]], c, n, 2.6 * s);
    Art.ell(ctx, w * .3, -h * .92, w * .14, h * .1, c, n, 2.4 * s);
    // museau pointé vers le ciel
    Art.poly(ctx, [[w * .22, -h * .98], [w * .3, -h * 1.14], [w * .38, -h * .96]], c, n, 2.2 * s);
    // gueule ouverte
    Art.poly(ctx, [[w * .26, -h * 1.02], [w * .36, -h * 1.06], [w * .28, -h * .94]], c2, null, 1.6 * s);
    // oreilles
    Art.poly(ctx, [[w * .18, -h * .98], [w * .2, -h * 1.12], [w * .3, -h * 1.0]], c, n, 2 * s);
    Art.poly(ctx, [[w * .32, -h * .99], [w * .4, -h * 1.1], [w * .42, -h * .96]], c, n, 2 * s);
    // œil luisant
    Art.glow(ctx, w * .24, -h * .94, 8 * s, '#FFE14D', .85);
    Art.circ(ctx, w * .24, -h * .94, 3 * s, '#FFE14D', null);
    // queue
    Art.poly(ctx, [[-w * .46, -h * .3], [-w * .62, -h * .44], [-w * .48, -h * .2]], c2, n, 2.6 * s);
    // pattes avant
    Art.line(ctx, -w * .06, -h * .5, -w * .04, 0, c2, 5 * s);
    Art.line(ctx, -w * .2, -h * .34, -w * .24, 0, c2, 5 * s);
    Art.matiere(null);
  },

  lanterne_nuit(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, n = pal.contour;
    const flam = .7 + Math.sin(t * 9) * .3;
    // anse
    ctx.beginPath(); ctx.arc(0, -h * 1.02, w * .3, Math.PI, 0);
    ctx.strokeStyle = '#4A4038'; ctx.lineWidth = 3.4 * s; ctx.stroke();
    // cadre
    Art.rr(ctx, -w * .4, -h * .92, w * .8, h * .78, w * .12, '#4A4038', n, 2.6 * s);
    Art.rr(ctx, -w * .44, -h * .18, w * .88, h * .18, w * .08, '#3C342C', n, 2.4 * s);
    // verre lumineux
    Art.glow(ctx, 0, -h * .52, h * .38, '#FFB84D', .75 * flam);
    Art.rr(ctx, -w * .3, -h * .84, w * .6, h * .6, w * .1, U.hexA('#FFD08A', .95), null);
    // petite flamme
    Art.glow(ctx, 0, -h * .4, 8 * s, '#FFE14D', .9 * flam);
    Art.ell(ctx, 0, -h * .42, w * .08, h * .1, '#FFE14D', null);
    // reflet lune
    Art.circ(ctx, w * .16, -h * .72, w * .07, 'rgba(255,255,255,.7)', null);
    Art.matiere(null);
  },

  fantome(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « tissu » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('tissu');
    const w = o.w * s, h = o.h * s, c = o.c || '#DCE6F8', n = pal.contour;
    const ond = Math.sin(t * 3.4);
    // corps flottant
    ctx.save();
    ctx.translate(0, ond * h * .04);
    ctx.globalAlpha = .88;
    ctx.beginPath();
    ctx.moveTo(-w * .42, -h * .45);
    ctx.arc(0, -h * .45, w * .42, Math.PI, 0);
    ctx.lineTo(w * .42, -h * .08);
    // bas ondulant
    for (let i = 3; i >= 0; i--) {
      const x = w * .42 * (i * 2 / 3 - 1);
      const y = -h * .08 + (i % 2 ? h * .12 : h * .04) + ond * h * .03;
      ctx.quadraticCurveTo(x + w * .14, y, x, -h * .08 + h * .02);
    }
    ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = U.hexA('#9EB0D8', .9); ctx.lineWidth = 2.6 * s; ctx.stroke();
    ctx.globalAlpha = 1;
    // yeux luisants
    Art.glow(ctx, -w * .16, -h * .52, 9 * s, '#5EE0FF', .9);
    Art.circ(ctx, -w * .16, -h * .52, 4.6 * s, '#5EE0FF', null);
    Art.glow(ctx, w * .16, -h * .52, 9 * s, '#5EE0FF', .9);
    Art.circ(ctx, w * .16, -h * .52, 4.6 * s, '#5EE0FF', null);
    // bouche en O surprise
    Art.circ(ctx, 0, -h * .3, w * .08, '#8AA4CC', null);
    ctx.restore();
    Art.matiere(null);
  },

  chouette(ctx, o, pal, s, t) {
    /* v1.15.4 : matière plume sur la silhouette nocturne (retour client) */
    Art.matiere('plume');
    const w = o.w * s, h = o.h * s, c = o.c || '#5A4A72', c2 = o.c2 || '#483A5E', n = pal.contour;
    const bat = Math.sin(t * 6) * .3;
    // ailes
    for (const cote of [-1, 1]) {
      ctx.save(); ctx.translate(cote * w * .3, -h * .55); ctx.rotate(cote * bat);
      Art.ell(ctx, cote * w * .12, 0, w * .22, h * .3, c2, n, 2.4 * s);
      ctx.restore();
    }
    // corps rond
    Art.ell(ctx, 0, -h * .5, w * .34, h * .48, c, n, 2.8 * s);
    // houppes
    Art.poly(ctx, [[-w * .26, -h * .88], [-w * .3, -h * 1.06], [-w * .1, -h * .92]], c, n, 2.2 * s);
    Art.poly(ctx, [[w * .26, -h * .88], [w * .3, -h * 1.06], [w * .1, -h * .92]], c, n, 2.2 * s);
    // plastron
    Art.ell(ctx, 0, -h * .34, w * .18, h * .22, c2, null);
    // ÉNORMES yeux luisants
    for (const ex of [-w * .14, w * .14]) {
      Art.glow(ctx, ex, -h * .74, 12 * s, '#FFE14D', .9);
      Art.circ(ctx, ex, -h * .74, 8.4 * s, '#FFE14D', null);
      Art.circ(ctx, ex, -h * .74, 3.6 * s, '#241D33', null);
    }
    // bec
    Art.tri(ctx, 0, -h * .6, w * .1, h * .1, '#E8A94D', n, 2 * s);
    // serres
    Art.line(ctx, -w * .12, -h * .06, -w * .12, 0, '#E8A94D', 3.6 * s);
    Art.line(ctx, w * .12, -h * .06, w * .12, 0, '#E8A94D', 3.6 * s);
    Art.matiere(null);
  },

  coyote(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = '#8A745A', c2 = '#6E5C46', n = pal.contour;
    // arrière-train
    Art.ell(ctx, -w * .26, -h * .3, w * .24, h * .3, c, n, 2.8 * s);
    // corps
    Art.ell(ctx, 0, -h * .48, w * .3, h * .26, c, n, 2.8 * s);
    // tête levée, gueule ouverte vers la lune
    Art.poly(ctx, [[w * .18, -h * .6], [w * .3, -h * .92], [w * .5, -h * .86]], c, n, 2.6 * s);
    Art.ell(ctx, w * .46, -h * .86, w * .13, h * .09, c, n, 2.4 * s);
    Art.poly(ctx, [[w * .4, -h * .93], [w * .52, -h * 1.02], [w * .54, -h * .88]], c2, n, 2 * s);
    // oreilles
    Art.poly(ctx, [[w * .22, -h * .9], [w * .26, -h * 1.08], [w * .36, -h * .92]], c, n, 2.2 * s);
    // œil luisant
    Art.glow(ctx, w * .4, -h * .88, 8 * s, '#FFE14D', .85);
    Art.circ(ctx, w * .4, -h * .88, 3 * s, '#FFE14D', null);
    // queue touffue
    Art.poly(ctx, [[-w * .48, -h * .28], [-w * .66, -h * .5], [-w * .5, -h * .14]], c2, n, 2.6 * s);
    // pattes
    Art.line(ctx, -w * .34, -h * .12, -w * .34, 0, c2, 4.6 * s);
    Art.line(ctx, w * .1, -h * .26, w * .12, 0, c2, 4.6 * s);
    Art.matiere(null);
  },

  bandit(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = '#5A4A38', n = pal.contour;
    // jambes / manteau
    Art.rr(ctx, -w * .3, -h * .5, w * .6, h * .5, w * .1, c, n, 2.8 * s);
    // manteau
    Art.poly(ctx, [[-w * .38, -h * .5], [w * .38, -h * .5], [w * .26, -h * .82], [-w * .26, -h * .82]], c, n, 2.8 * s);
    // bras croisés
    Art.line(ctx, -w * .24, -h * .74, w * .2, -h * .6, '#4A3C2C', 5.5 * s);
    // tête sombre + bandeau masque
    Art.circ(ctx, 0, -h * .9, w * .2, '#C99B72', n, 2.4 * s);
    Art.rr(ctx, -w * .24, -h * .96, w * .48, h * .12, w * .05, '#2C241C', null);
    // yeux luisants derrière le masque
    Art.glow(ctx, -w * .09, -h * .9, 7 * s, '#FFE14D', .9);
    Art.circ(ctx, -w * .09, -h * .9, 2.8 * s, '#FFE14D', null);
    Art.glow(ctx, w * .09, -h * .9, 7 * s, '#FFE14D', .9);
    Art.circ(ctx, w * .09, -h * .9, 2.8 * s, '#FFE14D', null);
    // chapeau
    Art.rr(ctx, -w * .32, -h * 1.0, w * .64, h * .06, w * .03, '#2C241C', n, 2 * s);
    Art.rr(ctx, -w * .16, -h * 1.22, w * .32, h * .24, w * .06, '#2C241C', n, 2.4 * s);
    Art.matiere(null);
  },

  chat_nuit(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = '#2E2A3E', c2 = '#241F32', n = pal.contour;
    const bal = Math.sin(t * 2.8) * .16;
    // queue qui balance
    ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * .3, -h * .18);
    ctx.quadraticCurveTo(-w * .7, -h * .3 + bal * h * .5, -w * .58, -h * .72 + bal * h * .3);
    ctx.stroke(); ctx.restore();
    // corps assis
    Art.ell(ctx, 0, -h * .26, w * .26, h * .26, c, n, 2.8 * s);
    // tête
    Art.circ(ctx, w * .04, -h * .62, w * .2, c, n, 2.6 * s);
    // oreilles
    Art.poly(ctx, [[-w * .12, -h * .74], [-w * .1, -h * .96], [w * .02, -h * .78]], c, n, 2.2 * s);
    Art.poly(ctx, [[w * .18, -h * .74], [w * .2, -h * .96], [w * .08, -h * .78]], c, n, 2.2 * s);
    // yeux luisants
    Art.glow(ctx, -w * .03, -h * .64, 8 * s, '#8AFFE0', .9);
    Art.ell(ctx, -w * .03, -h * .64, 3.4 * s, 4.4 * s, '#8AFFE0', null);
    Art.glow(ctx, w * .13, -h * .64, 8 * s, '#8AFFE0', .9);
    Art.ell(ctx, w * .13, -h * .64, 3.4 * s, 4.4 * s, '#8AFFE0', null);
    // moustaches
    Art.line(ctx, w * .16, -h * .58, w * .4, -h * .62, 'rgba(255,255,255,.6)', 1.6 * s);
    Art.line(ctx, w * .16, -h * .56, w * .4, -h * .5, 'rgba(255,255,255,.6)', 1.6 * s);
    // pattes
    Art.rr(ctx, w * .06, -h * .12, w * .2, h * .12, w * .05, c2, n, 2.2 * s);
    Art.matiere(null);
  },

  rat_nuit(ctx, o, pal, s, t) {
    /* v1.15.4 : matière cuir sur la silhouette nocturne (retour client) */
    Art.matiere('cuir');
    const w = o.w * s, h = o.h * s, c = '#4E4458', c2 = '#3E3648', n = pal.contour;
    // queue
    ctx.save(); ctx.strokeStyle = '#C98A94'; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w * .38, -h * .34);
    ctx.quadraticCurveTo(-w * .8, -h * .2, -w * .72, -h * .6); ctx.stroke(); ctx.restore();
    // corps
    Art.ell(ctx, -w * .08, -h * .34, w * .34, h * .32, c, n, 2.8 * s);
    // tête + museau
    Art.ell(ctx, w * .26, -h * .38, w * .18, h * .2, c, n, 2.6 * s);
    Art.circ(ctx, w * .42, -h * .34, w * .08, c2, n, 2.2 * s);
    // oreilles
    Art.circ(ctx, w * .12, -h * .58, w * .12, c2, n, 2.2 * s);
    Art.circ(ctx, w * .3, -h * .58, w * .1, c2, n, 2 * s);
    // œil luisant
    Art.glow(ctx, w * .3, -h * .42, 7 * s, '#FF7E5E', .9);
    Art.circ(ctx, w * .3, -h * .42, 2.8 * s, '#FF7E5E', null);
    // moustaches + pattes
    Art.line(ctx, w * .48, -h * .32, w * .66, -h * .36, 'rgba(255,255,255,.55)', 1.4 * s);
    for (let i = 0; i < 3; i++) Art.line(ctx, -w * .2 + i * w * .16, -h * .1, -w * .24 + i * w * .16, 0, c2, 3 * s);
    Art.matiere(null);
  },

  hologramme_nuit(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « cristal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('cristal');
    const w = o.w * s, h = o.h * s, c = o.c || '#40E0FF';
    const flick = U.chance(.12) ? .4 : 1; // scintillement
    // socle émetteur
    Art.rr(ctx, -w * .3, -h * .12, w * .6, h * .12, w * .06, '#2C3444', pal.contour, 2.6 * s);
    Art.circ(ctx, 0, -h * .14, w * .08, '#5EE0FF', null);
    // panneau holographique translucide
    ctx.save();
    ctx.globalAlpha = .5 * flick;
    Art.rr(ctx, -w * .4, -h * .94, w * .8, h * .8, w * .1, U.hexA(c, .35), U.hexA(c, .8), 2 * s);
    ctx.globalAlpha = .9 * flick;
    // lignes de balayage
    ctx.strokeStyle = U.hexA(c, .55); ctx.lineWidth = 2 * s;
    for (let i = 0; i < 5; i++) {
      const y = -h * .86 + i * h * .15;
      ctx.beginPath(); ctx.moveTo(-w * .32, y); ctx.lineTo(w * .32, y); ctx.stroke();
    }
    // pictogramme « interdit »
    Art.circ(ctx, 0, -h * .54, w * .18, null, U.hexA(c, .95), 3.4 * s);
    ctx.beginPath(); ctx.moveTo(-w * .13, -h * .67); ctx.lineTo(w * .13, -h * .41);
    ctx.strokeStyle = U.hexA(c, .95); ctx.lineWidth = 3.4 * s; ctx.stroke();
    ctx.restore();
    // halo
    Art.glow(ctx, 0, -h * .54, h * .5, c, .3 * flick);
    Art.matiere(null);
  },

  drone_nuit(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « metal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('metal');
    const w = o.w * s, h = o.h * s, c = o.c || '#FF5E5E';
    const flot = Math.sin(t * 5) * h * .06;
    ctx.save(); ctx.translate(0, flot);
    // hélices
    ctx.strokeStyle = '#8A94B8'; ctx.lineWidth = 2.4 * s;
    for (const cote of [-1, 1]) {
      const bx = cote * w * .32, tourne = Math.sin(t * 30) * w * .18;
      Art.line(ctx, bx - tourne, -h * .78, bx + tourne, -h * .78, '#8A94B8', 2.6 * s);
      Art.line(ctx, cote * w * .12, -h * .62, bx, -h * .78, '#3C4658', 3 * s);
    }
    // corps
    Art.rr(ctx, -w * .24, -h * .74, w * .48, h * .36, w * .14, '#3C4658', pal.contour, 2.6 * s);
    // œil scanner luisant
    Art.glow(ctx, 0, -h * .5, 12 * s, c, .9);
    Art.circ(ctx, 0, -h * .5, 5 * s, c, null);
    // rayon de balayage vers le bas
    ctx.save();
    ctx.globalAlpha = .22 + Math.sin(t * 8) * .08;
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(-w * .06, -h * .4); ctx.lineTo(w * .06, -h * .4);
    ctx.lineTo(w * .26, h * .5); ctx.lineTo(-w * .26, h * .5); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
    Art.matiere(null);
  },

  esprit_lum(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « cristal » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('cristal');
    const w = o.w * s, h = o.h * s, c = o.c || '#9BE8FF';
    const pulse = .75 + Math.sin(t * 3.1) * .25;
    ctx.save();
    ctx.translate(0, Math.sin(t * 2.2) * h * .06);
    // traînées
    ctx.globalAlpha = .5;
    for (let i = 0; i < 3; i++) {
      const tx = -w * .5 - i * w * .22, ty = -h * .4 + Math.sin(t * 4 + i) * h * .08;
      Art.glow(ctx, tx, ty, w * .22 * pulse, c, .35);
    }
    ctx.globalAlpha = 1;
    // corps lumineux
    Art.glow(ctx, 0, -h * .5, h * .72 * pulse, c, .85);
    Art.ell(ctx, 0, -h * .5, w * .3, h * .38 * pulse, U.hexA(c, .8), U.hexA('#FFFFFF', .9), 2 * s);
    Art.ell(ctx, 0, -h * .34, w * .16, h * .2, '#FFFFFF', null);
    // petits yeux malicieux
    Art.circ(ctx, -w * .08, -h * .56, 2.6 * s, '#243040', null);
    Art.circ(ctx, w * .08, -h * .56, 2.6 * s, '#243040', null);
    ctx.restore();
    Art.matiere(null);
  },

  lampe_lava(ctx, o, pal, s, t) {
    /* v1.15.3 : texture « verre » — chaque élément reçoit SA matière (retour client) */
    Art.matiere('verre');
    const w = o.w * s, h = o.h * s, c = o.c || '#FF5E9E';
    // socle + capuchon
    Art.rr(ctx, -w * .3, -h * .1, w * .6, h * .1, w * .05, '#3C3444', pal.contour, 2.6 * s);
    Art.rr(ctx, -w * .18, -h * 1.0, w * .36, h * .1, w * .05, '#3C3444', pal.contour, 2.4 * s);
    // verre conique
    ctx.beginPath();
    ctx.moveTo(-w * .18, -h * .92); ctx.lineTo(w * .18, -h * .92);
    ctx.lineTo(w * .3, -h * .1); ctx.lineTo(-w * .3, -h * .1); ctx.closePath();
    ctx.fillStyle = U.hexA('#2A2438', .92); ctx.fill();
    ctx.strokeStyle = pal.contour; ctx.lineWidth = 2.6 * s; ctx.stroke();
    // blobs lumineux montants
    for (let i = 0; i < 3; i++) {
      const k = ((t * .18 + i / 3) % 1);
      const by = -h * .88 + k * h * .74;
      const br = (w * .1 + Math.sin(k * Math.PI) * w * .07) * (0.9 + Math.sin(t * 2 + i * 2) * .15);
      Art.glow(ctx, 0, by, br * 2.4, c, .55);
      Art.ell(ctx, 0, by, br, br * 1.4, U.hexA(c, .9), null);
    }
    // reflet
    Art.line(ctx, -w * .2, -h * .85, -w * .26, -h * .2, 'rgba(255,255,255,.35)', 2.4 * s);
    Art.matiere(null);
  },
};
