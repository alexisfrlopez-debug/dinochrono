/* DINOCHRONO — v1.15.8 : JOURNAL D'INCIDENTS
   ==========================================================================
   Retour client : « le jeu plante en version 3D, tableau western, quand on
   arrive au portail de fin de tableau ». La boucle principale de main.js
   n'avait AUCUN filet : une seule exception dans une seule image (une image
   qui ne charge pas, une valeur hors bornes dans un peintre…) empêchait le
   requestAnimationFrame suivant — le jeu se figeait DÉFINITIVEMENT, sans
   message ni trace. Deux réponses :
   1. (main.js) la boucle ne peut plus mourir : l'image fautive est sautée,
      l'erreur est CONSIGNÉE, et une tempête d'erreurs ramène au menu ;
   2. (ce module) chaque incident est journalisé AVEC l'état complet du jeu
      au moment précis de l'erreur (mode 3D, tableau, distance, style,
      caméra, nuit, dpr, espèce, options…), dans `erreurs.log` à côté de
      `sauvegarde.json` sous NW.js (miroir localStorage ailleurs) — le
      prochain signalement du client contiendra la pile et le contexte.
   Des MARQUEURS (départ, portail apparu, portail franchi…) jalonnent aussi le
   journal : si le processus meurt SANS exception JavaScript (plantage du
      processus graphique), la dernière ligne dit exactement où.

   Toute méthode de ce module est inerte en cas de problème : le journal ne
   doit JAMAIS être la cause d'un plantage. */
'use strict';

