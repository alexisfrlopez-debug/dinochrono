/* DINOCHRONO v1.11 — PARTAGE DE RECORD (capture récapitulative)
   ==========================================================================
   En fin de COURSE INFINIE (écran de mort, ou carte MERCI de la cinématique
   de fin), la touche S génère une CARTE RÉCAPITULATIVE en PNG : distance +
   style graphique + dino, sur le ciel de l'époque — le format carré passe
   partout sur les réseaux sociaux. Le fichier est téléchargé (navigateur)
   ou déposé à côté de l'exécutable dans captures/ (NW.js), selon l'hôte.

   Crochets : main.js (touche S sur les deux écrans de fin de course
   infinie) + UI.hintPartage/rCinematique (consignes à l'écran). */

'use strict';

const Partage = {

  /* ---------- la carte (canvas carré 1080, indépendant de l'écran) ---------- */
  carte() {
    const J = Jeu;
    const estCine = !!(J.cine && J.dist === undefined) || J.etat === 'cinematique';
    const dist = Math.floor((J.cine && J.etat === 'cinematique') ? J.cine.dist : J.dist);
    const pts = (J.cine && J.etat === 'cinematique') ? J.cine.pts : J.pts;
    const st = styleIdx();
    const stOpt = styleOpt();
    const era = J.era || ERAS[0];
    const pal = J.ajusterStyle(era.pal, st) || era.pal;
    const peau = peauDino();
    const record = !CHEATS.triche() && dist >= (Save.data.infiniRecord || 0) && dist > 0;

    const cv = document.createElement('canvas');
    const C = 1080;
    cv.width = cv.height = C;
    const ctx = cv.getContext('2d');

    /* ciel de l'époque + sol de l'époque (peintres habituels) */
    const gy = C * .78;
    StylesArt.ciel(ctx, C, gy + 4, 1, pal, st);
    StylesArt.sol(ctx, C, C, 1, gy, pal, st);

    /* le dino, grand, fier (et coiffé s'il faut — les codes déco suivent).
       Pieds posés à y = 775 : le badge record passe SOUS ses pattes,
       la ligne des points reste AU-DESSUS de sa tête — rien ne se chevauche. */
    ctx.save();
    ctx.translate(C * .5, 775);
    ctx.scale(2.0, 2.0);
    /* v1.13 : PHOTO ANIMÉ — la carte de partage montre le MÊME acteur
       articulé que la course (cinématique = dino en jeu) */
    if (st === 5 && typeof Photos !== 'undefined' && Photos.ok) {
      Photos.dinoDessine(ctx, 1, { t: 2.6, auSol: true, phase: 1.2, skin: peau, style: st,
        tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau });   /* v1.15.1 : carte de gloire coiffée */
    } else {
      Char.draw(ctx, 1, {
        t: 2.6, auSol: true, phase: 1.2, skin: peau, style: st,
        tete: CHEATS.tete, lunettes: CHEATS.lunettes, chapeau: CHEATS.chapeau,
      });
    }
    ctx.restore();

    /* bandeau sombre haut et bas : la carte respire dans tous les feeds */
    const gH = ctx.createLinearGradient(0, 0, 0, 300);
    gH.addColorStop(0, 'rgba(20,14,38,0.9)'); gH.addColorStop(1, 'rgba(20,14,38,0)');
    ctx.fillStyle = gH; ctx.fillRect(0, 0, C, 300);
    const gB = ctx.createLinearGradient(0, C - 360, 0, C);
    gB.addColorStop(0, 'rgba(20,14,38,0)'); gB.addColorStop(1, 'rgba(20,14,38,0.95)');
    ctx.fillStyle = gB; ctx.fillRect(0, C - 360, C, 360);

    /* titre */
    Art.txt(ctx, 'DINOCHRONO', C / 2, 120, { police: F_LOGO, size: 86, fill: '#FFF6E3', lw: 16, contour: '#241D33', s: 1 });
    Art.txt(ctx, T('COURSE INFINIE — ') + era.nom, C / 2, 205, { police: F_UI, gras: true, size: 38, fill: '#FFD23F', lw: 6, contour: '#241D33', s: 1 });

    /* la distance, l'argument principal */
    Art.txt(ctx, U.fmt(dist) + T(' m'), C / 2, 420, { police: F_LOGO, size: 150, fill: '#FFF6E3', lw: 26, contour: '#241D33', s: 1 });
    Art.txt(ctx, T('POINTS : ') + U.fmt(pts) + '  ·  ' + T('PIÈCES : ') + U.fmt(Save.data.pieces || 0), C / 2, 510,
      { police: F_UI, gras: true, size: 36, fill: '#FFF6E3', lw: 6, contour: '#241D33', s: 1 });

    /* badge record : le PODIUM sous les pattes du dino — jamais sur lui */
    if (record) {
      const bw = 480, by = 790;
      Art.rr(ctx, C / 2 - bw / 2, by, bw, 74, 18, 'rgba(255,90,120,0.92)', '#FFD23F', 5);
      Art.txt(ctx, T('RECORD PERSONNEL !'), C / 2, by + 38, { police: F_LOGO, size: 40, fill: '#FFFFFF', lw: 7, contour: '#7A2030', s: 1 });
      Art.star(ctx, C / 2 - bw / 2 + 42, by + 37, 20, 2, '#FFD23F', null);
      Art.star(ctx, C / 2 + bw / 2 - 42, by + 37, 20, 5, '#FFD23F', null);
    }

    /* le pied : style graphique + dino + mots trouvés */
    const mots = Object.keys(Save.data.mots || {}).length;
    Art.txt(ctx, T('STYLE : ') + T(stOpt.nom) + T('  ·  DINO : ') + T(peau.nom || DINO_SKINS[Save.data.dino | 0].nom),
      C / 2, C - 150, { police: F_UI, gras: true, size: 34, fill: '#FFF6E3', lw: 5, contour: '#241D33', s: 1 });
    Art.txt(ctx, 'DINOCHRONO v1.13 — ' + T('le paradoxe temporel du dinosaure') + (mots ? '  ·  ' + T('mots cachés : ') + mots + '/' + MOTS.length : ''),
      C / 2, C - 96, { police: F_UI, size: 26, fill: 'rgba(255,246,227,0.8)', s: 1 });

    return cv;
  },

  /* dataURL (tests, partage alternatif) */
  carteDataURL() {
    try { return this.carte().toDataURL('image/png'); } catch (e) { return null; }
  },

  /* ---------- téléchargement (NW.js : fichier ; navigateur : lien) ---------- */
  partager() {
    const J = Jeu;
    const dist = Math.floor((J.cine && J.etat === 'cinematique') ? J.cine.dist : J.dist);
    const nom = 'dinochrono-record-' + U.fmt(dist).replace(/[^\d]/g, '') + 'm.png';
    let chemin = null;
    try {
      const dataURL = this.carteDataURL();
      if (!dataURL) throw new Error('canvas');
      /* NW.js : on pose le PNG à côté de l'exécutable, dans captures/ */
      if (window.nw && window.nw.require) {
        const fs = window.nw.require('fs');
        const path = window.nw.require('path');
        const dir = path.join(path.dirname(process.execPath), 'captures');
        try { if (!fs.existsSync(dir)) fs.mkdirSync(dir); } catch (e2) { }
        chemin = path.join(dir, nom);
        fs.writeFileSync(chemin, Buffer.from(dataURL.split(',')[1], 'base64'));
      } else {
        /* navigateur : le bon vieux lien de téléchargement */
        const a = document.createElement('a');
        a.download = nom;
        a.href = dataURL;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { document.body.removeChild(a); } catch (e2) { } }, 600);
      }
      Partage._dbg = (Partage._dbg || 0) + 1;   /* sonde de test */
      try { Au.pouvoir(); } catch (e) { }
      if (typeof UI !== 'undefined') {
        UI.bandeau(chemin
          ? T('CARTE DE PARTAGE ENREGISTRÉE : captures/') + nom.split('/').pop()
          : T('CARTE DE PARTAGE TÉLÉCHARGÉE — poste ta gloire !'), 4);
      }
      return true;
    } catch (e) {
      if (typeof UI !== 'undefined') UI.bandeau(T('La carte de partage a raté le train temporel…'), 3);
      return false;
    }
  },
};
