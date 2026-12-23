/* DINOCHRONO v1.13 — PHOTO ANIMÉ : le style « photo découpée » façon Mortal
   Kombat (acteurs filmés digitisés, palette limitée).
   ============================================================
   v1.13 — LA MARIONNETTE ARTICULÉE : chaque espèce (T-Rex, ptérodactyle,
   vélociraptor, tricératops, stégosaure, ankylosaure) a ses PIÈCES photo
   dédiées (tête bouche fermée / bouche OUVERTE, torse, patte, queue, aile)
   assemblées en direct avec de VRAIES articulations (hanche qui pivote,
   cou qui hoche la tête, mâchoire qui s'ouvre et se referme, ailes qui
   battent, queue qui se balance). Textures plus détaillées (quantification
   96 couleurs). Le dino garde la MÊME ORIENTATION en saut comme en vol
   (retour client v1.12bis) et les CINÉMATIQUES jouent le même acteur.
   v1.8 — TOUS les assets sont des images ORIGINALES créées pour
   le projet (photos_cc0/, scripts/photos_cc0_*.sh + photos_mk_v3.py) et
   dédiées au domaine public (CC0) : plus AUCUNE photo récupérée sur
   internet — le dépôt public est juridiquement serein.
   Le T-Rex garde ses frames STOP-MOTION 5 poses en repli (dino0-4 + vue
   de dos) — le charm MK quand les pièces manquent.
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
    affiche: 'assets/photos/affiche.png',   /* v1.15.1 : affiche de film de l'introduction */
    /* v1.15.3 : BIBLIOTHÈQUE DE TEXTURES PAR MATIÈRE (retour client :
       « des textures réalistes partout, en rapport avec l'élément ») —
       tuiles grises 512×512 tuilables (photos réelles pour les matières
       organiques, procédural pour le reste), multipliées par la teinte
       d'origine de l'élément au rendu — même mécanique que pierre.png. */
    tex_feuillage: 'assets/photos/tex/feuillage.png',
    tex_herbe: 'assets/photos/tex/herbe.png',
    tex_bois: 'assets/photos/tex/bois.png',
    tex_ecorce: 'assets/photos/tex/ecorce.png',
    tex_lune: 'assets/photos/tex/lune.png',
    tex_metal: 'assets/photos/tex/metal.png',
    tex_or: 'assets/photos/tex/or.png',
    tex_dunes: 'assets/photos/tex/dunes.png',
    tex_brique: 'assets/photos/tex/brique.png',
    tex_beton: 'assets/photos/tex/beton.png',
    tex_tissu: 'assets/photos/tex/tissu.png',
    tex_papyrus: 'assets/photos/tex/papyrus.png',
    tex_neige: 'assets/photos/tex/neige.png',
    tex_cristal: 'assets/photos/tex/cristal.png',
    /* v1.15.3 : matières des créatures et objets particuliers */
    tex_cactus: 'assets/photos/tex/cactus.png',
    tex_cuir: 'assets/photos/tex/cuir.png',
    tex_os: 'assets/photos/tex/os.png',
    tex_plastique: 'assets/photos/tex/plastique.png',
    tex_plume: 'assets/photos/tex/plume.png',
    tex_terre: 'assets/photos/tex/terre.png',
    tex_verre: 'assets/photos/tex/verre.png',
    /* v1.15.4 : le SOLEIL reçoit sa matière (photosphère granuleuse) —
       même mécanique que la lune v1.15.3 (retour client : textures
       réalistes partout, en rapport avec l'élément) */
    tex_soleil: 'assets/photos/tex/soleil.png',
    /* v1.15.5 : matière des POUVOIRS BONUS (retour client : « les bonus
       ont une texture "mur de pierre", je voudrais plutôt quelque chose
       qui fasse plus lumineux ou "pouvoir magique" ») — champ d'étoiles
       à 4 branches + halo, fond gris CLAIR (192) : après le multiply par
       la teinte du bonus, la matière reste LUMINEUSE, éclats ~blancs. */
    tex_magie: 'assets/photos/tex/magie.png',
  },

  /* ---------- v1.13 : les 6 espèces — POSES STOP-MOTION + ailes ----------
     Chaque espèce a SES frames photographiées (générées par image-to-image
     depuis une même photo de base : f0 course A bouche fermée, f1 MÊME pose A
     bouche OUVERTE (la paire animée = la mâchoire claque pour de vrai),
     f2 course B, f3 course C, f4 envol HORIZONTAL, f5 épuisé) + les vues de
     dos d0/d1/d2 (course 3D) + ailes détachées (ptérodactyle, Pégasaure). */
  ESPECES: ['trex', 'ptero', 'raptor', 'tricera', 'stego', 'anky'],
  FRAMES_PROFIL: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'],
  FRAMES_DOS: ['d0', 'd1', 'd2'],
  CYCLE_P: ['f0', 'f2', 'f3', 'f2'],   /* course : A, B, C, B — le choppy MK */

  init() {
    if (this._charge) return;
    this._charge = true;
    /* v1.13 : frames de pose par espèce + ailes détachées */
    for (const esp of this.ESPECES) {
      for (const f of this.FRAMES_PROFIL)
        this.FICHIERS[esp + '_' + f] = 'assets/photos/pieces/' + esp + '_' + f + '.png';
      for (const d of this.FRAMES_DOS)
        this.FICHIERS[esp + '_' + d] = 'assets/photos/pieces/' + esp + '_' + d + '.png';
    }
    this.FICHIERS.ptero_aile = 'assets/photos/pieces/ptero_aile.png';
    this.FICHIERS.pegase_aile = 'assets/photos/pieces/pegase_aile.png';
    /* v1.15.1 : racine des assets configurable (build/icon.html rend
       l'icône depuis build/ avec game/ en base — aucun effet en jeu) */
    this.RACINE = (typeof window !== 'undefined' && window.PHOTOS_RACINE) || '';
    for (const k of Object.keys(this.FICHIERS))
      this.FICHIERS[k] = this.RACINE + this.FICHIERS[k];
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
       (dino0 + sable) ; les autres manquants dégradent proprement.
       v1.13 : on sonde jusqu'à ce que les DEUX soient là — avec 81 assets
       en vol, sable peut arriver APRÈS dino0 et l'ancien testeur s'arrêtait
       au premier chargé (ok jamais mis, style photo mort) */
    const testeur = () => {
      /* v1.15.3 : on attend AUSSI la première texture de matière — la
         reconstruction des couches ne doit pas rater tex_brique/tex_bois
         arrivées en retard (sinon pyramides/immeubles restent aplats). */
      if (this.img.dino0 && this.img.sable && this.img.tex_bois) {
        this.ok = true;
        /* v1.15.3 : les COUCHES de décor pré-rendues (pyramides, arbres…)
           ont été peintes AVANT les textures de matière — on prévient le
           jeu de les reconstruire pour qu'elles reçoivent leurs textures
           photo (retour client : textures réalistes partout).
           v1.15.5 : les SPRITES 3D (DECORS3D) ont le même piège — on vide
           leur cache pour re-rendre les billboards texturés. */
        if (typeof Jeu !== 'undefined' && Jeu && !Jeu._texPretes) {
          Jeu._texPretes = true;
          try { if (Jeu.era) Jeu.construireCouches(); } catch (e) { }
        }
        if (typeof DECORS3D !== 'undefined' && DECORS3D._cache) DECORS3D._cache.clear();
        return;
      }
      setTimeout(testeur, 120);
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
    /* v1.8 : frame teintée RÉDUITE (max 260 px de haut — dessin final ≤ 224).
       v1.13 CORRECTIF DE TEINTE : l'ancien duo « multiply + screen » écrasait
       TOUTE la plage de luminance (les luma 18→165 des frames finissaient
       tous entre ~213 et ~227 : silhouette pâle et aplatie — c'est le
       « manque de détail des textures » remonté par la joueuse). On passe
       en « overlay » : les ombres du jouet restent sombres, les reflets
       restent clairs, la couleur de peau teinte TOUTE la gamme — les
       écailles, plis et reflets redeviennent lisibles. */
    const k = Math.min(1, 260 / base.height);
    cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.round(base.width * k)); cv.height = Math.max(2, Math.round(base.height * k));
    const c2 = cv.getContext('2d');
    c2.filter = 'saturate(.30)';
    c2.drawImage(base, 0, 0, cv.width, cv.height);
    c2.filter = 'none';
    /* overlay par la couleur de peau (une pointe de blanc pour les peaux
       très sombres, qui restent ainsi reconnaissables) */
    c2.globalCompositeOperation = 'overlay';
    c2.fillStyle = hmix(c, '#FFFFFF', .10);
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

  /* ---------- v1.13 : disponibilité des poses par espèce ---------- */
  pret(esp) {
    for (const f of this.FRAMES_PROFIL)
      if (!this.img[esp + '_' + f]) return false;
    return true;
  },
  pretDos(esp) {
    for (const d of this.FRAMES_DOS)
      if (!this.img[esp + '_' + d]) return false;
    return true;
  },
  _pieceImg(cle, peau) {
    const base = this.img[cle];
    if (!base) return null;
    return (peau && this.dinoTeinte(peau, cle)) || base;
  },
  /* variante assombrie de la peau (aile éloignée : volume lisible) */
  _peauSombre(peau) {
    const c = Object.assign({}, peau);
    for (const k of ['corps', 'corps2', 'ventre', 'joue', 'douille'])
      if (typeof c[k] === 'string' && c[k][0] === '#') c[k] = hshade(c[k], -.2);
    return c;
  },
  /* pivots mesurés à l'assemblage (manifeste) ; repli centré */
  _piv(cle) {
    return (typeof PHOTO_PIECES !== 'undefined' && PHOTO_PIECES[cle] && PHOTO_PIECES[cle].p) || [.5, .5];
  },
  /* blit d'une AILE détachée : le pivot (épaule) atterrit en (x, y) */
  _piece(ctx, im, cle, x, y, hAff, rot, alpha, mir) {
    if (!im) return;
    let p = this._piv(cle);
    if (mir) p = [1 - p[0], p[1]];
    const w = im.width * (hAff / im.height);
    ctx.save();
    ctx.translate(x, y);
    if (mir) ctx.scale(-1, 1);
    if (rot) ctx.rotate(rot);
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(im, -p[0] * w, -p[1] * hAff, w, hAff);
    ctx.restore();
  },
  /* épaules des ailes détachées (fractions de H = 112 s) */
  AILES: { ptero: { ax: -.05, ay: .60 }, defaut: { ax: -.10, ay: .74 } },

  /* ---------- v1.13 : la MARIONNETTE (profil) — compositron de poses ----
     Le stop-motion de toujours, par ESPÈCE : poses de course réellement
     différentes (les membres changent de position), la PAIRE f0/f1 fait
     CLAQUER LA MÂCHOIRE (même pose, bouche ouverte/fermée), l'envol est
     HORIZONTAL (retour client : plus de bascule), l'épuisé garde sa bouche
     ouverte — et les AILES détachées battent (ptérodactyle, Pégasaure). */
  pantin(ctx, s, o, esp) {
    const t = o.t || 0;
    const H = 112 * s;
    const ph = o.phase || 0;
    const P = o.skin || peauDino();
    const ps = this._peauSombre(P);
    const sq = o.squash || 0;

    ctx.save();
    ctx.scale(1 + sq, 1 - sq);
    let bob = 0;
    if (o.mort) { ctx.rotate(-.14); bob = 4 * s; }
    else if (o.auSol) bob = [2, 0, 2, 0][Math.floor(t * 10) % 4] * s;
    ctx.translate(0, bob);

    /* 1. ailes de Pégasaure (pouvoir AILES) : paire battante */
    if (o.ailes && this.img.pegase_aile) {
      const flap = Math.sin(t * 10) * .5;
      const aw = this._pieceImg('pegase_aile', null);
      this._piece(ctx, aw, 'pegase_aile', this.AILES.defaut.ax * H, -this.AILES.defaut.ay * H,
        .55 * H, -.25 - flap, .92);
      this._piece(ctx, aw, 'pegase_aile', (this.AILES.defaut.ax + .07) * H, -(this.AILES.defaut.ay + .04) * H,
        .62 * H, -.10 - flap);
    }
    /* 2. aile éloignée du ptérodactyle : déployée et battante EN L'AIR */
    const pteroVol = esp === 'ptero' && this.img.ptero_aile && !o.auSol && !o.mort;
    if (pteroVol) {
      const a = this.AILES.ptero;
      const flap = Math.sin(t * 11) * .5 - .2;
      this._piece(ctx, this._pieceImg('ptero_aile', ps), 'ptero_aile',
        (a.ax - .05) * H, -a.ay * H, .46 * H, flap, .95);
    }
    /* 3. LA POSE du moment — et la paire f0/f1 anime la mâchoire */
    let cle;
    if (o.mort) cle = esp + '_f5';
    else if (!o.auSol) cle = esp + '_f4';
    else {
      const k = this.CYCLE_P[Math.floor(ph * 1.55) % 4];
      const gueule = o.bouche || (t % 2.6) < .22;
      cle = esp + '_' + ((k === 'f0' && gueule && this.img[esp + '_f1']) ? 'f1' : k);
    }
    const im = this._pieceImg(cle, P);
    if (im) {
      const W = H * im.width / im.height;
      ctx.drawImage(im, -W / 2, -H, W, H);
    }
    /* 4. aile proche du ptérodactyle (devant les ailes repliées) */
    if (pteroVol) {
      const a = this.AILES.ptero;
      const flap = Math.sin(t * 11) * .5 - .2;
      this._piece(ctx, this._pieceImg('ptero_aile', P), 'ptero_aile',
        (a.ax + .06) * H, -a.ay * H, .50 * H, flap + .08);
    }
    /* 5. cornes de dragon (pouvoir) : posées sur la tête de l'acteur */
    if (o.cornes) {
      const bx = H * .30, by = -H * .94;
      for (const dx of [-.05, .05]) {
        ctx.save();
        ctx.translate(bx + dx * H, by + Math.abs(dx) * .04 * H);
        ctx.rotate(dx < 0 ? -.35 : .3);
        Art.ell(ctx, 0, -.04 * H, .045 * H, .09 * H, '#E0485E', P.contour, 2 * s);
        Art.tri(ctx, 0, -.11 * H, .055 * H, .07 * H, '#FFC93C', null);
        ctx.restore();
      }
    }
    /* 6. licorne : corne dorée + crinière arc-en-ciel sur l'acteur photo */
    if (o.forme === 'licorne') {
      const bx = H * .32, by = -H * .98;
      ctx.save();
      ctx.translate(bx, by + .02 * H);
      ctx.rotate(.12);
      Art.tri(ctx, 0, 0, .075 * H, .20 * H, '#FFD23F', '#4A3358', 2 * s);
      Art.line(ctx, -.02 * H, -.05 * H, .025 * H, -.08 * H, 'rgba(255,255,255,.85)', 1.6 * s);
      ctx.restore();
      const cols = (PAL_LICORNE.craniere || PAL_LICORNE.criniere);
      for (let i = 0; i < 4; i++)
        Art.ell(ctx, H * .17 - i * .035 * H, -(H * .82 - i * .12 * H),
          .05 * H, .07 * H, cols[i % cols.length], null);
    }
    /* 7. v1.15.1 (retour client, recensement codes déco) : LUNETTES +
       MELON sur l'acteur photo — en photo animé 2D, les codes GRRR /
       SPHINX / CHAT n'avaient AUCUN effet (incohérence avec le dino
       vectoriel). Grosse tête : la tête photo (tiers supérieur) gonfle
       autour de son centre, chapeau dedans (×1,15 comme le vectoriel). */
    if (o.tete) {
      ctx.save();
      ctx.translate(0, -H * .80);
      ctx.scale(1.28, 1.28);
      ctx.translate(0, H * .80);
    }
    if (o.lunettes) {
      const gx = H * .38, gy = -H * .86;
      const gs = H * .0032;
      Art.rr(ctx, gx - 13 * gs * 32, gy - 9 * gs * 32, 28 * gs * 32, 15 * gs * 32, 5 * gs * 32, '#241D33', null);
      Art.rr(ctx, gx + 13 * gs * 32, gy - 8 * gs * 32, 20 * gs * 32, 13 * gs * 32, 5 * gs * 32, '#241D33', null);
      Art.line(ctx, gx - 12 * gs * 32, gy - 6 * gs * 32, gx - 27 * gs * 32, gy - 11 * gs * 32, '#241D33', 2.6 * gs * 32);
      Art.line(ctx, gx - 6 * gs * 32, gy - 2 * gs * 32, gx + 2 * gs * 32, gy - 6 * gs * 32, 'rgba(255,255,255,0.55)', 2.2 * gs * 32);
      Art.line(ctx, gx + 14 * gs * 32, gy - 2 * gs * 32, gx + 20 * gs * 32, gy - 5 * gs * 32, 'rgba(255,255,255,0.55)', 2.2 * gs * 32);
    }
    if (o.chapeau) {
      const cy = -H * 1.02, kb = o.tete ? 1.15 : 1;
      ctx.save();
      ctx.translate(H * .28, cy);
      ctx.scale(kb, kb);
      ctx.translate(-H * .28, -cy);
      Art.ell(ctx, H * .28, cy + .06 * H, .39 * H, .09 * H, '#2A2438', P.contour, 2 * s);
      ctx.beginPath(); ctx.arc(H * .28, cy + .07 * H, .17 * H, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#2A2438'; ctx.fill();
      ctx.strokeStyle = P.contour; ctx.lineWidth = 2 * s; ctx.stroke();
      Art.rr(ctx, H * .28 - .17 * H, cy + .01 * H, .34 * H, .05 * H, 2 * s, '#B85A20', null);
      ctx.restore();
    }
    if (o.tete) ctx.restore();
    ctx.restore();
    /* lueur du souffle de feu devant la bouche */
    if (o.feu) Art.glow(ctx, H * .38, -H * .58, 22 * s, '#FF8A2A', .5);
  },

  /* ---------- v1.13 : la MARIONNETTE vue DE DOS (course 3D) ---------- */
  pantinDos(ctx, s, o, esp) {
    const t = o.t || 0;
    const H = 112 * s;
    const ph = o.phase || 0;
    const P = o.skin || peauDino();
    const ps = this._peauSombre(P);
    const sq = o.squash || 0;

    ctx.save();
    ctx.scale(1 + sq, 1 - sq);
    let bob = 0;
    if (o.mort) { ctx.rotate(-.14); bob = 4 * s; }
    else if (o.auSol) bob = [2, 0, 2, 0][Math.floor(t * 10) % 4] * s;
    ctx.translate(0, bob);

    /* 1. ailes de Pégasaure : paire symétrique qui bat */
    if (o.ailes && this.img.pegase_aile) {
      const flap = Math.sin(t * 10) * .5;
      const aw = this._pieceImg('pegase_aile', null);
      this._piece(ctx, aw, 'pegase_aile', -.13 * H, -this.AILES.defaut.ay * H, .52 * H, -.25 - flap, .92);
      this._piece(ctx, aw, 'pegase_aile', .13 * H, -this.AILES.defaut.ay * H, .52 * H, -.25 - flap, 1, true);
    }
    /* 2. ailes du ptérodactyle en vol : de part et d'autre du dos */
    if (esp === 'ptero' && this.img.ptero_aile && !o.auSol && !o.mort) {
      const a = this.AILES.ptero;
      const flap = Math.sin(t * 11) * .5 - .2;
      this._piece(ctx, this._pieceImg('ptero_aile', P), 'ptero_aile',
        (a.ax - .14) * H, -(a.ay + .06) * H, .48 * H, flap, .9);
      this._piece(ctx, this._pieceImg('ptero_aile', ps), 'ptero_aile',
        (a.ax + .14) * H, -(a.ay + .06) * H, .48 * H, flap, 1, true);
    }
    /* 3. la pose vue de dos : course A/B alternée, envol, épuisé */
    let cle;
    if (!o.auSol && !o.mort) cle = esp + '_d2';
    else if (o.mort) cle = esp + '_d0';
    else cle = esp + '_d' + (Math.floor(ph * 1.55) % 2);
    const im = this._pieceImg(cle, P);
    if (im) {
      const W = H * im.width / im.height;
      ctx.drawImage(im, -W / 2, -H, W, H);
    }
    /* 4. licorne : la corne pointée vers le ciel + crinière latérale */
    if (o.forme === 'licorne') {
      Art.tri(ctx, .01 * H, -H * 1.12, .07 * H, .19 * H, '#FFD23F', '#4A3358', 2 * s);
      const cols = (PAL_LICORNE.craniere || PAL_LICORNE.criniere);
      for (let i = 0; i < 3; i++) for (const cote of [-1, 1])
        Art.ell(ctx, cote * (.16 + i * .02) * H, -(H * .80 - i * .09 * H),
          .045 * H, .075 * H, cols[i % cols.length], null);
    }
    if (o.cornes) {   /* cornes de dragon : les deux pointes dépassent */
      for (const cote of [-1, 1]) {
        ctx.save();
        ctx.translate(cote * .12 * H, -H * 1.05);
        ctx.rotate(cote * .3);
        Art.ell(ctx, 0, -.05 * H, .04 * H, .10 * H, '#E0485E', P.contour, 2 * s);
        Art.tri(ctx, 0, -.12 * H, .05 * H, .06 * H, '#FFC93C', null);
        ctx.restore();
      }
    }
    /* v1.15.1 (recensement codes déco) : GROSSE TÊTE + LUNETTES + MELON
       vue de dos — en 3D photo animé, GRRR/SPHINX/CHAT n'avaient aucun
       effet sur la marionnette. Même traitement que pantin (profil). */
    if (o.tete) {
      ctx.save();
      ctx.translate(0, -H * .84);
      ctx.scale(1.28, 1.28);
      ctx.translate(0, H * .84);
    }
    if (o.lunettes) {
      const g = .013 * H;
      Art.rr(ctx, -13 * g, -H * .86 - 9 * g, 26 * g, 15 * g, 5 * g, '#241D33', null);
      Art.rr(ctx, 13 * g, -H * .86 - 8 * g, 20 * g, 13 * g, 5 * g, '#241D33', null);
      Art.line(ctx, -12 * g, -H * .86 - 6 * g, -27 * g, -H * .86 - 11 * g, '#241D33', 2.6 * g);
      Art.line(ctx, -6 * g, -H * .86 - 2 * g, 2 * g, -H * .86 - 6 * g, 'rgba(255,255,255,0.55)', 2.2 * g);
      Art.line(ctx, 14 * g, -H * .86 - 2 * g, 20 * g, -H * .86 - 5 * g, 'rgba(255,255,255,0.55)', 2.2 * g);
    }
    if (o.chapeau) {
      const cy = -H * 1.06, kb = o.tete ? 1.15 : 1;
      ctx.save();
      ctx.translate(0, cy);
      ctx.scale(kb, kb);
      ctx.translate(0, -cy);
      Art.ell(ctx, 0, cy + .07 * H, .30 * H, .07 * H, '#2A2438', P.contour, 2 * s);
      ctx.beginPath(); ctx.arc(0, cy + .075 * H, .13 * H, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#2A2438'; ctx.fill();
      ctx.strokeStyle = P.contour; ctx.lineWidth = 2 * s; ctx.stroke();
      Art.rr(ctx, -.13 * H, cy + .02 * H, .26 * H, .045 * H, 2 * s, '#B85A20', null);
      ctx.restore();
    }
    if (o.tete) ctx.restore();
    ctx.restore();
    if (o.feu) Art.glow(ctx, 0, -H * .92, 26 * s, '#FF8A2A', .5);
  },

  /* ---------- routeurs du dino photo (v1.13) ----------
     1) POSES STOP-MOTION de l'espèce choisie (marionnette + ailes) ;
     2) repli : frames stop-motion historiques (T-Rex seulement) ;
     3) repli : dino vectoriel — l'écran ne montre JAMAIS un trou. */
  dinoDessine(ctx, s, o) {
    o = o || {};
    const P = o.skin || peauDino();
    const esp = (P && P.espece) ? P.espece : especeDe(peauDino());
    if (this.pret(esp)) { this.pantin(ctx, s, o, esp); return true; }
    if (esp === 'trex' && this.img.dino0 && this._frameImg(o, false))
      return this._dinoFrames(ctx, s, o) || true;
    Char.draw(ctx, s, o);
    return true;
  },
  dinoDessineDos(ctx, s, o) {
    o = o || {};
    const P = o.skin || peauDino();
    const esp = (P && P.espece) ? P.espece : especeDe(peauDino());
    if (this.pretDos(esp)) { this.pantinDos(ctx, s, o, esp); return true; }
    if (esp === 'trex' && this.img.dinodos0 && this._frameImg(o, true))
      return this._dinoFramesDos(ctx, s, o) || true;
    Char.drawDos(ctx, s, o);
    return true;
  },

  /* ---------- frames stop-motion historiques (T-Rex, repli) ----------
     v1.13 : PLUS DE BASCULE au saut ni en vol (retour client) — l'acteur
     reste droit ; seule la mort garde son petit effondrement. */
  _dinoFrames(ctx, s, o) {
    const im = this._frameImg(o, false);
    if (!im) return false;
    const t = o.t || 0;
    const H = 112 * s;
    const W = H * im.width / im.height;
    let bob = 0;
    if (o.mort) bob = 4 * s;
    else if (o.auSol) {
      const k = Math.floor(t * 10) % 4;              /* soubresaut saccadé */
      bob = [2.0, 0, 2.0, 0][k] * s;
    }
    ctx.save();
    const sq = o.squash || 0;
    ctx.translate(0, bob);
    if (o.mort) ctx.rotate(-0.30);
    ctx.scale(1 + sq, 1 - sq);
    /* le museau du jouet part vers la droite — parfait pour courir à droite */
    ctx.drawImage(im, -W / 2, -H, W, H);
    ctx.restore();
    /* lueur du pouvoir de feu : petite lueur chaude devant la gueule */
    if (o.feu) Art.glow(ctx, W * .38, -H * .58, 24 * s, '#FF8A2A', .5);
    return true;
  },

  /* ---------- frames vue de dos (T-Rex, repli) ---------- */
  _dinoFramesDos(ctx, s, o) {
    const im = this._frameImg(o, true);
    if (!im) return false;
    const t = o.t || 0;
    const H = 112 * s;
    const W = H * im.width / im.height;
    let bob = 0;
    if (o.mort) bob = 4 * s;
    else if (o.auSol) {
      const k = Math.floor(t * 10) % 4;
      bob = [2.0, 0, 2.0, 0][k] * s;
    }
    ctx.save();
    const sq = o.squash || 0;
    ctx.translate(0, bob);
    if (o.mort) ctx.rotate(-0.30);
    ctx.scale(1 + sq, 1 - sq);
    ctx.drawImage(im, -W / 2, -H, W, H);
    ctx.restore();
    /* pouvoir de feu : halo chaud au-dessus de la tête (vue arrière) */
    if (o.feu) Art.glow(ctx, 0, -H * .92, 26 * s, '#FF8A2A', .5);
    return true;
  },

  /* ---------- texture MATIÈRE teintée (cache par teinte × matière) ----------
     v1.15.3 (retour client : « textures réalistes en rapport avec
     l'élément ») : chaque matière a SA tuile (tex_bois, tex_feuillage…),
     grisée, multipliée par la teinte d'origine de l'élément — le buisson
     reçoit du FEUILLAGE vert, la caisse du BOIS, la lune du RÉGOLITHE.
     Repli : matière inconnue ou tuile manquante → pierre.png (l'ancien
     comportement universel, qui reste correct pour la pierre vraie). */
  texture(teinte, matiere) {
    const cleM = matiere ? ('tex_' + matiere) : 'pierre';
    const base = this.img[cleM] || this.img.pierre;
    if (!base) return null;
    const cle = (cleM + '|') + MAT.quant(teinte && teinte[0] === '#' && teinte.length === 7 ? teinte : '#FFFFFF');
    let cv = this._tex.get(cle);
    if (cv) return cv;
    const T = 128;
    cv = document.createElement('canvas'); cv.width = cv.height = T;
    const c = cv.getContext('2d');
    c.drawImage(base, 0, 0, T, T);
    /* multiplication par la teinte : la texture grisée prend la couleur
       d'origine de l'obstacle — le monde garde sa palette d'époque */
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = cle.split('|')[1];
    c.fillRect(0, 0, T, T);
    c.globalCompositeOperation = 'source-over';
    /* v1.15.4 : CONTRASTE de matière — le multiply + la posterisation
       du style photo animé écrasaient le grain des grandes façades
       (tours ville/cyberpunk lues comme des aplats par le contrôle
       vision). Un étirement léger (suréxposition claire / sous-exposition
       sombre autour du gris moyen) redonne du relief SANS toucher à la
       teinte d'origine. */
    try {
      const im = c.getImageData(0, 0, T, T), d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        for (const ch of [0, 1, 2]) {
          const v = d[i + ch];
          d[i + ch] = v > 176 ? Math.min(255, v + (v - 176) * .35)
                              : Math.max(0, v - (176 - v) * .18);
        }
      }
      c.putImageData(im, 0, 0);
    } catch (e) { }   /* canvas tainted (file://) : on garde le simple multiply */
    this._tex.set(cle, cv);
    return cv;
  },

  pattern(ctx, teinte, tex) {
    const cv = tex || this.texture(teinte, tex ? null : this._matiere);
    if (!cv) return null;
    const cle = (tex ? 'S' : 'P') + '|' + (tex ? 'sable' : (this._matiere || '') + MAT.quant(teinte || '#FFF'));
    let p = this._pat.get(cle);
    if (p) return p;
    p = ctx.createPattern(cv, 'repeat');
    this._pat.set(cle, p);
    return p;
  },

  /* ---------- remplissage MAT du style 5 : photo-texture ----------
     v1.15.3 : fill(ctx, couleur, matière) — la matière est déclarée par
     le PEINTRE de l'élément ('bois', 'feuillage', 'metal'…) ; par défaut
     pierre (obstacles minéraux). */
  fill(ctx, fill, matiere) {
    if (this.ok && fill) {
      this._matiere = matiere || null;
      const p = this.pattern(ctx, fill);
      this._matiere = null;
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
  /* v1.15.3 : texture de SOL par époque (retour client : textures en
     rapport avec l'élément) — le sol des prairies est de l'HERBE, celui
     des déserts du SABLE, celui des villes du BÉTON ; la teinte
     pal.sol de l'époque (et son cycle jour/nuit) teinte la texture. */
  SOL_EPOQUES: {
    prehistoire: 'herbe', rome: 'herbe', moyenage: 'herbe', ville: 'herbe', magique: 'herbe',
    egypte: 'dunes', farwest: 'dunes',
    usines: 'beton', neon: 'beton', cyberpunk: 'beton',
  },
  sol(ctx, W, H, s, gy, pal) {
    if (!this.ok || !this.img.sable) return;
    const ep = (typeof Jeu !== 'undefined' && Jeu.era) ? Jeu.era.id : '';
    const texSol = (ep && this.SOL_EPOQUES[ep] && this.img['tex_' + this.SOL_EPOQUES[ep]])
      ? this.img['tex_' + this.SOL_EPOQUES[ep]] : this.img.sable;
    const p = this.pattern(ctx, null, texSol);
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
