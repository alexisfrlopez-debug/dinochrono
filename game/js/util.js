/* DINOCHRONO — utilitaires : maths, aléatoire, sauvegarde */
'use strict';

const U = {
  clamp: (v, a, b) => v < a ? a : (v > b ? b : v),
  lerp: (a, b, t) => a + (b - a) * t,
  rand: (a, b) => a + Math.random() * (b - a),
  randi: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  choice: (arr) => arr[Math.floor(Math.random() * arr.length)],
  chance: (p) => Math.random() < p,
  easeOut: (t) => 1 - Math.pow(1 - t, 3),
  easeIn: (t) => t * t * t,
  easeInOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  back: (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  fmt: (n) => {
    const s = Math.round(n).toString();
    /* v1.7 : séparateurs selon la langue — fine espace FR, virgule EN */
    const sep = (typeof I18N !== 'undefined' && I18N.langue === 'en') ? ',' : ' ';
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  },
  fmt1: (n) => {
    const v = (Math.round(n * 10) / 10).toFixed(1);
    return (typeof I18N !== 'undefined' && I18N.langue === 'en') ? v : v.replace('.', ',');
  },
  hex2rgb: (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)],
  hexA: (hex, a) => { const c = U.hex2rgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; },
  shade: (hex, f) => {
    let [r, g, b] = U.hex2rgb(hex);
    if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  },
  mix: (h1, h2, t) => {
    const a = U.hex2rgb(h1), b = U.hex2rgb(h2);
    return `rgb(${a[0] + (b[0] - a[0]) * t | 0},${a[1] + (b[1] - a[1]) * t | 0},${a[2] + (b[2] - a[2]) * t | 0})`;
  },
};

/* Constantes de jeu (unités de référence : 1080 px de haut) */
const CFG = {
  REF: 1080,
  GRAVITE: 3600,
  SAUT: -1100,
  GRAVITE_MAINTENU: 700,
  MAINTIEN_MAX: 0.33,
  VOL_GRAVITE: 1400,
  VOL_IMPULSION: -600,
  COYOTE: 0.09,
  TAMPON: 0.12,
  DINO_X: 0.21,
  METRE: 10,
  HAUTEURS_AIR: { haut: 168, bas: 76 },
};

/* ---------- Niveaux de difficulté : gèrent l'espacement entre les obstacles ---------- */
const DIFFICULTES = [
  { nom: 'BALADE', court: 'Balade', mult: 1.75, sous: 'Obstacles très espacés — parfait pour admirer le paysage', couleur: '#4DE1A0' },
  { nom: 'NORMAL', court: 'Normal', mult: 1.0, sous: 'Le rythme officiel du continuum temporel', couleur: '#7EE0FF' },
  { nom: 'SPORTIF', court: 'Sportif', mult: 0.8, sous: 'Obstacles rapprochés — gare aux petits genoux !', couleur: '#FFB84D' },
  { nom: 'FURIE', court: 'Furie', mult: 0.62, sous: 'Ultra serré — même le T-Rex transpire', couleur: '#FF5E7E' },
];
function difficulte() {
  const d = (Save.data && Save.data.opts && Save.data.opts.difficulte) || 0;
  return DIFFICULTES[U.clamp(d | 0, 0, DIFFICULTES.length - 1)];
}

/* ---------- Cycle jour/nuit : passages progressifs jour→nuit→jour ---------- */
const CYCLES = [
  { nom: 'DYNAMIQUE', court: 'Dynamique', sous: 'Le jour devient nuit, puis se lève à nouveau' },
  { nom: 'TOUJOURS JOUR', court: 'Jour fixe', sous: 'Grand soleil permanent, aucun changement' },
  { nom: 'TOUJOURS NUIT', court: 'Nuit fixe', sous: 'Nuit permanente, population nocturne garantie' },
];
function cycleOpt() {
  const c = (Save.data && Save.data.opts && Save.data.opts.cycle) | 0;
  return CYCLES[U.clamp(c, 0, CYCLES.length - 1)];
}

