/* DINOCHRONO — point d'entrée : boucle, entrées, plein écran, débogage */
'use strict';

(function () {
  const canvas = document.getElementById('ecran');
  let derniere = 0, boote = false, redimT = 0;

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
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    UI.rendu(ctx);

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
