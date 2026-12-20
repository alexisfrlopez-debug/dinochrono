/* DINOCHRONO — point d'entrée : boucle, entrées, plein écran, styles graphiques */
'use strict';

(function () {
  const canvas = document.getElementById('ecran');
  let derniere = 0, boote = false, redimT = 0;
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
      const grad = c2.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, 'rgba(255,206,140,0.14)');
      grad.addColorStop(.5, 'rgba(255,214,150,0)');
      grad.addColorStop(1, 'rgba(24,34,84,0.34)');
      c2.fillStyle = grad; c2.fillRect(0, 0, W, H);
      const sx = W * .74, sy = H * .17, rr = H * .42;
      const g2 = c2.createRadialGradient(sx, sy, 0, sx, sy, rr);
      g2.addColorStop(0, 'rgba(255,214,150,0.2)');
      g2.addColorStop(1, 'rgba(255,214,150,0)');
      c2.fillStyle = g2; c2.fillRect(sx - rr, sy - rr, rr * 2, rr * 2);
      vignette(c2, W, H, .42);
    } else if (st === 3) {
      const sx = W * .74, sy = H * .17;
      const gf = c2.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .5);
      gf.addColorStop(0, 'rgba(255,220,160,0.25)');
      gf.addColorStop(.55, 'rgba(255,180,120,0.06)');
      gf.addColorStop(1, 'rgba(255,180,120,0)');
      c2.fillStyle = gf; c2.fillRect(0, 0, W, H);
      const grad = c2.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, 'rgba(255,206,140,0.1)');
      grad.addColorStop(1, 'rgba(22,32,80,0.34)');
      c2.fillStyle = grad; c2.fillRect(0, 0, W, H);
      vignette(c2, W, H, .5);
      c2.globalAlpha = .2;
      c2.fillStyle = c2.createPattern(grainTile(), 'repeat');
      c2.fillRect(0, 0, W, H);
      c2.globalAlpha = 1;
    } else if (st === 4) {
      c2.globalAlpha = .3;
      c2.fillStyle = '#F4ECD9';
      c2.fillRect(0, 0, W, H);
      c2.globalAlpha = .5;
      c2.fillStyle = c2.createPattern(papierTile(), 'repeat');
      c2.fillRect(0, 0, W, H);
      c2.globalAlpha = 1;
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

  /* ---------- post-traitement par style graphique (v1.3) ----------
     Uniquement des opérations source-over / lighter et blits simples :
     aucun ctx.filter, aucun multiply/overlay/soft-light plein écran
     (ces modes sont hors de portée en rendu logiciel et le jeu doit
     rester fluide même sur de petites machines). */
  function postTraitement() {
    const st = (Save.data && Save.data.opts && Save.data.opts.style) | 0;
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
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(p, 0, 0, pw, ph, 0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      return;
    }

    if (st === 2) {                                    // RÉALISME : calque cinéma pré-rendu
      ctx.drawImage(obtenirOverlay(2, W, H), 0, 0);
      return;
    }

    if (st === 3) {                                    // PHOTO-RÉALISME : bloom + teinte + grain + vignettage fort
      // bloom : version très réduite de l'image, ré-étalée en mode additif
      const pw = Math.max(2, Math.round(W / 7)), ph = Math.max(2, Math.round(H / 7));
      const p = canvasPost(pw, ph), pc = p.getContext('2d');
      pc.imageSmoothingEnabled = true;
      pc.clearRect(0, 0, pw, ph);
      pc.drawImage(cv, 0, 0, W, H, 0, 0, pw, ph);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = .22;
      ctx.drawImage(p, 0, 0, pw, ph, 0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      // calque photo pré-rendu : halo optique + teinte cinéma + vignette + grain
      ctx.drawImage(obtenirOverlay(3, W, H), 0, 0);
      return;
    }

    if (st === 4) {                                    // DESSIN D'ENFANT : papier + tracé qui tremble
      const p = canvasPost(W, H), pc = p.getContext('2d');
      pc.setTransform(1, 0, 0, 1, 0, 0);
      pc.clearRect(0, 0, W, H);
      pc.drawImage(cv, 0, 0);
      // bandes horizontales décalées d'une ondulation fixe → « dessiné à la main »
      const nbBandes = Math.max(10, Math.round(H / 84));
      const hb = Math.ceil(H / nbBandes);
      const amp = Math.max(3, W / 320);
      for (let i = 0; i <= nbBandes; i++) {
        const y = i * hb;
        const off = Math.sin(y * 0.011 + 2.6) * amp * 2 + Math.sin(y * 0.043 + 0.4) * amp;
        ctx.drawImage(p, 0, y, W, hb + 2, off, y, W, hb + 2);
      }
      // calque papier pré-rendu (teinte crème + granulosité)
      ctx.drawImage(obtenirOverlay(4, W, H), 0, 0);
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
    if (DBG.cycle !== undefined) Save.data.opts.cycle = U.clamp(DBG.cycle, 0, 2);
    if (DBG.style !== undefined) Save.data.opts.style = U.clamp(DBG.style, 0, STYLES.length - 1);
    Jeu.init(canvas);
    if (DBG.etat && DBG.etat !== 'joue') Jeu.etat = DBG.etat;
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

  function boucle(ts) {
    if (redimT > 0) { redimT--; if (redimT === 0) Jeu.redim(); }
    const dt = Math.min(((ts || 0) - derniere) / 1000, 0.033) || 0.016;
    derniere = ts || 0;

    Jeu.maj(dt);
    UI.maj(dt);

    const ctx = Jeu.ctx;
    // rendu en pixels CSS (le canvas garde une réserve devicePixelRatio)
    ctx.setTransform(Jeu.dpr, 0, 0, Jeu.dpr, 0, 0);
    UI.rendu(ctx);
    postTraitement();

    if (DBG.bot && Jeu.etat === 'joue') Jeu.dino.maintenu = Jeu.botAppui > 0;
    requestAnimationFrame(boucle);
  }

  /* ---------- Entrées ---------- */
  function surToucheBas(ev) {
    if (ev.code === 'Space') {
      ev.preventDefault();
      if (ev.repeat) return;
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
    if (ev.code !== 'Space') return;
    ev.preventDefault();
    if (Jeu.etat === 'joue') { Jeu.dino.maintenu = false; Jeu.espaceHaut(); }
    else UI.espaceHaut();
  }

  function surPointeurBas(ev) {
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