/* ---------- Styles graphiques (v1.3 / v1.6 : + PHOTO ANIMÉ) ---------- */
const STYLES = [
  { nom: 'CARTOON', court: 'Cartoon', sous: 'Le look officiel du continuum temporel' },
  { nom: 'PIXEL ART', court: 'Pixel art', sous: 'Gros pixels rétro, comme en 1987' },
  { nom: 'RÉALISME', court: 'Réalisme', sous: 'Lumières travaillées, couleurs sobres' },
  { nom: 'PHOTO-RÉALISME', court: 'Photo-réal.', sous: 'Profondeur de champ, bloom lumineux et grain' },
  { nom: "DESSIN D'ENFANT", court: "Dessin d'enfant", sous: 'Feutres, papier granuleux et tracés qui tremblent' },
  { nom: 'PHOTO ANIMÉ', court: 'Photo animé', sous: 'Photos découpées et digitisées, façon Mortal Kombat' },
  { nom: 'DÉLIRE GRAPHIQUE', court: 'Délire graphique', sous: 'Palettes bonus qui font tourner les 6 styles en pleine course' },
];
const DELIRE_IDX = 6;   /* index du style DÉLIRE GRAPHIQUE dans STYLES */
function styleOpt() {
  const st = (Save.data && Save.data.opts && Save.data.opts.style) | 0;
  return STYLES[U.clamp(st, 0, STYLES.length - 1)];
}
/* v1.10 — style EFFECTIF pour le RENDU : le DÉLIRE GRAPHIQUE (index 6) est
   un méta-style « cartoon + palettes » — il rend exactement comme le cartoon.
   Toute lecture graphique passe par ici (palette, matériaux, post-traitement,
   photos…) : jamais de style 6 dans les peintres. */
function styleIdx() {
  const st = (Save.data && Save.data.opts && Save.data.opts.style) | 0;
  return (st === DELIRE_IDX) ? 0 : U.clamp(st, 0, 5);
}

/* ---------- Résolution interne (v1.5) — selon la configuration de la machine ---------- */
const RESOLUTIONS = [
  { nom: 'AUTO', court: 'Auto', sous: 'Plein écran natif — la définition de l\'écran' },
  { nom: '1080p', court: '1080p', sous: 'Bonne qualité, plus léger que l\'auto sur grands écrans' },
  { nom: '720p', court: '720p', sous: 'Image plus douce — pour les petites machines' },
  { nom: '540p', court: '540p', sous: 'Priorité fluidité — image floue assumée' },
];
function resOpt() {
  const r = (Save.data && Save.data.opts && Save.data.opts.res) | 0;
  return RESOLUTIONS[U.clamp(r, 0, RESOLUTIONS.length - 1)];
}

/* ---------- Sauvegarde (localStorage + miroir fichier pour le mode portable) ---------- */
const SAUVEGARDE_CLE = 'dinochrono_v1';

const Save = {
  data: null,

  def() {
    return {
      t: 0,
      opts: { vitesse: 1.0, difficulte: 1, cycle: 0, style: 0, volume: 8, plein: true, res: 0, vue3d: 0, langue: 'fr', accel: false, voix: true },
      dino: 0,
      debloque: 1,
      aventureFinie: false,
      best: {},
      infiniRecord: 0,
      originalRecord: 0,
      pieces: 0,
      pouvoirs: { ailes: 0, feu: 0, cornes: 0, licorne: 0, sablier: 0 },
      succes: {},
      mots: {},   /* v1.11 : mots cachés trouvés (déverrouillent les codes déco) */
    };
  },

  cheminFichier() {
    try {
      if (window.nw && window.nw.require) {
        const fs = window.nw.require('fs');
        const path = window.nw.require('path');
        return path.join(path.dirname(process.execPath), 'sauvegarde.json');
      }
    } catch (e) { }
    return null;
  },

  load() {
    let brut = null;
    try { brut = localStorage.getItem(SAUVEGARDE_CLE); } catch (e) { }
    let d = null;
    try { if (brut) d = JSON.parse(brut); } catch (e) { d = null; }
    const chemin = this.cheminFichier();
    if (chemin) {
      try {
        const fs = window.nw.require('fs');
        if (fs.existsSync(chemin)) {
          const f = JSON.parse(fs.readFileSync(chemin, 'utf8'));
          if (!d || (f.t || 0) >= (d.t || 0)) d = f;
        }
      } catch (e) { }
    }
    const base = this.def();
    this.data = Object.assign(base, d || {});
    this.data.opts = Object.assign(this.def().opts, (d && d.opts) || {});
    this.data.pouvoirs = Object.assign(this.def().pouvoirs, (d && d.pouvoirs) || {});
    this.data.succes = (d && d.succes) || {};
    this.data.best = (d && d.best) || {};
    this.data.mots = (d && d.mots) || {};   /* v1.11 : mots cachés trouvés */
    return this.data;
  },

  save() {
    if (!this.data) return;
    this.data.t = Date.now();
    const brut = JSON.stringify(this.data);
    try { localStorage.setItem(SAUVEGARDE_CLE, brut); } catch (e) { }
    const chemin = this.cheminFichier();
    if (chemin) {
      try { window.nw.require('fs').writeFileSync(chemin, brut); } catch (e) { }
    }
  },

  effacer() { this.data = this.def(); this.save(); },
};

