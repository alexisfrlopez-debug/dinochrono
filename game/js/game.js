/* DINOCHRONO — cœur du jeu : états, physique, pouvoirs, progression */
'use strict';

const Jeu = {
  canvas: null, ctx: null,
  W: 0, H: 0, s: 1, gy: 0, t: 0,

  etat: 'titre',
  eraIdx: 0, era: null, pal: null, couche: null,
  niveau: 1, infini: false, cible: 0, recordPts: 0,

  scrollX: 0, v: 0, dist: 0, pts: 0, bonusPts: 0, piecesRun: 0,
  dino: null, obstacles: [], items: [],
  particules: null, textes: null, boules: null, etiquettes: null,
  prochObst: 1.4, prochItem: 4, prochainFeu: 0, prochainAmb: 0, ambType: 'feuilles',
  anachroQueue: [], ligneMort: '', mortT: 0, introT: 0, carteT: 0,
  pouvoir: null, portail: null, secousse: 0, flashEre: 0, tempsSansSauv: 0,
  vus: {}, botAppui: 0,

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particules = new Particules();
    this.textes = new TextesFlottants();
    this.boules = new BoulesFeu();
    this.etiquettes = new Etiquettes();
    this.dino = {
      x: 0, y: 0, vy: 0, auSol: true, phase: 0, sq: 0, maintien: 0,
      coyote: 0, tampon: 0, vol: false, mort: false, cligne: 0, battement: 0, monter: false,
    };
    this.redim();
    this.setEre(DBG.era || 0);
    this.dino.x = this.W * CFG.DINO_X;
    this.dino.y = this.gy;
    if (DBG.etat) {
      this.etat = DBG.etat === 'joue' ? 'intro' : DBG.etat;
      if (DBG.etat === 'joue') this.demarrer(DBG.era !== undefined ? DBG.era + 1 : 1, DBG.dist);
      if (DBG.pouvoir) { setTimeout(() => { this.donnerPouvoir(DBG.pouvoir); }, 800); }
    }
  },

  redim() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = window.innerWidth, h = window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.W = w; this.H = h;
    this.s = h / CFG.REF;
    this.gy = Math.round(h * 0.82);
    if (this.era) this.setEre(this.eraIdx);
    if (this.dino) {
      this.dino.x = Math.max(w * CFG.DINO_X, 120);
      if (this.dino.y) this.dino.y = Math.min(this.dino.y, this.gy);
    }
  },

  setEre(i) {
    this.eraIdx = ((i % ERAS.length) + ERAS.length) % ERAS.length;
    this.era = ERAS[this.eraIdx];
    this.pal = this.era.pal;
    this.couche = EraArt.construire(this.era, this.s);
    this.ambType = { prehistoire: 'feuilles', egypte: 'sable', rome: 'feuilles', moyenage: 'feuilles', farwest: 'sable', usines: 'fumee', neon: 'etoiles', ville: 'feuilles', cyberpunk: 'pluie', magique: 'etoiles' }[this.era.id] || 'feuilles';
  },

  /* ---------- Lancement ---------- */
  demarrer(niv, distDepart) {
    this.infini = niv === 'infini';
    this.niveau = this.infini ? 0 : U.clamp(niv, 1, 10);
    this.setEre(this.infini ? 0 : this.niveau - 1);
    const d = this.dino;
    d.y = this.gy; d.vy = 0; d.auSol = true; d.mort = false; d.vol = false; d.maintien = 0; d.sq = 0;
    this.scrollX = 0; this.dist = distDepart || 0; this.bonusPts = 0; this.piecesRun = 0;
    this.obstacles.length = 0; this.items.length = 0; this.boules.liste.length = 0;
    this.etiquettes.liste.length = 0; this.textes.liste.length = 0;
    this.particules.liste.length = 0;
    this.pouvoir = null; this.portail = null; this.secousse = 0;
    this.vus = {};
    this.cible = this.infini ? Infinity : this.era.dist;
    this.recordPts = this.infini ? (Save.data.infiniRecord || 0) : ((Save.data.best[this.niveau] || {}).pts || 0);
    this.prochObst = 1.7; this.prochItem = U.rand(2.5, 5); this.prochainFeu = 0;
    this.anachroQueue = this.infini
      ? [500, 1150, 1800, 2450]
      : [this.cible * .18, this.cible * .5, this.cible * .8];
    this.etat = 'intro'; this.introT = 0;
    Au.musique(this.eraIdx);
    if (DBG.vitesse) Save.data.opts.vitesse = U.clamp(DBG.vitesse, .5, 1.5);
    if (DBG.difficulte !== undefined) Save.data.opts.difficulte = U.clamp(DBG.difficulte, 0, 3);
  },

  /* ---------- Pouvoirs ---------- */
  donnerPouvoir(type) {
    if (!ITEMS[type]) return;
    if (type === 'piece') {
      this.piecesRun++; Save.data.pieces++;
      const gain = this.pouvoir && this.pouvoir.type === 'licorne' ? 100 : 50;
      this.bonusPts += gain;
      this.textes.add('+' + gain, this.dino.x + 70 * this.s, this.dino.y - 150 * this.s, '#FFD23F', 42);
      Au.piece();
      if (Save.data.pieces >= 100) this.succes('pieces100');
      return;
    }
    const dur = ITEMS[type].duree;
    this.pouvoir = { type, t: dur, tmax: dur };
    Au.pouvoir();
    this.particules.etincelle(this.dino.x, this.dino.y - 60 * this.s, 14, this.s, ITEMS[type].couleur);
    this.textes.add(ITEMS[type].nom + ' !', this.dino.x + 40 * this.s, this.dino.y - 190 * this.s, ITEMS[type].couleur, 40);
    const d = this.dino;
    if (type === 'ailes' || type === 'licorne') {
      d.vol = true; d.auSol = false;
      if (d.vy > 0) d.vy = -200 * this.s;
    } else { d.vol = false; }
    if (!Save.data.pouvoirs[type]) { Save.data.pouvoirs[type] = 1; this.succes(type); }
    else Save.data.pouvoirs[type]++;
  },

  finPouvoir() {
    if (!this.pouvoir) return;
    const ty = this.pouvoir.type;
    this.pouvoir = null;
    Au.finPouvoir();
    this.particules.fumee(this.dino.x, this.dino.y - 60 * this.s, this.s);
    if (ty === 'ailes' || ty === 'licorne') { this.dino.vol = false; }
  },

  /* ---------- Contrôle espace ---------- */
  espaceBas() {
    if (this.etat !== 'joue') return;
    const d = this.dino;
    if (d.vol) {
      d.vy = CFG.VOL_IMPULSION * this.s;
      d.battement++; d.monter = true;
      Au.battement();
      this.particules.add({ x: d.x - 20 * this.s, y: d.y - 70 * this.s, vx: -120 * this.s, vy: 60 * this.s, vie: .4, tmax: .4, taille: 6 * this.s, couleur: '#FFFFFF', type: 'etoile' });
      return;
    }
    d.tampon = CFG.TAMPON;
    if (!d.auSol && d.coyote <= 0) return;
    this.saut();
  },

  saut() {
    const d = this.dino;
    d.vy = CFG.SAUT * this.s;
    d.auSol = false; d.coyote = 0; d.maintien = 0;
    d.sq = -0.14;
    Au.saut();
    this.particules.poussiere(d.x, this.gy, 6, this.s, '#E8DCC8');
    if (!Save.data.succes.premier_saut) this.succes('premier_saut');
  },

  espaceHaut() { /* le relâchement coupe le maintien */ },

  /* ---------- Succès ---------- */
  succes(id) {
    if (Save.data.succes[id]) return;
    const a = ACH.find(x => x.id === id);
    if (!a) return;
    Save.data.succes[id] = true;
    Save.save();
    Au.succes();
    if (typeof UI !== 'undefined' && UI.toastSucces) UI.toastSucces(a);
  },

  /* ---------- Boucle principale ---------- */
  maj(dt) {
    this.t += dt;
    if (this.secousse > 0) this.secousse = Math.max(0, this.secousse - dt * 2.2);
    if (this.flashEre > 0) this.flashEre = Math.max(0, this.flashEre - dt * 1.6);

    switch (this.etat) {
      case 'titre': case 'menu': case 'niveaux': case 'dinos': case 'options': case 'succes': case 'aide':
        this.scrollX += 80 * this.s * dt;
        this.dino.phase += dt * 9;
        this.dino.y = this.gy; this.dino.auSol = true;
        this.dino.x = Math.max(this.W * CFG.DINO_X, 120);
        this.ambiance(dt);
        this.particules.maj(dt);
        break;
      case 'intro':
        this.introT += dt;
        this.ambiance(dt); this.particules.maj(dt);
        if (this.introT > 2.7) { this.etat = 'joue'; }
        break;
      case 'joue': this.majPartie(dt); break;
      case 'pause': break;
      case 'mort':
        this.mortT += dt; this.carteT += dt;
        this.particules.maj(dt);
        break;
      case 'finNiveau': case 'victoire':
        this.carteT += dt;
        this.particules.maj(dt);
        if (this.etat === 'victoire' && U.chance(dt * 6)) this.confetti();
        break;
    }
    this.textes.maj(dt);
    this.etiquettes.maj(dt);
  },

  vitesseCourante() {
    const base = this.infini ? 430 + Math.min(this.dist / 60, 140) : 400 + (this.niveau - 1) * 30;
    const rampe = this.infini ? 1 : 0.78 + 0.22 * U.clamp(this.dist / this.cible, 0, 1);
    let v = base * rampe * Save.data.opts.vitesse;
    if (this.pouvoir && this.pouvoir.type === 'sablier') v *= 0.55;
    return v * this.s;
  },

  majPartie(dt) {
    const d = this.dino;
    this.v = this.vitesseCourante();
    this.scrollX += this.v * dt;
    this.dist += this.v * dt / (CFG.METRE * this.s);
    this.pts = Math.floor(this.dist) + this.bonusPts;

    // bot de test
    if (DBG.bot) this.bot(dt);

    // physique du dino
    d.phase += dt * (6 + this.v / (30 * this.s));
    if (d.vol) {
      const grav = CFG.VOL_GRAVITE * this.s;
      d.vy += grav * dt;
      d.monter = false;
      const plafond = this.H * 0.22;
      if (d.y - 120 * this.s < plafond && d.vy < 0) d.vy = 0;
    } else {
      const enMontee = d.vy < 0 && d.maintenu;
      if (enMontee && d.maintien < CFG.MAINTIEN_MAX) {
        d.maintien += dt; d.vy += CFG.GRAVITE_MAINTENU * this.s * dt;
        // petites étincelles : le dino « charge » son grand saut pendant l'appui
        if (U.chance(dt * 16)) this.particules.add({
          x: d.x + U.rand(-28, 46) * this.s, y: d.y - U.rand(0, 40) * this.s,
          vx: U.rand(-30, 50) * this.s, vy: -U.rand(120, 220) * this.s,
          vie: .38, tmax: .38, taille: U.rand(4, 7) * this.s,
          couleur: peauDino().corps, type: 'etoile',
        });
      }
      else d.vy += CFG.GRAVITE * this.s * dt;
      if (d.vy > 0) d.maintenu = false;
      d.tampon -= dt; d.coyote -= dt;
      if (d.tampon > 0 && (d.auSol || d.coyote > 0)) { this.saut(); d.tampon = 0; }
    }
    d.y += d.vy * dt;
    if (d.y >= this.gy) {
      if (!d.auSol && d.vy > 400 * this.s) {
        d.sq = 0.2; Au.atterrissage();
        this.particules.poussiere(d.x, this.gy, 8, this.s);
      }
      d.y = this.gy; d.vy = 0; d.auSol = true; d.coyote = CFG.COYOTE;
    } else d.auSol = false;
    d.sq = U.lerp(d.sq, 0, dt * 9);
    d.battement += 0;

    // trainée arc-en-ciel / poussière
    if (this.pouvoir && this.pouvoir.type === 'licorne' && U.chance(dt * 30)) {
      const cols = PAL_LICORNE.criniere;
      this.particules.arcenciel(d.x - 30 * this.s, d.y - 50 * this.s - Math.random() * 60 * this.s, this.s, cols[U.randi(0, 4)]);
    }
    if (d.auSol && U.chance(dt * 7)) this.particules.poussiere(d.x - 40 * this.s, this.gy, 1, this.s, U.hexA(this.pal.tache, .8));

    // ambiances
    this.ambiance(dt);

    // pouvoirs
    if (this.pouvoir) {
      this.pouvoir.t -= dt;
      if (this.pouvoir.t <= 0) this.finPouvoir();
      if (this.pouvoir && this.pouvoir.type === 'feu') {
        this.prochainFeu -= dt;
        if (this.prochainFeu <= 0) {
          this.prochainFeu = 0.55;
          this.boules.add(d.x + 60 * this.s, d.y - 80 * this.s, this.s);
          Au.bouleFeu();
        }
      }
    }
    this.boules.maj(dt, this.v, this.W, this.s);

    // apparitions
    this.apparitions(dt);

    // déplacement des obstacles & collisions
    const bd = this.boiteDino();
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= this.v * dt;
      if (o.alt) o.bob = Math.sin(this.t * 3 + o.phase) * 8 * this.s;
      if (o.x + o.w * this.s < -80) { this.obstacles.splice(i, 1); continue; }
      if (o.briser) continue;
      const bo = this.boiteObstacle(o);
      // boules de feu
      for (const b of this.boules.liste) {
        if (!o.alt && b.x > o.x && b.x < o.x + o.w * this.s) { this.briserObstacle(o, i); break; }
      }
      if (o.briser) continue;
      if (seTouche(bd, bo)) {
        if (this.pouvoir && this.pouvoir.type === 'licorne') {
          this.particules.etincelle(o.x + o.w * this.s / 2, bo.y + bo.h / 2, 6, this.s, '#FFD23F');
        } else if (this.pouvoir && this.pouvoir.type === 'cornes' && !o.alt) {
          this.briserObstacle(o, i);
        } else if (this.pouvoir && this.pouvoir.type === 'sablier') {
          // le sablier ne protège pas, mais laisse une chance : petite secousse d'avertissement
          this.secousse = Math.max(this.secousse, .3);
          if (!DBG.dieu) { this.mort(o); return; }
        } else {
          if (!DBG.dieu) { this.mort(o); return; }
        }
      }
    }

    // items
    const magnet = this.pouvoir && this.pouvoir.type === 'licorne';
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= this.v * dt; it.t += dt;
      if (magnet) {
        const dx = d.x + 20 * this.s - it.x, dy = (d.y - 70 * this.s) - it.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < (300 * this.s) ** 2) { it.x += dx * dt * 6; it.y += dy * dt * 6; }
      }
      const bi = boite(it.x - 30 * this.s, it.y - 30 * this.s, 60 * this.s, 60 * this.s, .2);
      if (seTouche(bd, bi)) {
        this.donnerPouvoir(it.type);
        this.items.splice(i, 1); continue;
      }
      if (it.x < -60) this.items.splice(i, 1);
    }

    // portail de fin
    if (!this.infini && !this.portail && this.dist >= this.cible) {
      this.portail = { x: this.W + 150 * this.s };
      Au.portail();
      this.textes.add('LE PORTAIL !', this.W / 2, this.gy - 260 * this.s, this.pal.accent, 46);
    }
    if (this.portail) {
      this.portail.x -= this.v * dt;
      if (this.portail.x <= d.x + 30 * this.s) { this.finNiveau(); return; }
    }

    // mode infini : changement d'époque
    if (this.infini) {
      const ei = Math.floor(this.dist / 2600) % ERAS.length;
      if (ei !== this.eraIdx) {
        this.setEre(ei);
        this.flashEre = 1;
        Au.musique(ei);
        if (typeof UI !== 'undefined') UI.bandeau('ÉPOQUE ' + (ei + 1) + ' : ' + this.era.nom, 2.6);
      }
      if (this.dist >= 3000) this.succes('infini3000');
      if (this.dist > (Save.data.infiniRecord || 0) && Math.floor(this.dist) % 500 === 0) Save.data.infiniRecord = Math.floor(this.dist);
    }

    // popups d'anachronismes (espacés d'au moins 1,4 s)
    if (this.anachroQueue.length && this.dist >= this.anachroQueue[0]
      && this.t - (this.dernierBandeau || 0) > 1.4) {
      this.dernierBandeau = this.t;
      this.anachroQueue.shift();
      const txt = this.era.anachros[this.anachroQueue.length % this.era.anachros.length];
      if (typeof UI !== 'undefined') UI.bandeau(txt, 4.6);
    }

    this.particules.maj(dt);
    this.etiquettes.maj(dt);

    // sauvegarde périodique
    this.tempsSansSauv += dt;
    if (this.tempsSansSauv > 6) { this.tempsSansSauv = 0; Save.save(); }
  },

  ambiance(dt) {
    this.prochainAmb -= dt;
    if (this.prochainAmb > 0) return;
    this.prochainAmb = 0.22;
    const s = this.s;
    switch (this.ambType) {
      case 'feuilles':
        if (U.chance(.8)) this.particules.ambiance(this.W + 20, U.rand(0, this.gy - 60 * s), s, 'rond', U.chance(.5) ? '#7FAF5A' : '#C9E08A');
        break;
      case 'sable':
        this.particules.ambiance(this.W + 20, this.gy - U.rand(6, 90) * s, s, 'rond', U.hexA(this.pal.tache, .7));
        break;
      case 'fumee':
        this.particules.fumee(U.rand(0, this.W), this.gy - U.rand(0, 30) * s, s, U.hexA('#B9B0A0', .35));
        break;
      case 'etoiles':
        if (U.chance(.7)) this.particules.ambiance(U.rand(0, this.W), U.rand(0, this.H * .6), s, 'etoile', U.chance(.5) ? '#FFE14D' : this.pal.accent);
        break;
      case 'pluie':
        this.particules.ambiance(U.rand(0, this.W), -10, s, 'pluie', U.hexA('#00D9FF', .5));
        break;
    }
  },

  apparitions(dt) {
    // obstacles
    this.prochObst -= dt;
    if (this.prochObst <= 0 && (this.infini || !this.portail)) {
      this.spawnObstacle();
      const diff = this.infini ? Math.min(this.dist / 4000, 1) : this.niveau / 10;
      // la difficulté choisie dilate ou resserre l'espacement entre les obstacles
      const base = (U.rand(0.62, 1.25) - diff * 0.28) * difficulte().mult;
      this.prochObst = Math.max(0.48, base / Math.sqrt(Save.data.opts.vitesse));
    }
    // items
    this.prochItem -= dt;
    if (this.prochItem <= 0) {
      this.prochItem = U.rand(4.5, 9);
      this.spawnItem();
    }
  },

  spawnObstacle() {
    const era = this.era;
    const enVol = this.pouvoir && (this.pouvoir.type === 'ailes' || this.pouvoir.type === 'licorne');
    let pool = era.obstacles.slice();
    let airs = era.airs.slice();
    if (enVol) pool = pool.filter(o => true); // en vol, tout reste jouable
    const air = U.chance(this.obstacles.length > 2 ? 0.3 : 0.22);
    let def, alt = null;
    if (air && airs.length) {
      def = U.choice(airs); alt = def.alt;
    } else {
      def = U.choice(pool);
      // pondération légère : l'anachronisme apparaît un peu moins souvent
      if (def.ana && U.chance(.5)) def = U.choice(pool.filter(o => !o.ana)) || def;
    }
    const s = this.s;
    const o = {
      def, k: def.k, w: def.w, h: def.h, alt,
      x: this.W + 100 * s,
      y: alt ? this.gy - (alt === 'haut' ? CFG.HAUTEURS_AIR.haut : CFG.HAUTEURS_AIR.bas) * s : this.gy,
      phase: Math.random() * 6, briser: false,
    };
    this.obstacles.push(o);
    if (!this.vus[def.k + (alt || '')]) {
      this.vus[def.k + (alt || '')] = true;
      if (alt === 'haut') this.etiquettes.add(o, def.nom, 'Ne saute pas : passe dessous !');
      else this.etiquettes.add(o, def.nom, def.blague);
    }
  },

  spawnItem() {
    const s = this.s;
    let type;
    const r = Math.random();
    if (r < .5) type = 'piece';
    else if (r < .62) type = 'ailes';
    else if (r < .74) type = 'feu';
    else if (r < .85) type = 'cornes';
    else if (r < .92) type = 'sablier';
    else type = 'licorne';
    const haut = U.chance(.5);
    const it = {
      type,
      x: this.W + 80 * s,
      y: this.gy - (haut ? U.rand(230, 320) : U.rand(110, 170)) * s,
      t: Math.random() * 6,
    };
    // pas d'item dans un obstacle proche
    for (const o of this.obstacles) {
      if (Math.abs(o.x - it.x) < 260 * s) return;
    }
    this.items.push(it);
  },

  boiteDino() {
    const d = this.dino, s = this.s;
    const w = 78 * s, h = (d.vol ? 100 : 112) * s;
    return boite(d.x + 6 * s, d.y - h, w, h, .3, .18);
  },
  boiteObstacle(o) {
    const s = this.s;
    const h = o.h * s, w = o.w * s;
    const bob = o.alt ? (o.bob || 0) : 0;
    return boite(o.x + w / 2, o.y + bob - h, w, h, .26, .3);
  },

  briserObstacle(o, idx) {
    o.briser = true;
    this.obstacles.splice(idx, 1);
    this.bonusPts += 20;
    Au.briser();
    this.secousse = Math.max(this.secousse, .35);
    const s = this.s;
    const cx = o.x + o.w * s / 2, cy = o.y - o.h * s / 2;
    this.particules.eclat(cx, cy, 12, s, this.pal.accent);
    this.particules.fumee(cx, cy, s);
    this.textes.add('+20', cx, cy - 30 * s, '#FFD23F', 30);
  },

  mort(o) {
    const d = this.dino;
    d.mort = true;
    Au.musiqueStop(); Au.impact();
    this.secousse = 1;
    this.etat = 'mort'; this.mortT = 0; this.carteT = 0;
    this.particules.eclat(d.x, d.y - 60 * this.s, 14, this.s, peauDino().corps);
    this.ligneMort = U.choice(this.era.morts);
    this.causeMort = o && o.def ? o.def.nom : '';
    // record
    if (this.infini) {
      if (this.dist > (Save.data.infiniRecord || 0)) Save.data.infiniRecord = Math.floor(this.dist);
    } else {
      const b = Save.data.best[this.niveau] || {};
      if (this.pts > (b.pts || 0)) Save.data.best[this.niveau] = { pts: this.pts, dist: Math.floor(this.dist) };
    }
    if (this.pts >= 1000) this.succes('mille_points');
    Save.save();
  },

  finNiveau() {
    this.bonusPts += 100;
    this.pts = Math.floor(this.dist) + this.bonusPts;
    Au.musiqueStop(); Au.niveauFini();
    const b = Save.data.best[this.niveau] || {};
    if (this.pts > (b.pts || 0)) Save.data.best[this.niveau] = { pts: this.pts, dist: Math.floor(this.dist) };
    this.carteT = 0;
    if (this.niveau >= 5) this.succes('ere5');
    if (Save.data.opts.vitesse >= 1.5) this.succes('turbo');
    if (Save.data.opts.difficulte >= 3) this.succes('furie');
    if (this.pts >= 1000) this.succes('mille_points');
    if (this.niveau >= 10) {
      Save.data.aventureFinie = true;
      this.succes('fin');
      this.etat = 'victoire';
      Au.gagne();
      for (let i = 0; i < 40; i++) this.confetti();
    } else {
      Save.data.debloque = Math.max(Save.data.debloque, this.niveau + 1);
      this.etat = 'finNiveau';
    }
    Save.save();
  },

  confetti() {
    const cols = ['#FF5E7E', '#FFB84D', '#FFE14D', '#4DE1A0', '#5EB1FF', '#C89BFF'];
    this.particules.add({
      x: U.rand(0, this.W), y: U.rand(-40, this.H * .3),
      vx: U.rand(-60, 60) * this.s, vy: U.rand(40, 160) * this.s,
      vie: U.rand(1.5, 3), tmax: 3, taille: U.rand(5, 10) * this.s,
      couleur: U.choice(cols), grav: 60 * this.s, type: 'carre', rot: U.rand(0, 6), vr: U.rand(-6, 6),
    });
  },

  /* ---------- Bot (tests visuels) ---------- */
  bot(dt) {
    const d = this.dino, s = this.s;
    if (this.botAppui > 0) { this.botAppui -= dt; this.espaceMaintenuBot(true); if (this.botAppui <= 0) this.espaceMaintenuBot(false); }
    const volant = d.vol;
    if (volant) {
      const cibleH = this.gy - 250 * s;
      if (d.y > cibleH + 40 * s && d.vy > 0) { d.vy = CFG.VOL_IMPULSION * s * .9; d.battement++; }
      return;
    }
    let prochain = null;
    for (const o of this.obstacles) {
      if (o.x + o.w * s < d.x) continue;
      if (!prochain || o.x < prochain.x) prochain = o;
    }
    if (!prochain) return;
    const dist = prochain.x - (d.x + 46 * s);
    const t = dist / Math.max(this.v, 1);
    if (t < 0.34 && prochain.alt !== 'haut' && d.auSol) {
      this.espaceBas(); this.botAppui = 0.22;
    }
  },
  espaceMaintenuBot(oui) { this.dino.maintenu = oui; },

  /* ---------- Rendu du monde (partagé par tous les états) ---------- */
  renduMonde() {
    const ctx = this.ctx, W = this.W, H = this.H, s = this.s, gy = this.gy;
    // ciel
    const g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, this.pal.ciel[0]); g.addColorStop(1, this.pal.ciel[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, gy + 4);
    // soleil générique
    if (this.era.id !== 'neon') {
      const sx = W * .74, sy = H * .17, r = 64 * s;
      Art.glow(ctx, sx, sy, r * 2.6, this.pal.soleil, .45);
      Art.circ(ctx, sx, sy, r, this.pal.soleil, null);
    }
    // nuages dérivants (sauf époques nocturnes / brume industrielle déjà fournie)
    if (this.era.id !== 'neon' && this.era.id !== 'cyberpunk') {
      const teinte = this.era.id === 'usines' ? '#E8E0D2' : '#FFFFFF';
      const perio = W + 500 * s;
      for (let i = 0; i < 4; i++) {
        const base = (i * 727) % 1000 / 1000;
        let cx = ((base * perio) - (this.scrollX * 0.2) % perio + perio) % perio - 250 * s;
        const cy = H * (0.08 + (i * 0.163) % 0.22);
        const r = (46 + (i * 17) % 26) * s;
        Art.nuage(ctx, cx, cy, r, teinte, this.era.id === 'usines' ? .55 : .92);
        if (i === 1) Art.nuage(ctx, cx + 180 * s, cy + 40 * s, r * .7, teinte, .8);
      }
    }
    ctx.save();
    if (this.secousse > 0) {
      const a = this.secousse * 12 * s;
      ctx.translate(U.rand(-a, a), U.rand(-a, a));
    }
    // couches parallaxe
    this.defile(ctx, this.couche.loin, 0.12, gy + 14 * s);
    // brume entre couches
    ctx.fillStyle = U.hexA(this.pal.brume, .25);
    ctx.fillRect(0, gy - 150 * s, W, 150 * s);
    this.defile(ctx, this.couche.mi, 0.34, gy + 8 * s);
    // sol
    ctx.fillStyle = this.pal.sol;
    ctx.fillRect(0, gy, W, H - gy);
    this.defile(ctx, this.couche.sol, 1.0, gy + 118 * s);
    // obstacles / items / portail
    for (const o of this.obstacles) {
      ctx.save();
      ctx.translate(o.x + o.w * s / 2, o.y + (o.bob || 0));
      const fn = EraArt.dessine[o.k];
      if (fn) fn(ctx, o.def, this.pal, s, this.t);
      else { Art.rr(ctx, -o.w * s / 2, -o.h * s, o.w * s, o.h * s, 8 * s, this.pal.accent, '#241D33', 3 * s); }
      ctx.restore();
    }
    if (this.portail) Portail.draw(ctx, this.portail.x + 40 * s, gy, s, this.era, this.t);
    // items
    for (const it of this.items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ItemsArt.bulle(ctx, it.type, s, it.t);
      ctx.restore();
    }
    // dino
    const d = this.dino;
    ctx.save();
    ctx.translate(d.x, d.y);
    const volant = d.vol;
    Char.draw(ctx, s, {
      t: this.t, forme: this.pouvoir && this.pouvoir.type === 'licorne' ? 'licorne' : 'dino',
      auSol: d.auSol, phase: d.phase, squash: d.sq,
      maintenu: d.maintenu, battement: d.battement, monter: d.monter,
      ailes: this.pouvoir && this.pouvoir.type === 'ailes',
      cornes: this.pouvoir && this.pouvoir.type === 'cornes',
      feu: this.pouvoir && this.pouvoir.type === 'feu',
      bouche: this.pouvoir && this.pouvoir.type === 'feu',
      mort: d.mort,
      incline: volant ? U.clamp(d.vy / (2600 * s), -.3, .3) : 0,
    });
    ctx.restore();
    // boules de feu, particules, textes, étiquettes
    this.boules.dessine(ctx, s, this.t);
    this.particules.dessine(ctx, s);
    this.textes.dessine(ctx, s);
    this.etiquettes.dessine(ctx, s);
    ctx.restore();
    // flash de changement d'époque
    if (this.flashEre > 0) {
      ctx.fillStyle = U.hexA('#FFFFFF', this.flashEre * .8);
      ctx.fillRect(0, 0, W, H);
    }
  },

  defile(ctx, couche, parallax, yBas) {
    const tw = couche.w;
    let off = (this.scrollX * parallax) % tw;
    if (off < 0) off += tw;
    const y = yBas - couche.h;
    for (let x = -off; x < this.W; x += tw) ctx.drawImage(couche.cv, x, y);
  },
};
