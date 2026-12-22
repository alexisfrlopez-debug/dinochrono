/* DINOCHRONO — audio : effets synthétisés + séquenceur musical par époque */
'use strict';

const Au = {
  ctx: null, master: null, sfxGain: null, musGain: null, ambGain: null,
  _bruit: null, _timerMusique: null, _prochaineNote: 0, _pas: 0, _ere: 0, _actif: false,
  _ambTimer: null, _ambProch: 0, _ambTic: 0, _fouleTimer: null,

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
    this.musGain = this.ctx.createGain(); this.musGain.connect(this.master);
    /* v1.13 : lit séparé pour les AMBIANCES et la foule — toujours discret */
    this.ambGain = this.ctx.createGain(); this.ambGain.gain.value = 0.8; this.ambGain.connect(this.master);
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
    const k = U.clamp(v / 10, 0, 1) * 0.9;
    this.master.gain.value = k;
    /* v1.14 : les VOIX DICTÉES (TTS) sont des éléments <audio>, hors du
       graphe WebAudio (file:// oblige) — leur volume suit le même curseur */
    if (typeof TTS !== 'undefined' && TTS.regleVolume) TTS.regleVolume(k);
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

  /* ---------- v1.13 : LA BÊTE S'ENTEND ----------
     Bruitages du dinosaure et ambiances discrètes à l'écran. Discipline :
     tout est court, bas (pics ≤ .06 pour la vie courante), et le rugissement
     reste RÉSERVÉ aux grands moments (départ, époque nouvelle, gardien). */
  /* un pas au sol — alternance gauche/droite (clic mat + petit thud) */
  pas(alt) {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    this._noise(t, .05, .05, alt ? 360 : 310);
    this._osc('sine', alt ? 126 : 112, alt ? 84 : 74, t, .07, .045);
  },
  /* un grognement du dino — bref, grave, en coin de piste sonore */
  grogne() {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator(), o2 = this.ctx.createOscillator();
    o1.type = o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(96, t); o1.frequency.linearRampToValueAtTime(72, t + .5);
    o2.frequency.setValueAtTime(98.5, t); o2.frequency.linearRampToValueAtTime(70, t + .5);
    const vib = this.ctx.createOscillator(); vib.frequency.value = 13;
    const vg = this.ctx.createGain(); vg.gain.value = 5.5;
    vib.connect(vg); vg.connect(o1.frequency);
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(430, t); f.frequency.linearRampToValueAtTime(170, t + .5);
    const g = this._env(t, .06, .48, .055);
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.sfxGain);
    vib.start(t); vib.stop(t + .55);
    o1.start(t); o1.stop(t + .55); o2.start(t); o2.stop(t + .55);
    this._noise(t + .04, .42, .02, 250);
  },
  /* le rugissement — LE moment (départ, époque, gardien) : ample et bref */
  rugissement() {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    for (const [f0, f1, del] of [[150, 58, 0], [156, 52, .05]]) {
      const o = this.ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f0, t + del);
      o.frequency.exponentialRampToValueAtTime(f1, t + del + .55);
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(900, t + del);
      f.frequency.exponentialRampToValueAtTime(230, t + del + .7);
      const g = this._env(t + del, .05, .75, .15);
      o.connect(f); f.connect(g); g.connect(this.sfxGain);
      o.start(t + del); o.stop(t + del + .85);
    }
    this._noise(t, .7, .09, 520);          /* souffle de gueule */
    this._noise(t + .07, .5, .05, 230);
  },
  /* battement d'ailes doux (ptérodactyle en vol, envol du pouvoir) */
  battementDoux() {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    this._noise(t, .13, .05, 950);
    this._noise(t + .02, .09, .03, 1600);
  },
  /* un souffle d'envol discret (décollage du dino, décollage du pouvoir) */
  envolDoux() {
    if (!this.ensure()) return;
    const t = this.ctx.currentTime;
    this._noise(t, .16, .04, 700);
  },

  /* ---------- v1.13 : AMBIANCES À L'ÉCRAN (discrètes, jamais envahissantes) ----------
     Une table par époque : un SOUFFLE de fond en boucle lente + un tic
     d'époque rare (criquets, oiseau, ferraille, blip numérique…). Tout passe
     par ambGain et reste sous les pieds de la musique. */
  AMB: {
    prehistoire: { lit: 1.7, f: 420, tic: 'criquet' },
    egypte: { lit: 2.3, f: 300, tic: 'souffle' },
    rome: { lit: 2.0, f: 620, tic: 'foule' },
    moyenage: { lit: 2.5, f: 380, tic: 'oiseau' },
    farwest: { lit: 2.7, f: 520, tic: 'souffle' },
    usines: { lit: 1.6, f: 210, tic: 'clank' },
    neon: { lit: 1.9, f: 270, tic: 'blip' },
    ville: { lit: 2.1, f: 175, tic: 'passe' },
    cyberpunk: { lit: 1.8, f: 235, tic: 'blip' },
    magique: { lit: 2.9, f: 320, tic: 'etoile' },
  },
  amb(ereId) {
    if (!this.ensure()) return;
    this.ambStop();
    const conf = this.AMB[ereId];
    if (!conf) return;                 /* JEU ORIGINAL (et inconnu) : silence */
    this._ambProch = 0;
    this._ambTic = this.ctx.currentTime + U.rand(2.5, 5);
    this._ambTimer = setInterval(() => this._ambTick(conf), 130);
  },
  ambStop() {
    if (this._ambTimer) { clearInterval(this._ambTimer); this._ambTimer = null; }
  },
  ambActive() { return !!this._ambTimer; },
  _ambTick(c) {
    if (!Save.data || Save.data.opts.volume === 0) return;
    if (this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    if (t < this._ambProch) return;
    this._ambProch = t + c.lit * U.rand(.8, 1.25);
    this._noise(t, c.lit * 1.15, .035, c.f, this.ambGain);   /* souffle de fond */
    if (t >= this._ambTic) {
      this._ambTic = t + U.rand(3, 7.5);
      this._ambTic2(c.tic, t);
    }
  },
  _ambTic2(k, t) {
    const G = this.ambGain;
    switch (k) {
      case 'criquet':
        for (let i = 0; i < 3; i++) this._osc('square', 4250 + i * 40, 4250, t + i * .085, .03, .011, G);
        break;
      case 'oiseau':
        this._osc('sine', 2100, 2850, t, .09, .03, G);
        this._osc('sine', 2600, 2250, t + .15, .07, .025, G);
        break;
      case 'clank':
        this._noise(t, .06, .035, 330, G);
        this._osc('square', 185, 140, t, .05, .018, G);
        break;
      case 'blip':
        this._osc('square', 880, 1245, t, .05, .013, G);
        break;
      case 'passe':
        this._noise(t, .45, .04, 800, G);      /* un véhicule qui file */
        break;
      case 'etoile': {
        const fs = [1568, 1760, 2093, 2349];
        this._osc('sine', fs[(Math.random() * 4) | 0], fs[(Math.random() * 4) | 0] * 1.01, t, .22, .02, G);
        break;
      }
      case 'foule':
        this._noise(t, .8, .02, 640, G);
        break;
      default:
        this._noise(t, .9, .03, 380, G);       /* souffle long */
        break;
    }
  },

  /* la FOULE des parades (défaite et fin de course) : rumeur + applaudissements */
  foule(on) {
    if (on) {
      if (!this.ensure() || this._fouleTimer) return;
      this._fouleTimer = setInterval(() => {
        if (!Save.data || Save.data.opts.volume === 0) return;
        const t = this.ctx.currentTime;
        this._noise(t, .32, .03, 640, this.ambGain);
        if (Math.random() < .16) for (let i = 0; i < 2 + Math.random() * 3; i++)
          this._noise(t + i * .03, .04, .03, 1250, this.ambGain);
        if (Math.random() < .05) this._osc('sine', 880, 1350, t, .2, .018, this.ambGain);
      }, 270);
    } else if (this._fouleTimer) {
      clearInterval(this._fouleTimer); this._fouleTimer = null;
    }
  },
  fouleActive() { return !!this._fouleTimer; },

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