/* Paramètres de debug passés dans l'URL (?era=3&bot=1&etat=playing…) */
const DBG = (() => {
  const q = new URLSearchParams(location.search);
  const o = {};
  if (q.has('era')) o.era = U.clamp(parseInt(q.get('era')) || 0, 0, 9);
  if (q.has('etat')) o.etat = q.get('etat');
  if (q.has('bot')) o.bot = true;
  if (q.has('pouvoir')) o.pouvoir = q.get('pouvoir');
  if (q.has('dieu')) o.dieu = true;
  if (q.has('dist')) o.dist = parseInt(q.get('dist')) || 0;
  if (q.has('vitesse')) o.vitesse = parseFloat(q.get('vitesse')) || 1;
  if (q.has('difficulte')) o.difficulte = U.clamp(parseInt(q.get('difficulte')) || 0, 0, 3);
  if (q.has('cycle')) o.cycle = U.clamp(parseInt(q.get('cycle')) || 0, 0, 2);
  if (q.has('style')) o.style = U.clamp(parseInt(q.get('style')) || 0, 0, STYLES.length - 1);
  if (q.has('nuit')) o.nuit = U.clamp(parseFloat(q.get('nuit')) || 0, 0, 1);
  if (q.has('res')) o.res = U.clamp(parseInt(q.get('res')) || 0, 0, RESOLUTIONS.length - 1);
  if (q.has('mode3d')) o.mode3d = true;
  if (q.has('vue3d')) o.vue3d = U.clamp(parseInt(q.get('vue3d')) || 0, 0, 1);
  if (q.has('lang')) o.lang = (q.get('lang') === 'en') ? 'en' : 'fr';
  if (q.has('accel')) o.accel = q.get('accel') !== '0';
  if (q.has('original')) o.original = true;
  if (q.has('delire')) o.delire = true;   /* v1.9 : lancement direct du DÉLIRE GRAPHIQUE */
  if (q.has('infini')) o.infini = true;   /* v1.10 : lancement direct de la COURSE INFINIE */
  if (q.has('cine')) o.cine = true;       /* v1.10 : cinématique de fin (test/debug) */
  return o;
})();

/* ---------- v1.10 : CODES SECRETS (menu caché « cheat ») ----------
   Toggles de session (jamais sauvegardés). Tant qu'un code est actif, la
   partie est marquée « TRICHE » : records et succès sont désactivés. */
const CHEATS = {
  invincible: false,   // DIEU : aucune collision ne tue
  lune: false,         // gravité lunaire
  saut: false,         // super saut
  lent: false,         // ralenti ×0,6
  pluie: false,         // pluie de pièces
  infinis: false,      // pouvoirs inépuisables
  /* v1.11 : CODES DÉCO — déverrouillés par les MOTS CACHÉS peints dans
     les décors (Save.data.mots, cf. secrets.js). Purement cosmétiques :
     ils ne figurent PAS dans triche() — records et succès restent valides. */
  tete: false,         // GROSSE TÊTE : la tête du dino gonfle
  lunettes: false,     // LUNETTES DE SOLEIL posées sur l'œil
  chapeau: false,      // CHAPEREAU MELON entre les épis
  geant: false,        // DINO GÉANT (dessin ×1,35, boîte inchangée)
  minus: false,        // DINO MINUS (dessin ×0,7, boîte inchangée)
  disco: false,        // BOÎTE DE NUIT : teinte qui tourne sur le monde
  triche() {
    for (const k of ['invincible', 'lune', 'saut', 'lent', 'pluie', 'infinis'])
      if (this[k]) return true;
    return false;
  },
};
