/* DINOCHRONO v1.6 — PHOTO ANIMÉ : le style « photo découpée » façon Mortal
   Kombat (acteurs filmés digitisés, palette limitée). Les sprites et textures
   viennent de VRAIES photos retravaillées (game/assets/photos/) : jouet
   T-Rex, saguaro, rocher, sable, pierre, ciel, nuages. Chargement tolérant :
   si un fichier manque, le style retombe proprement sur le rendu vectoriel. */
'use strict';

const Photos = {
  ok: false,
  img: {},              /* Images chargées */
  _tex: new Map(),      /* canvas tuile (texture × teinte) */
  _pat: new Map(),      /* CanvasPattern par (clé tuile, teinte) */
  _cielCv: null, _cielCle: '',
  _charge: false,

  FICHIERS: {
    dino: 'assets/photos/dino.png',
    cactus: 'assets/photos/cactus.png',
    rocher: 'assets/photos/rocher.png',
    sable: 'assets/photos/sable.png',
    pierre: 'assets/photos/pierre.png',
    ciel: 'assets/photos/ciel.jpg',
    nuage0: 'assets/photos/nuage0.png',
    nuage1: 'assets/photos/nuage1.png',
    nuage2: 'assets/photos/nuage2.png',
  },

  init() {
    if (this._charge) return;
    this._charge = true;
    let restants = Object.keys(this.FICHIERS).length;
    let echecs = 0;
    for (const cle in this.FICHIERS) {
      const im = new Image();
      im.onload = () => { this.img[cle] = im; };
      im.onerror = () => { echecs++; };
      im.src = this.FICHIERS[cle];
    }
    /* le style est utilisable dès que les DEUX fichiers vitaux sont là
       (dino + sable) ; les autres manquants dégradent proprement */
    const testeur = () => {
      if (this.img.dino && this.img.sable) this.ok = true;
      if (restants > 0 && !this.img.dino) setTimeout(testeur, 120);
    };
    setTimeout(testeur, 60);
  },

  /* ---------- obstacles couverts par un sprite photo ---------- */
  obst(k) {
    if (!this.ok) return null;
    if (k === 'cactus1' || k === 'cactus2') return { im: this.img.cactus, margeX: .18 };
    if (k === 'rocher' || k === 'crane') return { im: this.img.rocher, margeX: .08 };
    return null;
  },

  /* ---------- sprite dans une boîte (aspect préservé, posé au sol) ---------- */
  boite(ctx, im, w, h, s, opts) {
    opts = opts || {};
    const BW = w * s, BH = h * s;
    const a = im.width / im.height;
    let lw = BW, lh = BH;
    if (a > BW / BH) lh = BW / a; else lw = BH * a;
    if (opts.etirer) { lw = BW; lh = BH; }
    const mx = opts.margeX || 0;
    lw *= (1 - mx * 2);
    const x = -lw / 2, y = -lh;
    ctx.drawImage(im, x, y, lw, lh);
    return { w: lw, h: lh };
  },

  /* ---------- dino « acteur filmé » : animation à frames quantifiées ----------
     Le charme Mortal Kombat : un sprite photo unique, animé de façon un peu
     raide (4 frames de tangage re-tirées à cadence fixe, pose de saut, pose
     de mort basculée). ctx : déjà translaté aux pieds du dino. */
  dinoDessine(ctx, s, o) {
    const im = this.img.dino;
    if (!im) return false;
    const t = o.t || 0;
    const H = 112 * s;
    const W = H * im.width / im.height;
    let ang = 0, bob = 0, flip = false;
    if (o.mort) { ang = -0.62; bob = 4 * s; }
    else if (!o.auSol) { ang = o.monter ? -0.10 : 0.12; }
    else {
      const k = Math.floor(t * 10) % 4;              /* 4 frames saccadées */
      ang = [0.045, -0.028, 0.02, -0.03][k];
      bob = [2.2, 0, 2.2, 0][k] * s;
    }
    if (o.incline) ang += o.incline * .6;
    ctx.save();
    const sq = o.squash || 0;
    ctx.translate(0, bob);
    ctx.rotate(ang);
    ctx.scale(1 + sq, 1 - sq);
    /* le museau du jouet part vers la droite — parfait pour courir à droite */
    ctx.drawImage(im, -W * .46, -H, W, H);
    ctx.restore();
    /* lueur du pouvoir de feu : petite lueur chaude devant la gueule */
    if (o.feu) Art.glow(ctx, W * .42, -H * .62, 22 * s, '#FF8A2A', .5);
    return true;
  },

  /* ---------- texture pierre teintée (cache par teinte quantifiée) ---------- */
  texture(teinte) {
    const base = this.img.pierre;
    if (!base) return null;
    const cle = MAT.quant(teinte && teinte[0] === '#' && teinte.length === 7 ? teinte : '#FFFFFF');
    let cv = this._tex.get(cle);
    if (cv) return cv;
    const T = 128;
    cv = document.createElement('canvas'); cv.width = cv.height = T;
    const c = cv.getContext('2d');
    c.drawImage(base, 0, 0, T, T);
    /* multiplication par la teinte : la texture grisée prend la couleur
       d'origine de l'obstacle — le monde garde sa palette d'époque */
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = cle;
    c.fillRect(0, 0, T, T);
    c.globalCompositeOperation = 'source-over';
    this._tex.set(cle, cv);
    return cv;
  },

  pattern(ctx, teinte, tex) {
    const cv = tex || this.texture(teinte);
    if (!cv) return null;
    const cle = (tex ? 'S' : 'P') + '|' + (tex ? 'sable' : MAT.quant(teinte || '#FFF'));
    let p = this._pat.get(cle);
    if (p) return p;
    p = ctx.createPattern(cv, 'repeat');
    this._pat.set(cle, p);
    return p;
  },

  /* ---------- remplissage MAT du style 5 : photo-texture ---------- */
  fill(ctx, fill) {
    if (this.ok && fill) {
      const p = this.pattern(ctx, fill);
      if (p) { ctx.fillStyle = p; return; }
    }
    ctx.fillStyle = fill;
  },

  /* ---------- CIEL : photo étirée + teinte de la palette du moment ---------- */
  ciel(ctx, W, H, pal, st) {
    const im = this.img.ciel;
    if (!im || !this.ok) { StylesArt.peindreCiel(ctx, W, H, pal, 0); return; }
    const k0 = StylesArt._snap(pal.ciel[0]), k1 = StylesArt._snap(pal.ciel[1]);
    const cle = 'P' + W + 'x' + H + k0 + k1;
    if (this._cielCle !== cle) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      c.imageSmoothingEnabled = true;
      /* couverture : la photo (960×540) couvre W×H en rognant le débord */
      const sc = Math.max(W / im.width, H / im.height);
      const dw = im.width * sc, dh = im.height * sc;
      c.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
      /* fond la photo vers la palette courante (jour/nuit inclus) */
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, U.hexA(k0, .5));
      g.addColorStop(.8, U.hexA(k1, .3));
      g.addColorStop(1, U.hexA(k1, .5));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      this._cielCv = cv; this._cielCle = cle;
    }
    ctx.drawImage(this._cielCv, 0, 0);
  },

  /* ---------- SOL : texture de sable photo ---------- */
  sol(ctx, W, H, s, gy, pal) {
    if (!this.ok || !this.img.sable) return;
    const p = this.pattern(ctx, null, this.img.sable);
    if (!p) return;
    ctx.save();
    ctx.fillStyle = p;
    ctx.fillRect(0, gy, W, H - gy);
    /* voile de teinte du sol de l'époque (jour/nuit suivis) */
    ctx.fillStyle = U.hexA(pal.sol, .38);
    ctx.fillRect(0, gy, W, H - gy);
    /* arête éclairée + ombre portée du bord */
    ctx.fillStyle = U.hexA(hshade(pal.sol, .3), .5);
    ctx.fillRect(0, gy, W, 3 * s);
    ctx.restore();
  },

  /* ---------- NUAGES : vrais nuages découpés ---------- */
  nuage(ctx, x, y, r, teinte, alpha) {
    const im = this.img['nuage' + (Math.floor(x / 73) % 3)] || this.img.nuage0;
    if (!im || !this.ok) { Art.nuage(ctx, x, y, r, teinte, alpha); return; }
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    const lw = r * 3.4, lh = lw * im.height / im.width;
    ctx.drawImage(im, x - lw / 2 + r * .8, y - lh * .5, lw, lh);
    if (alpha !== undefined) ctx.globalAlpha = 1;
  },
};

Photos.init();
