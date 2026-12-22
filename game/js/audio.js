/* DINOCHRONO — audio : effets synthétisés + séquenceur musical par époque */
'use strict';

const Au = {
  ctx: null, master: null, sfxGain: null, musGain: null,
  _bruit: null, _timerMusique: null, _prochaineNote: 0, _pas: 0, _ere: 0, _actif: false,

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
    this.musGain = this.ctx.createGain(); this.musGain.connect(this.master);
    this.setVolume((Save.data && Save.data.opts.volume) || 8);
    // tampon de bruit blanc partagé
    const len = this.ctx.sampleRate * 1;
    this._bruit = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this._bruit.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  },

  setVolume(v) {
    if (!this.master) return;
    this.master.gain.value = U.clamp(v / 10, 0, 1) * 0.9;
  },

  _env(t0, a, d, peak) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    return g;
  },

  _osc(type, f0, f1, t0, dur, peak, dest) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = this._env(t0, 0.008, dur, peak);
    o.connect(g); g.connect(dest || this.sfxGain);
    o.start(t0); o.stop(t0 + dur + 0.1);
  },

  _noise(t0, dur, peak, freq, dest) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._bruit; src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = freq < 600 ? 'lowpass' : 'bandpass';
    f.frequency.value = freq || 900;
    const g = this._env(t0, 0.005, dur, peak);
    src.connect(f); f.connect(g); g.connect(dest || this.sfxGain);
    src.start(t0); src.stop(t0 + dur + 0.1);
  },

  /* ---------- Effets ---------- */
  saut() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('square', 210, 470, t, .13, .18); },
  battement() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._noise(t, .09, .1, 1600); this._osc('sine', 320, 420, t, .1, .12); },
  atterrissage() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._noise(t, .08, .12, 300); },
  piece() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('sine', 1046, 1046, t, .07, .16); this._osc('sine', 1318, 1318, t + .07, .1, .16); },
  pouvoir() { if (!this.ensure()) return; const t = this.ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => this._osc('square', f, f, t + i * .07, .09, .14)); },
  finPouvoir() { if (!this.ensure()) return; const t = this.ctx.currentTime; [784, 659, 523].forEach((f, i) => this._osc('triangle', f, f, t + i * .06, .08, .12)); },
  bouleFeu() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._noise(t, .16, .16, 700); this._osc('sawtooth', 180, 60, t, .16, .1); },
  briser() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._noise(t, .18, .2, 1100); this._osc('square', 140, 60, t, .12, .12); },
  impact() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._noise(t, .3, .28, 250); this._osc('sine', 120, 40, t, .35, .3); this._osc('sawtooth', 300, 70, t, .3, .1); },
  clic() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('square', 640, 640, t, .04, .1); },
  /* v1.12 — GAG INTERACTIF : le petit « boing » de cartoon du moment
     bonus (distinct de TOUS les sons de gameplay : le joueur ne le
     confond jamais avec une pièce ou un pouvoir ramassés) */
  gag() {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    this._osc('sine', 220, 520, t, .16, .12);
    this._osc('sine', 330, 660, t + .09, .14, .08);
    this._noise(t, .05, .04, 2400);
  },
  succes() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('sine', 1318, 1318, t, .12, .16); this._osc('sine', 1568, 1568, t + .09, .16, .16); },
  sablier() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('sine', 900, 200, t, .5, .14); this._osc('sine', 620, 140, t + .05, .5, .1); },
  niveauFini() { if (!this.ensure()) return; const t = this.ctx.currentTime; const seq = [[523, 0, .12], [523, .13, .12], [659, .27, .12], [784, .42, .18], [1046, .62, .3]]; seq.forEach(([f, dt, d]) => this._osc('square', f, f, t + dt, d, .15)); },
  gagne() { if (!this.ensure()) return; const t = this.ctx.currentTime; const seq = [[392, 0, .2], [523, .2, .2], [659, .4, .2], [784, .6, .35], [1046, .8, .5]]; seq.forEach(([f, dt, d]) => this._osc('triangle', f, f, t + dt, d, .18)); },
  mourir() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('sawtooth', 300, 70, t, .45, .18); this._noise(t, .2, .14, 400); },
  portail() { if (!this.ensure()) return; const t = this.ctx.currentTime; this._osc('sine', 400, 900, t, .4, .12); this._osc('sine', 600, 1300, t + .1, .4, .1); },

  /* ---------- Musique (séquenceur 16 pas, look-ahead) ---------- */
  midi(m) { return 440 * Math.pow(2, (m - 69) / 12); },

  musique(ereIdx) {
    if (!this.ensure()) return;
    /* v1.10 : l'époque JEU ORIGINAL n'a pas de musique (null) — la boucle
       du séquenceur ne doit jamais tomber sur un thème inexistant */
    if (!(ERAS[ereIdx] && ERAS[ereIdx].musique)) { this.musiqueStop(); return; }
    this._ere = ereIdx; this._pas = 0;
    if (this._actif) return;
    this._actif = true;
    this._prochaineNote = this.ctx.currentTime + 0.1;
    this._timerMusique = setInterval(() => this._ordonnancer(), 40);
  },

  musiqueStop() {
    if (this._timerMusique) { clearInterval(this._timerMusique); this._timerMusique = null; }
    this._actif = false;
  },

  _ordonnancer() {
    if (!Save.data) return;
    if (Save.data.opts.volume === 0) return; // muet : ne rien planifier
    const m = ERAS[this._ere] && ERAS[this._ere].musique;
    if (!m) return;   /* v1.10 : époque sans thème (JEU ORIGINAL) : silence */
    const dureePas = 60 / m.bpm / 4;
    while (this._prochaineNote < this.ctx.currentTime + 0.18) {
      const p = this._pas % 16;
      const t = this._prochaineNote;
      // basse
      const b = m.basse[p];
      if (b !== null && b !== undefined) {
        const f = this.midi(m.root - 12 + m.gamme[U.clamp(b, 0, 7)]);
        this._osc('triangle', f, f, t, dureePas * 1.8, .20, this.musGain);
      }
      // mélodie
      const l = m.lead[p];
      if (l !== null && l !== undefined) {
        const f = this.midi(m.root + 12 + m.gamme[U.clamp(l, 0, 7)]);
        this._osc(m.onde, f, f, t, dureePas * 1.6, .085, this.musGain);
      }
      // percussions génériques
      if (p % 8 === 0) { this._osc('sine', 150, 45, t, .12, .3, this.musGain); }
      if (p % 4 === 2) { this._noise(t, .05, .06, 3200, this.musGain); }
      if (p % 2 === 1 && this._ere !== 0) { this._noise(t, .03, .03, 5000, this.musGain); }
      this._pas++;
      this._prochaineNote += dureePas;
    }
  },
};
