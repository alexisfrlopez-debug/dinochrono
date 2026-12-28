/* DINOCHRONO — point d'entrée : boucle, entrées, plein écran, styles graphiques */
'use strict';

(function () {
  const canvas = document.getElementById('ecran');
  let derniere = 0, boote = false, redimT = 0, demiCadence = 0;
  let postCv = null, grainCv = null, papierCv = null;

  /* ---------- canvas de travail pour les post-traitements ---------- */
  function canvasPost(w, h) {
    if (!postCv) postCv = document.createElement('canvas');
    if (postCv.width !== w || postCv.height !== h) { postCv.width = w; postCv.height = h; }
    return postCv;
  }

  function vignette(ctx, W, H, force) {
    const g = ctx.createRadialGradient(W / 2, H * .46, Math.min(W, H) * .44, W / 2, H * .52, Math.max(W, H) * .76);
    g.addColorStop(0, 'rgba(8,10,28,0)');
    g.addColorStop(1, 'rgba(8,10,28,' + force + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  /* Calque statique par style, pré-rendu UNE fois par taille d'écran :
     réalisme = teinte + halo solaire + vignette ; photo = idem renforcé + grain fixe ;
     enfant = teinte papier + granulosité. Ensuite : UN SEUL blit par image. */
  let overlayCv = null, overlayCle = '';
  function obtenirOverlay(st, W, H) {
    const cle = st + '-' + W + '-' + H;
    if (overlayCv && overlayCle === cle) return overlayCv;
    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
    const c2 = cv2.getContext('2d');
    if (st === 2) {
      /* (v1.4) réalisme : plus de calque — le style est dessiné, pas filtré */
    } else if (st === 3) {
      /* PHOTO (v1.4) : grain argentique léger + vignettage d'objectif doux ;
         la teinte cinéma est retirée — la photo vient des matériaux+bloom. */
      c2.globalAlpha = .1;
      c2.fillStyle = c2.createPattern(grainTile(), 'repeat');
      c2.fillRect(0, 0, W, H);
      c2.globalAlpha = 1;
      vignette(c2, W, H, .18);
    } else if (st === 4) {
      c2.globalAlpha = .18;
      c2.fillStyle = '#F4ECD9';
      c2.fillRect(0, 0, W, H);
      c2.globalAlpha = .34;
      c2.fillStyle = c2.createPattern(papierTile(), 'repeat');
      c2.fillRect(0, 0, W, H);
      c2.globalAlpha = 1;
    } else if (st === 5) {
      /* PHOTO ANIMÉ (v1.6) : la « borne d'arcade 1992 », blit unique par image.
         v1.13.3 (retour client, fichier 2.txt du dossier « Instructions ») :
         PLUS DE GRAIN ARGENTIQUE — le calque premier plan qui rajoutait
         du grain sur TOUTE l'image est retiré.
         v1.13.4 (retour client) : PLUS DE SCANLINES CRT — « ce n'est
         toujours pas assez net » : même sans grain, les lignes sombres
         (1 px sur 3, alpha .16) posées devant TOUTE l'image de jeu
         cassaient la netteté perçue (amplitude de modulation 15,6
         mesurée dans le ciel). Il ne reste du calque que le VIGNETTAGE
         d'objectif (.26) ; la « digitisation » (posterisation 12
         niveaux) vit dans postTraitement — v1.15 : la trame ordonnée
         qui l'accompagnait est retirée (retour client : le
         « quadrillage » ternissait l'image), le style reste photo
         digitisée, mais plus RIEN ne se pose entre l'image et l'œil.
         v1.15.2 (retour client) : LA VIGNETTE EST SUPPRIMÉE À SON TOUR —
         elle assombrissait les bords de l'image de jeu quand la
         cinématique de défaite (calque net) n'en subissait aucune.
         Plus AUCUN calque en style photo animé : le monde est peint
         net, exactement comme la parade de défaite. */
      return cv2;
    }
    overlayCv = cv2; overlayCle = cle;
    return cv2;
  }

  function grainTile() {
    if (grainCv) return grainCv;
    const g = document.createElement('canvas'); g.width = g.height = 160;
    const c = g.getContext('2d');
    const img = c.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = Math.random();
      if (k < .45) { img.data[i] = 255; img.data[i + 1] = 255; img.data[i + 2] = 255; img.data[i + 3] = 120; }
      else if (k < .55) { img.data[i] = 26; img.data[i + 1] = 26; img.data[i + 2] = 34; img.data[i + 3] = 130; }
      else img.data[i + 3] = 0;
    }
    c.putImageData(img, 0, 0);
    grainCv = g;
    return g;
  }

  function papierTile() {
    if (papierCv) return papierCv;
    const g = document.createElement('canvas'); g.width = g.height = 240;
    const c = g.getContext('2d');
    for (let i = 0; i < 260; i++) {
      c.fillStyle = 'rgba(120,100,70,' + (Math.random() * .3).toFixed(3) + ')';
      c.beginPath();
      c.arc(Math.random() * 240, Math.random() * 240, Math.random() * 2.4 + .4, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = 'rgba(150,130,100,' + (Math.random() * .25).toFixed(3) + ')';
      c.lineWidth = .9;
      const x0 = Math.random() * 240, y0 = Math.random() * 240;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.random() * 14 - 7, y0 + Math.random() * 14 - 7); c.stroke();
    }
    papierCv = g;
    return g;
  }

  /* ---------- v1.11 CODE DÉCO — BOÎTE DE NUIT (mot « BOUM ») ----------
     Teinte qui tourne sur le monde, deux passages décalés d'un demi-tour
     (la piste danse) ; uniquement des fillRect source-over : aucun mode
     compositing coûteux, le rendu logiciel tient la cadence. Le HUD,
     dessiné APRÈS, reste sobre et lisible. */
  function _hsl2rgb(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return [(r + m) * 255 | 0, (g + m) * 255 | 0, (b + m) * 255 | 0];
  }
  function laverDisco(ctx) {
    const W = Jeu.W, H = Jeu.H;
    const h = (Jeu.t * 55) % 360;
    const c1 = _hsl2rgb(h, .85, .55);
    ctx.fillStyle = 'rgba(' + c1[0] + ',' + c1[1] + ',' + c1[2] + ',0.16)';
    ctx.fillRect(0, 0, W, H);
    const c2 = _hsl2rgb((h + 180) % 360, .85, .5);
    ctx.fillStyle = 'rgba(' + c2[0] + ',' + c2[1] + ',' + c2[2] + ',0.1)';
    ctx.fillRect(0, 0, W, H);
  }

  /* ---------- post-traitement par style graphique (v1.3) ----------
     Uniquement des opérations source-over / lighter et blits simples :
     aucun ctx.filter, aucun multiply/overlay/soft-light plein écran
     (ces modes sont hors de portée en rendu logiciel et le jeu doit
     rester fluide même sur de petites machines). */
  function postTraitement() {
    const st = styleIdx();   /* v1.10 : lecture normalisée — le DÉLIRE GRAPHIQUE rend comme le cartoon */
    /* v1.15.7 — JEU ORIGINAL : RIEN À FAIRE, et c'est le but. Le monde du
       classique est désormais peint par ORIG2014 (art_original.js) avec de
       VRAIS sprites pixel fidèles à 2014 — T-Rex 44×47, cactus, ptérodactyle,
       rocher, nuages, lune, étoiles — chacun déjà « chunky » à la grille du
       classique. L'ancienne passe v1.7 (réduction /4 + niveaux de gris +
       posterisation + agrandissement net) ne servait qu'à MAQUILLER les
       peintres de L'ÉPOQUE ET DU STYLE en monochrome pixelisé : avec les
       peintres concernés plus jamais appelés en JEU ORIGINAL, elle ne
       ferait que DÉGRADER les sprites fidèles (downscale lissé des pixels
       2,4 px puis quantification 4 niveaux). */
    if (Jeu.original) return;
    if (!st) return;                                   // 0 = cartoon, rien à faire
    const cv = canvas, W = cv.width, H = cv.height;
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (st === 1) {                                    // PIXEL ART : basse résolution × agrandissement net
      const pw = Math.max(2, Math.round(W / 4)), ph = Math.max(2, Math.round(H / 4));
      const p = canvasPost(pw, ph), pc = p.getContext('2d');
      pc.imageSmoothingEnabled = true;
      pc.clearRect(0, 0, pw, ph);
      pc.drawImage(cv, 0, 0, W, H, 0, 0, pw, ph);
      /* v1.4 : rampe rétro + saturation sur TOUT l'écran — palette 1987
         (quantif 6 niveaux par canal sur le tampon basse rés., coût minime) */
      try {
        const im = pc.getImageData(0, 0, pw, ph), d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
          for (let c = 0; c < 3; c++) {
            let v = d[i + c] + (d[i + c] - l) * .5;
            v = v < 0 ? 0 : (v > 255 ? 255 : v);
            d[i + c] = Math.round(v / 85) * 85;   /* 4 niveaux : POSTERISATION rétro */
          }
        }
        pc.putImageData(im, 0, 0);
      } catch (e) { }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(p, 0, 0, pw, ph, 0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      return;
    }

    if (st === 2) {
      /* RÉALISME (v1.4 refonte) : PLUS AUCUN filtre d'écran — le monde
         lui-même est peint (matériaux MAT, modelé clippé, ombres de
         contact, textures de sol). Le style vit dans le dessin. */
      return;
    }

    if (st === 3) {                                    // PHOTO-RÉALISME : bloom + grain + vignettage
      // bloom : version très réduite de l'image, ré-étalée en mode additif.
      // v1.4 : capture 1 image sur 2 (la lueur est douce, lag invisible) —
      // divise par 2 le coût de la lecture plein écran en rendu logiciel.
      const pw = Math.max(2, Math.round(W / 8)), ph = Math.max(2, Math.round(H / 8));
      const p = canvasPost(pw, ph), pc = p.getContext('2d');
      demiCadence++;
      if (demiCadence & 1) {
        pc.imageSmoothingEnabled = true;
        pc.clearRect(0, 0, pw, ph);
        pc.drawImage(cv, 0, 0, W, H, 0, 0, pw, ph);
      }
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .2;
      ctx.drawImage(p, 0, 0, pw, ph, 0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      // calque photo pré-rendu : grain argentique + vignettage d'objectif
      ctx.drawImage(obtenirOverlay(3, W, H), 0, 0);
      return;
    }

    if (st === 4) {                                    // DESSIN D'ENFANT (v1.4) : papier uniquement
      /* Le tremblement du trait et les coloriages qui débordent sont
         désormais DESSINÉS par MAT (primitives) — plus de déformation
         de bandes. Il reste le support papier de la feuille. */
      ctx.drawImage(obtenirOverlay(4, W, H), 0, 0);
      return;
    }

    if (st === 5) {
      /* PHOTO ANIMÉ (v1.6) : la passe « digitisation » — v1.13 : TEXTURES
         PLUS DÉTAILLÉES (retour client) : posterisation 12 niveaux/canal
         (au lieu de 6) sur un tampon /2,4 (au lieu de /3).
         v1.13.3 (retour client, fichier 2.txt) : le calque premier plan de
         GRAIN est SUPPRIMÉ (cf. obtenirOverlay) — l'image est aussi nette
         que dans la cinématique de défaite.
         v1.13.4 (retour client) : les SCANLINES sont SUPPRIMÉES elles
         aussi (cf. obtenirOverlay) — plus aucune ligne sombre devant
         l'image ; la vignette d'objectif reste.
         v1.15 (retour client) : la TRAME ORDONNÉE (bayer 2×2) est
         SUPPRIMÉE elle aussi — c'était elle, le « quadrillage » qui
         ternissait l'image de jeu (un damier d'offsets ±6/±9 posé sur
         TOUTE l'image, absent de la cinématique d'échec peinte sur le
         calque net). Il ne reste de la digitisation que la POSTERISATION
         12 niveaux : les photos gardent leur rendu « illustration
         imprimée » sans aucun motif devant les yeux.
         v1.15.2 (retour client) : LA PASSE EST SUPPRIMÉE ENTIÈREMENT —
         « j'aimerais que le mode graphique "photo animée" en jeu soit
         exactement de la même qualité que la cinématique de défaite de
         ce mode graphique, je ne comprends pas pourquoi il y a une
         différence (la cinématique est beaucoup plus belle) ». La cause
         était ICI : le monde de jeu repassait par posterisation 12
         niveaux + ré-étalage depuis un tampon /2,4 (perte de netteté
         mesurée sur les détails) + vignette 0,26 — quand la parade de
         défaite, peinte sur le calque NET (après cette passe), ne subiss
         RIEN de tout ça. Or les sprites photo sont déjà « digitisés » à
         LA SOURCE (quantification 56 couleurs au pipeline des assets),
         le ciel photo est teinté par la palette, le sol est texturé :
         la repasse plein écran n'ajoutait que de la dégradation. Le
         monde de jeu vit désormais COMME LA CINÉMATIQUE : peint net,
         zéro filtre devant l'image. (Bénéfice : la passe getImageData
         plein écran disparaît — gains FPS en style photo.) */
      return;
    }
  }

  async function demarrer() {
    if (boote) return; boote = true;
    try {
      await Promise.all([
        document.fonts.load('64px "Luckiest Guy"'),
        document.fonts.load('400 30px "Baloo 2"'),
        document.fonts.load('700 30px "Baloo 2"'),
      ]);
      await document.fonts.ready;
    } catch (e) { }

    Save.load();
    /* v1.7 : langue (OPTIONS → LANGUE, debug ?lang=en) — appliquée AVANT
       la première construction des couches pour traduire aussi les enseignes
       pré-rendues des décors. */
    if (DBG.lang) Save.data.opts.langue = DBG.lang;
    I18N.set(Save.data.opts.langue || 'fr', true);
    /* v1.5 : nouveaux réglages (résolution, vue 3D) — valeurs par défaut si
       la sauvegarde date d'avant, + surcharges de debug */
    if (DBG.res !== undefined) Save.data.opts.res = U.clamp(DBG.res, 0, RESOLUTIONS.length - 1);
    if (DBG.vue3d !== undefined) Save.data.opts.vue3d = U.clamp(DBG.vue3d, 0, 1);
    if (DBG.cycle !== undefined) Save.data.opts.cycle = U.clamp(DBG.cycle, 0, 2);
    if (DBG.style !== undefined) Save.data.opts.style = U.clamp(DBG.style, 0, STYLES.length - 1);
    /* v1.15.8 : le démarrage est protégé — une erreur d'initialisation ne
       laisse jamais le joueur devant un écran noir sans boucle. */
    try {
      Jeu.init(canvas);
      if (DBG.etat && DBG.etat !== 'joue') Jeu.etat = DBG.etat;
    } catch (e) {
      try { console.error('[DINOCHRONO] démarrage', e); } catch (e2) { }
      try { Journal.consigner('ERREUR', 'démarrage : ' + (e && e.message), (e && e.stack) || '', 'démarrage'); } catch (e2) { }
    }
    try { Journal.marqueur('démarrage du jeu' + (DBG.etat ? ' (debug ?etat=' + DBG.etat + ')' : '')); } catch (e) { }
    try { if (window.nw && Save.data.opts.plein) pleinEcran(true); } catch (e) { }

    window.addEventListener('keydown', surToucheBas);
    window.addEventListener('keyup', surToucheHaut);
    window.addEventListener('pointerdown', surPointeurBas);
    window.addEventListener('pointerup', surPointeurHaut);
    window.addEventListener('resize', () => { redimT = 3; });
    window.addEventListener('blur', () => { if (Jeu.etat === 'joue') { Jeu.etat = 'pause'; UI.focus = 0; } });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && Jeu.etat === 'joue') { Jeu.etat = 'pause'; UI.focus = 0; }
    });
    window.addEventListener('beforeunload', () => { Save.save(); });

    requestAnimationFrame(boucle);
  }

  /* ---------- v1.15.8 : FILET ANTI-PLANTAGE ----------
     Retour client : « le jeu plante en version 3D, tableau western, quand on
     arrive au portail de fin de tableau ». La boucle n'avait AUCUNE
     protection : une seule exception dans une seule image (peintre, image,
     audio, valeur hors bornes…) empêchait le requestAnimationFrame suivant et
     le jeu se figeait DÉFINITIVEMENT, sans message ni trace. Désormais :
       • l'image suivante est demandée AVANT le travail : la boucle ne peut
         plus mourir d'une exception ;
       • l'image fautive est sautée, l'erreur est CONSIGNÉE dans le journal
         (erreurs.log, avec l'état complet du jeu — cf. journal.js) et un
         bandeau prévient le joueur ;
       • l'état du canvas est remis à zéro (save() non rendus, alpha, filtre,
         composition — sinon l'image suivante héritait d'un contexte cassé) ;
       • TEMPÊTE d'erreurs (≥ 24 en moins de 2 s : la scène elle-même est
         corrompue et chaque image retombe) : la partie est ramenée au menu,
         proprement — le joueur n'est jamais laissé devant un écran figé. */
  const TEMPETE_SEUIL = 24, TEMPETE_FENETRE = 2000;
  let errHorodatages = [];
  function remettreCanvas() {
    try {
      const ctx = Jeu.ctx;
      for (let i = 0; i < 16; i++) ctx.restore();          /* no-op quand la pile est vide */
      ctx.setTransform(Jeu.dpr, 0, 0, Jeu.dpr, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.filter = 'none';
      ctx.shadowBlur = 0; ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
      ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.miterLimit = 10;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'ltr';
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
      ctx.font = '10px sans-serif';
    } catch (e) { }
  }
  function retourMenuSecurite() {
    try {
      Journal.marqueur('TEMPÊTE d\'erreurs : retour au menu de sécurité');
      if (Jeu.restaurerStyle) Jeu.restaurerStyle();
      Jeu.portail = null; Jeu.pouvoir = null; Jeu.cine = null; Jeu.defaiteCine = null; Jeu.trans = null;
      Jeu.obstacles.length = 0; Jeu.items.length = 0;
      if (Jeu.particules) Jeu.particules.liste.length = 0;
      if (Jeu.textes) Jeu.textes.liste.length = 0;
      if (Jeu.etiquettes) Jeu.etiquettes.liste.length = 0;
      const d = Jeu.dino;
      d.mort = false; d.vol = false; d.auSol = true; d.alt = 0; d.vy = 0; d.zw = 0; d.maintenu = false;
      Jeu.secousse = 0; Jeu.flashEre = 0;
      Jeu.mode3d = false; Jeu.infini = false; Jeu.original = false; Jeu.delire = false;
      Jeu.etat = 'menu';
      if (typeof UI !== 'undefined') { UI.focus = 0; UI.bas = false; UI.toasts.length = 0; }
      try { Au.musiqueStop(); Au.ambStop(); Au.foule(false); } catch (e) { }
      if (typeof UI !== 'undefined') UI.bandeau(T('Incidents répétés : retour au menu (détails dans erreurs.log)'), 5);
    } catch (e) { try { console.error('[DINOCHRONO] retour de sécurité', e); } catch (e2) { } }
  }
  /* après une tempête, l'erreur qui persiste (scène réellement corrompue) est
     CONDENSÉE dans le journal (1 ligne pour 25) et le menu de sécurité n'est
     retenté qu'une fois par 10 s — jamais d'inondation du fichier */
  let derniereTempete = -1e9;
  /* erreur PERMANENTE : l'incident survit au retour au menu (chaque image
     retombe) — l'écran d'incident est peint en dessin brut, sans un seul
     peintre du jeu, et ESPACE retente une remise à zéro */
  let errPermanente = false;
  function ecranIncident() {
    try {
      remettreCanvas();
      const ctx = Jeu.ctx, W = Jeu.W, H = Jeu.H, s = Jeu.s;
      ctx.fillStyle = '#140E26'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#FFF6E3'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 ' + Math.round(40 * s) + 'px "Baloo 2", sans-serif';
      ctx.fillText(T('Oups : incidents répétés'), W / 2, H * .40);
      ctx.font = '400 ' + Math.round(22 * s) + 'px "Baloo 2", sans-serif';
      ctx.fillText(T('Les détails sont dans erreurs.log, à côté de la sauvegarde'), W / 2, H * .48);
      /* le dossier réel du journal (repli du dossier de données quand le dossier
         de l'exe n'est pas accessible en écriture — installateur) */
      let dossier = '';
      try { dossier = Journal.dossier(); } catch (e) { }
      if (dossier) {
        ctx.globalAlpha = .8;
        ctx.font = '400 ' + Math.round(17 * s) + 'px "Baloo 2", sans-serif';
        let aff = dossier;
        if (aff.length > 90) aff = '…' + aff.slice(-88);
        ctx.fillText(aff, W / 2, H * .535);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#4DE1A0';
      ctx.font = '700 ' + Math.round(24 * s) + 'px "Baloo 2", sans-serif';
      ctx.fillText(T('ESPACE : retour au menu'), W / 2, H * .61);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    } catch (e) { }
  }
  function nouvelleChance() { errHorodatages.length = 0; derniereTempete = -1e9; retourMenuSecurite(); }
  function surErreur(e, origine) {
    const mtn = performance.now();
    errHorodatages.push(mtn);
    errHorodatages = errHorodatages.filter((t) => mtn - t < TEMPETE_FENETRE);
    Jeu.errsImage++;
    remettreCanvas();
    const condensee = (mtn - derniereTempete) < 10000;
    try { Journal.erreur(e, origine, condensee); } catch (e2) { try { console.error(e); } catch (e3) { } }
    if (errHorodatages.length >= TEMPETE_SEUIL) {
      errHorodatages.length = 0;
      if (!condensee) { derniereTempete = mtn; retourMenuSecurite(); }
      else errPermanente = true;   /* 2e tempête en moins de 10 s : le retour au menu n'a rien réglé */
    }
  }

  function boucle(ts) {
    requestAnimationFrame(boucle);   /* v1.15.8 : AVANT tout travail — la boucle ne meurt plus */
    try {
    if (redimT > 0) { redimT--; if (redimT === 0) Jeu.redim(); }
    const dt = Math.min(((ts || 0) - derniere) / 1000, 0.033) || 0.016;
    derniere = ts || 0;

    Jeu.maj(dt);
    UI.maj(dt);

    const ctx = Jeu.ctx;
    // rendu en pixels CSS (le canvas garde une réserve devicePixelRatio)
    ctx.setTransform(Jeu.dpr, 0, 0, Jeu.dpr, 0, 0);
    /* v1.4 : MONDE → post-traitement de style → INTERFACE NETTE.
       Le HUD n'est plus pixelisé/grainé par les styles. */
    Jeu.renduMonde();
    postTraitement();
    ctx.setTransform(Jeu.dpr, 0, 0, Jeu.dpr, 0, 0);
    /* v1.11 CODE DÉCO — BOÎTE DE NUIT : la teinte qui tourne (mot « BOUM ») */
    if (typeof CHEATS !== 'undefined' && CHEATS.disco && !Jeu.original) laverDisco(ctx);
    /* v1.6.1 : écritures du monde (textes flottants, étiquettes) sur le
       calque net — APRÈS le post-traitement, AVANT l'interface : lisibles
       dans tous les styles, PHOTO ANIMÉ (posterisation + scanlines) compris */
    Jeu.renduTextes(ctx);
    UI.rendu(ctx, true);

    if (DBG.bot && Jeu.etat === 'joue') Jeu.dino.maintenu = Jeu.botAppui > 0;
    Jeu.frames++;                  /* v1.15.8 : images rendues sans incident */
    errPermanente = false;
    } catch (e) { surErreur(e, 'boucle'); if (errPermanente) ecranIncident(); }
  }

  /* ---------- Entrées ---------- */
  /* ---------- v1.10 : CODES SECRETS — tampon de frappe « cheat » ----------
     Frapper C-H-E-A-T au clavier (n'importe où, n'importe quand) ouvre le
     menu caché. AUCUNE lettre ne s'affiche pendant la saisie : le tampon
     vit ici, silencieux, et les lettres n'ont d'effet nulle part ailleurs. */
  let tamponSecret = '';
  function taterCheats(ev) {
    const k = (ev.key || '').toLowerCase();
    if (!/^[a-z]$/.test(k)) return;
    tamponSecret = (tamponSecret + k).slice(-5);
    if (tamponSecret === 'cheat') {
      tamponSecret = '';
      UI.ouvrirCheats();
    }
  }

  function surToucheBas(ev) {
    taterCheats(ev);   /* v1.10 : le mot secret passe AVANT tout le reste */
    /* v1.5 — mode 3D : flèches = déplacement latéral, V = caméra */
    if (Jeu.etat === 'joue' && Jeu.mode3d) {
      if (ev.code === 'ArrowLeft') { ev.preventDefault(); M3D.touche(-1, true); return; }
      if (ev.code === 'ArrowRight') { ev.preventDefault(); M3D.touche(1, true); return; }
      if (ev.code === 'KeyV') { ev.preventDefault(); if (!ev.repeat) M3D.basculerVue(); return; }
    }
    if (ev.code === 'Space') {
      ev.preventDefault();
      if (ev.repeat) return;
      if (errPermanente) { nouvelleChance(); return; }   /* v1.15.8 : écran d'incident */
      Au.ensure();
      if (Jeu.etat === 'joue') { Jeu.espaceBas(); Jeu.dino.maintenu = true; }
      else UI.espaceBas();
      return;
    }
    if (ev.code === 'KeyP') {
      if (Jeu.etat === 'joue') { Jeu.etat = 'pause'; UI.focus = 0; Au.clic(); }
      else if (Jeu.etat === 'pause') { Jeu.etat = 'joue'; Au.clic(); }
      return;
    }
    if (ev.code === 'Escape') {
      if (Jeu.etat === 'menu') UI.entrer('titre');
      else UI.retour();
      return;
    }
    if (ev.code === 'Enter') {
      ev.preventDefault();
      if (Jeu.etat !== 'joue') { UI.dejaValide = true; UI.valider(); }
      return;
    }
    /* v1.11 : PARTAGE DE RECORD — en fin de course infinie (écran de mort
       ou carte MERCI de la cinématique), S génère la carte récapitulative
       (distance + style + dino) et la télécharge — gloire sur les réseaux. */
    if (ev.code === 'KeyS') {
      if (typeof Partage !== 'undefined'
        && ((Jeu.etat === 'mort' && Jeu.infini && !Jeu.original)
          || (Jeu.etat === 'cinematique' && Jeu.cine && Jeu.cine.etape === 2))) {
        ev.preventDefault();
        Partage.partager();
      }
      return;
    }
    if (ev.code === 'ArrowDown' || ev.code === 'ArrowRight') { ev.preventDefault(); UI.fleche(1); return; }
    if (ev.code === 'ArrowUp' || ev.code === 'ArrowLeft') { ev.preventDefault(); UI.fleche(-1); return; }
    if (ev.code === 'F11') {
      ev.preventDefault();
      Save.data.opts.plein = !Save.data.opts.plein;
      pleinEcran(Save.data.opts.plein);
      Save.save();
      return;
    }
  }

  function surToucheHaut(ev) {
    if (Jeu.etat === 'joue' && Jeu.mode3d) {
      if (ev.code === 'ArrowLeft') { M3D.touche(-1, false); return; }
      if (ev.code === 'ArrowRight') { M3D.touche(1, false); return; }
    }
    if (ev.code !== 'Space') return;
    ev.preventDefault();
    if (Jeu.etat === 'joue') { Jeu.dino.maintenu = false; Jeu.espaceHaut(); }
    else UI.espaceHaut();
  }

  function surPointeurBas(ev) {
    if (errPermanente) { nouvelleChance(); return; }   /* v1.15.8 : écran d'incident */
    Au.ensure();
    if (Jeu.etat === 'joue') { Jeu.espaceBas(); Jeu.dino.maintenu = true; return; }
    if (Jeu.etat === 'intro') { Jeu.introT = 99; return; }
    // dans les menus : petit clic = action directe sur la zone
    UI.clic(ev.clientX, ev.clientY);
  }

  function surPointeurHaut(ev) {
    if (Jeu.etat === 'joue') { Jeu.dino.maintenu = false; }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
