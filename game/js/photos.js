/* DINOCHRONO v1.8 — PHOTO ANIMÉ : le style « photo découpée » façon Mortal
   Kombat (acteurs filmés digitisés, palette limitée).
   ============================================================
   v1.8 — TOUS les assets sont désormais des images ORIGINALES créées pour
   le projet (photos_cc0/, scripts/photos_cc0_*.sh + photos_mk_v3.py) et
   dédiées au domaine public (CC0) : plus AUCUNE photo récupérée sur
   internet — le dépôt public est juridiquement serein.
   Le DINOSAURE est ARTICULÉ en STOP-MOTION : le même jouet T-Rex
   photographié dans 5 poses de course (frames 0-2 + pose envol 3 + pose
   « épuisé » 4 pour la mort) — les membres changent réellement de position
   entre les frames, à la manière des marionnettes articulées filmées image
   par image. La vue de DOS (course 3D) a ses 3 frames propres.
   Chargement tolérant : si un fichier manque, repli vectoriel propre. */
'use strict';

const Photos = {
  ok: false,
  img: {},              /* Images chargées */
  _tex: new Map(),      /* canvas tuile (texture × teinte) + frames teintées */
  _pat: new Map(),      /* CanvasPattern par (clé tuile, teinte) */
  _cielCv: null, _cielCle: '',
  _charge: false,

  FICHIERS: {
    dino0: 'assets/photos/dino0.png',   /* stop-motion : course frame A */
    dino1: 'assets/photos/dino1.png',   /* course frame B (grande foulée) */
    dino2: 'assets/photos/dino2.png',   /* course frame C (genou levé) */
    dino3: 'assets/photos/dino3.png',   /* pose ENVOL (saut) */
    dino4: 'assets/photos/dino4.png',   /* pose ÉPUISÉ (mort) */
    dinodos0: 'assets/photos/dinodos0.png',   /* vue de dos : course A */
    dinodos1: 'assets/photos/dinodos1.png',   /* vue de dos : course B */
    dinodos2: 'assets/photos/dinodos2.png',   /* vue de dos : envol */
    cactus: 'assets/photos/cactus.png',
    rocher: 'assets/photos/rocher.png',
    crane: 'assets/photos/crane.png',
    palmier: 'assets/photos/palmier.png',
    colonne: 'assets/photos/colonne.png',
    tonneau: 'assets/photos/tonneau.png',
    caisse: 'assets/photos/caisse.png',
    amphore: 'assets/photos/amphore.png',
    champi: 'assets/photos/champi.png',
    ptero: 'assets/photos/ptero.png',           /* profil, tête vers le dino */
    pteroFace: 'assets/photos/ptero_face.png',  /* de face (course 3D) */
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
      /* v1.8 PERF : les sprites photo arrivent en haute définition (découpe
         440 px) — on les pré-rétaille à ~360 px via canvas une fois pour
         toutes : les blits suivants coûtent moins cher (photo 2D repasse
         de ~50 à ~60 FPS en 1080p), sans perte visible après posterisation. */
      im.onload = () => {
        /* (ciel.jpg exempté : il couvre déjà l'écran, le re-dimensionner
           perdrait du net) */
        if (cle !== 'ciel' && im.height > 360 && im.width <= 2048) {
          const k = 360 / im.height;
          const cv = document.createElement('canvas');
          cv.width = Math.max(2, Math.round(im.width * k)); cv.height = 360;
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
          this.img[cle] = cv;
        } else this.img[cle] = im;
      };
      im.onerror = () => { echecs++; };
      im.src = this.FICHIERS[cle];
    }
    /* le style est utilisable dès que les DEUX fichiers vitaux sont là
       (dino0 + sable) ; les autres manquants dégradent proprement */
    const testeur = () => {
      if (this.img.dino0 && this.img.sable) this.ok = true;
      if (restants > 0 && !this.img.dino0) setTimeout(testeur, 120);
    };
    setTimeout(testeur, 60);
  },

  /* ---------- frames du dino stop-motion ---------- */
  CYCLE: [0, 1, 2, 1],   /* course : A, B, C, B — le choppy MK */
  frame(o) {
    if (o.mort) return 4;
    if (!o.auSol) return 3;
    const ph = (o.phase || 0) + (o.t || 0) * .0;
    const k = this.CYCLE[Math.floor(ph * 1.55) % 4];
    return k === undefined ? 0 : k;
  },
  frameDos(o) {
    if (!o.auSol) return 2;
    const ph = (o.phase || 0);
    return Math.floor(ph * 1.55) % 2;
  },

  /* ---------- v1.8 : chaque frame du dino TEINTÉE PAR LA PEAU CHOISIE ----------
     Le même jouet T-Rex photographié, mais passé en multiplication par une
     version éclaircie de la couleur de peau : REX reste vert, BLUB devient
     bleu lagune, CARAMEL doré… — le menu « ADOPTE TON DINO » et le jeu
     affichent exactement le MÊME dinosaure, sur toutes ses frames. */
  _quantTeinte(c) {
    if (!c || c[0] !== '#' || c.length !== 7) return '' + c;
    const q = [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) / 12) * 12);
    return '#' + q.map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('');
  },
  dinoTeinte(peau, cle) {
    const base = this.img[cle];
    if (!base) return null;
    const c = (peau && peau.corps) ? peau.corps : '#FFFFFF';
    const id = 'T|' + cle + '|' + this._quantTeinte(c);
    let cv = this._tex.get(id);
    if (cv) return cv;
    if (this._tex.size > 128) this._tex.clear();      // garde-fou mémoire
    /* v1.8 : frame teintée RÉDUITE (max 260 px de haut — dessin final ≤ 224)
       et teinte en « gélatine colorée » : le jouet est DÉSATURÉ puis
       multiplié par la couleur de peau éclaircie — MENTHE, NOUGAT et
       PIROLETTE restent nettement distincts d'une peau à l'autre. */
    const k = Math.min(1, 260 / base.height);
    cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.round(base.width * k)); cv.height = Math.max(2, Math.round(base.height * k));
    const c2 = cv.getContext('2d');
    c2.filter = 'saturate(.30)';
    c2.drawImage(base, 0, 0, cv.width, cv.height);
    c2.filter = 'none';
    /* teinte « gélatine colorée » : multiplication (couleur franche) PUIS
       passe « screen » (couleur éclaircie) — les peaux claires (menthe,
       rose) restent lumineuses et distinctes au lieu de brunir */
    c2.globalCompositeOperation = 'multiply';
    c2.fillStyle = hmix(c, '#FFFFFF', .15);
    c2.fillRect(0, 0, cv.width, cv.height);
    c2.globalCompositeOperation = 'screen';
    c2.fillStyle = hmix(c, '#FFFFFF', .55);
    c2.fillRect(0, 0, cv.width, cv.height);
    c2.globalCompositeOperation = 'destination-in';
    c2.filter = 'none';
    c2.drawImage(base, 0, 0, cv.width, cv.height);
    c2.globalCompositeOperation = 'source-over';
    this._tex.set(id, cv);
    return cv;
  },
  _frameImg(o, dos) {
    const i = dos ? this.frameDos(o) : this.frame(o);
    const cle = dos ? 'dinodos' + i : 'dino' + i;
    const base = this.img[cle];
    if (!base) return null;
    return (o.skin && this.dinoTeinte(o.skin, cle)) || base;
  },

  /* ---------- obstacles couverts par un sprite photo ---------- */
  obst(k, face3d) {
    if (!this.ok) return null;
    if (k === 'ptero') return { im: this.img[face3d ? 'pteroFace' : 'ptero'] || this.img.ptero, margeX: .08 };
    if (k === 'cactus1' || k === 'cactus2' || k === 'cactus_cowboy') return { im: this.img.cactus, margeX: .16 };
    if (k === 'rocher' || k === 'rocher_desert') return { im: this.img.rocher, margeX: .06 };
    if (k === 'crane') return { im: this.img.crane, margeX: .1 };
    if (k === 'palmier_egypte') return { im: this.img.palmier, margeX: .12 };
    if (k === 'colonne' || k === 'colonne_rompue' || k === 'obelisque') return { im: this.img.colonne, margeX: .12 };
    if (k === 'tonneau') return { im: this.img.tonneau, margeX: .1 };
    if (k === 'caisse') return { im: this.img.caisse, margeX: .06 };
    if (k === 'amphore' || k === 'amphore_rome') return { im: this.img.amphore, margeX: .1 };
    if (k === 'champignon' || k === 'champi_lum') return { im: this.img.champi, margeX: .1 };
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

  /* ---------- dino « acteur filmé » ARTICULÉ (stop-motion 5 poses) ----------
     Le charme Mortal Kombat : le même jouet photographié dans plusieurs
     poses, re-jouées à cadence saccadée — les MEMBRES bougent réellement
     d'une frame à l'autre (foulées différentes, pose d'envol, pose
     d'épuisement à la mort). ctx : déjà translaté aux pieds du dino. */
  dinoDessine(ctx, s, o) {
    const im = this._frameImg(o, false);
    if (!im) return false;
    const t = o.t || 0;
    const H = 112 * s;
    const W = H * im.width / im.height;
    let ang = 0, bob = 0;
    if (o.mort) { ang = -0.30; bob = 4 * s; }
    else if (!o.auSol) { ang = o.monter ? -0.08 : 0.10; }
    else {
      const k = Math.floor(t * 10) % 4;              /* soubresaut saccadé */
      bob = [2.0, 0, 2.0, 0][k] * s;
    }
    if (o.incline) ang += o.incline * .6;
    ctx.save();
    const sq = o.squash || 0;
    ctx.translate(0, bob);
    ctx.rotate(ang);
    ctx.scale(1 + sq, 1 - sq);
    /* le museau du jouet part vers la droite — parfait pour courir à droite */
    ctx.drawImage(im, -W / 2, -H, W, H);
    ctx.restore();
    /* lueur du pouvoir de feu : petite lueur chaude devant la gueule */
    if (o.feu) Art.glow(ctx, W * .38, -H * .58, 24 * s, '#FF8A2A', .5);
    return true;
  },

  /* ---------- dino photo vu DE DOS (course 3D, 3e personne) ----
     Frames stop-motion dédiées (course A/B + envol). ctx : déjà translaté
     aux pieds du dino. */
  dinoDessineDos(ctx, s, o) {
    const im = this._frameImg(o, true);
    if (!im) return false;
    const t = o.t || 0;
    const H = 112 * s;
    const W = H * im.width / im.height;
    let ang = 0, bob = 0;
    if (o.mort) { ang = -0.30; bob = 4 * s; }
    else if (!o.auSol) { ang = o.monter ? -0.08 : 0.10; }
    else {
      const k = Math.floor(t * 10) % 4;
      bob = [2.0, 0, 2.0, 0][k] * s;
    }
    if (o.incline) ang += o.incline * .6;
    ctx.save();
    const sq = o.squash || 0;
    ctx.translate(0, bob);
    ctx.rotate(ang);
    ctx.scale(1 + sq, 1 - sq);
    ctx.drawImage(im, -W / 2, -H, W, H);
    ctx.restore();
    /* pouvoir de feu : halo chaud au-dessus de la tête (vue arrière) */
    if (o.feu) Art.glow(ctx, 0, -H * .92, 26 * s, '#FF8A2A', .5);
    return true;
  },

  /* ---------- texture pierre teintée (cache par teinte quantifiée) ---------- */
  texture(teinte) {
    const base = this.img.pierre;
    if (!base) return null;
    const cle = MAT.quant(teinte && teinte[0] === '#' && teinte.length === 7 ? teinte : '#FFFFFF');
    let cv = this._tex.get('P|' + cle);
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
    this._tex.set('P|' + cle, cv);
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

  /* ---------- CIEL : photo étirée + teinte de la palette du moment ----------
     v1.6.1 : la nuit, on abaisse franchement la photo vers un bleu nuit
     profond (0,62·nuit). La nuit est quantifiée en 8 pas dans la clé
     de cache : ~8 reconstructions par cycle de 64 s, coût négligeable. */
  ciel(ctx, W, H, pal, st) {
    const im = this.img.ciel;
    if (!im || !this.ok) { StylesArt.peindreCiel(ctx, W, H, pal, 0); return; }
    const k0 = StylesArt._snap(pal.ciel[0]), k1 = StylesArt._snap(pal.ciel[1]);
    const nuit = (typeof Jeu !== 'undefined' && Jeu.nuit) ? Jeu.nuit : 0;
    const nq = Math.round(nuit * 8) / 8;
    const cle = 'P' + W + 'x' + H + k0 + k1 + 'n' + nq;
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
      /* abaissement nocturne franc — étoiles et lune ressortent enfin */
      if (nq > 0) {
        c.fillStyle = 'rgba(9,14,42,' + (0.62 * nq).toFixed(3) + ')';
        c.fillRect(0, 0, W, H);
      }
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