const Journal = {
  CLE: 'dinochrono_incidents_v1',   /* miroir localStorage (navigateur, tests) */
  MAX_ENTREES: 60,                   /* entrées gardées côté localStorage */
  MAX_OCTETS: 48000,                 /* taille max du fichier (sa moitié récente est gardée) */
  _ecritures: 0,
  _derniereNotif: -1e9,
  _filets: {},                       /* un filet ne consigne qu'UNE FOIS par clé */
  _enteteFaite: false,

  /* chemin du journal : à côté de la sauvegarde (NW.js uniquement). Si le
     dossier de l'exe n'est pas accessible en écriture (installateur →
     « Program Files » avec un compte standard), le journal suit le dossier
     de données de l'application — dossier() le dit à l'écran. */
  _cheminCache: undefined,
  _dossier: '',
  chemin() {
    if (this._cheminCache !== undefined) return this._cheminCache;
    this._cheminCache = null;
    try {
      if (window.nw && window.nw.require) {
        const path = window.nw.require('path'), fs = window.nw.require('fs');
        let dossier = path.dirname(process.execPath);
        let accessible = false;
        try { fs.accessSync(dossier, fs.constants.W_OK); accessible = true; } catch (e) { }
        if (!accessible && window.nw.App && window.nw.App.dataDir) dossier = window.nw.App.dataDir;
        this._dossier = dossier;
        this._cheminCache = path.join(dossier, 'erreurs.log');
      }
    } catch (e) { }
    return this._cheminCache;
  },
  dossier() { this.chemin(); return this._dossier || ''; },

  version() {
    try {
      if (window.nw && window.nw.require && window.nw.App && window.nw.App.manifest)
        return window.nw.App.manifest.version || '?';
    } catch (e) { }
    return 'navigateur';
  },

  /* carte graphique (sonde WebGL unique, pour l'en-tête de session) */
  gpu() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return 'aucun WebGL (rendu logiciel ?)';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const perte = gl.getExtension('WEBGL_lose_context');
      if (perte) perte.loseContext();
      return String(r || '?').slice(0, 120);
    } catch (e) { return 'sonde impossible'; }
  },

  /* contexte de jeu au moment de l'incident — TOUT ce qui décrit la scène */
  contexte() {
    const o = {};
    try {
      const J = (typeof Jeu !== 'undefined') ? Jeu : null;
      const S = (typeof Save !== 'undefined' && Save.data) ? Save.data : null;
      if (J) {
        Object.assign(o, {
          etat: J.etat, mode3d: !!J.mode3d, infini: !!J.infini, original: !!J.original, delire: !!J.delire,
          niveau: J.niveau, eraIdx: J.eraIdx, era: J.era && J.era.id,
          dist: Math.round(J.dist), pts: J.pts, nuit: Math.round((J.nuit || 0) * 100) / 100,
          portail: J.portail ? Math.round(J.portail.d !== undefined ? J.portail.d : J.portail.x) : null,
          obstacles: J.obstacles ? J.obstacles.length : null, items: J.items ? J.items.length : null,
          pouvoir: J.pouvoir ? J.pouvoir.type : null,
          t: Math.round(J.t * 10) / 10, frames: J.frames, erreursImage: J.errsImage,
          W: J.W, H: J.H, s: Math.round(J.s * 1000) / 1000, dpr: Math.round(J.dpr * 1000) / 1000,
          canvas: J.canvas ? J.canvas.width + 'x' + J.canvas.height : null,
        });
        const d = J.dino;
        if (d) { o.dino = { zw: Math.round(d.zw), alt: Math.round(d.alt), auSol: d.auSol, vol: d.vol, mort: d.mort }; }
        if (J.mode3d && typeof M3D !== 'undefined') { o.vue = M3D.vue; o.camX = Math.round(M3D.camX); }
        const peau = (typeof peauDino === 'function') ? peauDino() : null;
        if (peau) o.espece = peau.espece || (typeof especeDe === 'function' ? especeDe(peau) : null);
        if (typeof styleIdx === 'function') o.style = styleIdx();
      }
      if (S) {
        const p = S.opts || {};
        o.opts = { vitesse: p.vitesse, difficulte: p.difficulte, cycle: p.cycle, res: p.res, plein: p.plein, langue: p.langue, accel: p.accel, volume: p.volume };
        o.debloque = S.debloque; o.dino = S.dino;
      }
      if (typeof CHEATS !== 'undefined') {
        const actifs = ['tete', 'lunettes', 'chapeau', 'geant', 'minus', 'disco', 'invincible', 'lune', 'saut', 'lent', 'pluie', 'infinis']
          .filter((k) => CHEATS[k]);
        if (actifs.length) o.codes = actifs;
      }
    } catch (e) { o.contexte_erreur = String(e).slice(0, 80); }
    return o;
  },

  entete() {
    const lignes = [];
    try { lignes.push('DINOCHRONO ' + this.version() + ' — session du ' + new Date().toLocaleString()); } catch (e) { }
    try { lignes.push('environnement : ' + (window.nw ? 'NW.js ' + ((process && process.versions && process.versions.nw) || '') + ' / Chromium ' + ((process && process.versions && process.versions.chromium) || '') : 'navigateur') + ' — ' + navigator.userAgent); } catch (e) { }
    try { lignes.push('écran ' + window.innerWidth + 'x' + window.innerHeight + ' css, devicePixelRatio ' + window.devicePixelRatio); } catch (e) { }
    lignes.push('carte graphique : ' + this.gpu());
    return lignes;
  },

  _storage: null,
  lecteur() {
    if (this._storage) return this._storage;
    let l = [];
    try { l = JSON.parse(localStorage.getItem(this.CLE) || '[]'); if (!Array.isArray(l)) l = []; } catch (e) { l = []; }
    return (this._storage = l);
  },

  /* consigner(niveau, message, pile, origine) — une ligne d'horodatage + contexte */
  consigner(niveau, message, pile, origine) {
    const c = this.contexte();
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');   /* heure LOCALE du joueur */
    const quand = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    const txt = '[' + quand + '] ' + niveau + (origine ? ' ' + origine : '') + ' | ' + message
      + (pile ? '\n    pile: ' + String(pile).split('\n').slice(0, 7).join('\n          ') : '')
      + '\n    jeu: ' + JSON.stringify(c);
    /* miroir localStorage (borné) */
    try {
      const l = this.lecteur();
      l.push(txt);
      while (l.length > this.MAX_ENTREES) l.shift();
      localStorage.setItem(this.CLE, JSON.stringify(l));
    } catch (e) { }
    /* fichier erreurs.log */
    const chemin = this.chemin();
    if (chemin) {
      try {
        const fs = window.nw.require('fs');
        if (!this._enteteFaite) {
          this._enteteFaite = true;
          fs.appendFileSync(chemin, '\n=== ' + this.entete().join('\n=== ') + '\n');
        }
        /* garde-fou de taille : la moitié récente est gardée */
        if ((this._ecritures++ & 15) === 0) {
          let taille = 0;
          try { taille = fs.statSync(chemin).size; } catch (e2) { }
          if (taille > this.MAX_OCTETS) {
            const brut = fs.readFileSync(chemin, 'utf8');
            const lignes = brut.split('\n');
            fs.writeFileSync(chemin, lignes.slice(Math.floor(lignes.length / 2)).join('\n'));
          }
        }
        fs.appendFileSync(chemin, txt + '\n');
      } catch (e) { }
    }
    return txt;
  },

  /* notification à l'écran (au plus toutes les 4 s) */
  _notifier(message) {
    try {
      const mtn = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (mtn - this._derniereNotif < 4000) return;
      this._derniereNotif = mtn;
      if (typeof UI !== 'undefined' && UI.bandeau) UI.bandeau(message, 3.6);
    } catch (e) { }
  },

  /* ERREUR interceptée par la boucle (main.js) ou un habillage.
     `condensee` : l'erreur se répète à chaque image depuis moins de 10 s
     (une tempête vient de ramener au menu) — une ligne pour 25, pas d'inondation. */
  _condensees: 0,
  erreur(e, origine, condensee) {
    if (condensee) { this._condensees++; if (this._condensees % 25 !== 1) return; }
    else this._condensees = 0;
    const msg = (e && e.message) ? (e.name ? e.name + ': ' : '') + e.message : String(e);
    const pile = (e && e.stack) ? String(e.stack) : (e && e.message) || '';
    try { console.error('[DINOCHRONO] ' + (origine || 'erreur'), e); } catch (e2) { }
    try { this.consigner('ERREUR', (condensee ? '(répétée ×' + this._condensees + ') ' : '') + msg.slice(0, 300), pile, origine); } catch (e2) { }
    this._notifier(T('⚠ Incident consigné : voir erreurs.log'));
  },

  /* FILET de rendu : un peintre a lâché — le reste de l'image est dessiné,
     l'incident est consigné UNE FOIS par clé (jamais deux fois le même) */
  filet(cle, e) {
    if (this._filets[cle]) return;
    this._filets[cle] = true;
    const msg = (e && e.message) ? String(e.message) : String(e);
    try { console.error('[DINOCHRONO] filet ' + cle, e); } catch (e2) { }
    try { this.consigner('FILET ' + cle, msg.slice(0, 300), (e && e.stack) || '', 'filet'); } catch (e2) { }
  },

  /* MARQUEUR : jalon de progression (départ, portail, changement de tableau) */
  marqueur(txt) {
    try { this.consigner('MARQUEUR', String(txt).slice(0, 160), '', ''); } catch (e) { }
  },

  /* consultation (tests, débogage) */
  tout() { return this.lecteur().slice(); },
  vider() {
    this._storage = [];
    this._filets = {};
    try { localStorage.removeItem(this.CLE); } catch (e) { }
  },
};
