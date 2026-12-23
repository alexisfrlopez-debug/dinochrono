/* DINOCHRONO v1.4 — système de MATÉRIAUX par style graphique (refonte totale)
   ============================================================================
   Le style n'est PLUS un filtre d'écran : il change la manière dont chaque
   forme est DESSINÉE (aplats, modelé peint, feutre qui tremble, rampe rétro).
   Les primitives Art.* routent leurs remplissages et contours via MAT.shape /
   MAT.trait : tous les obstacles, décors pré-rendus, items et le dino se
   relookent automatiquement. Les ciels, sols et nuages ont leur peintre
   dédié par style.
   Aucun ctx.filter (rendu logiciel) : tout est fills/clips/blits directs. */
'use strict';

const MAT = {
  /* style courant — v1.10 : lecture NORMALISÉE (le style DÉLIRE GRAPHIQUE,
     index 6, est un méta-style cartoon : jamais 6 dans les matériaux) */
  st() { return (typeof styleIdx === 'function') ? styleIdx() : ((Save.data && Save.data.opts && Save.data.opts.style) | 0); },

  /* ---------- transformations de couleurs (avec caches) ---------- */
  _qCache: new Map(),
  /* PIXEL ART : quantification 6 niveaux/canal — rampe rétro */
  quant(c) {
    if (!c || c[0] !== '#' || c.length !== 7) return c;
    let r = this._qCache.get(c);
    if (r) return r;
    const n = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
      .map((v) => Math.min(255, Math.round(v / 51) * 51));
    r = '#' + n.map((v) => v.toString(16).padStart(2, '0')).join('');
    this._qCache.set(c, r);
    return r;
  },

  _cCache: new Map(),
  /* DESSIN D'ENFANT : la couleur la plus proche dans la boîte de feutres */
  crayon(c) {
    if (!c || c[0] !== '#' || c.length !== 7) return c;
    let r = this._cCache.get(c);
    if (r) return r;
    const CRAY = [ // la boîte de 14 feutres classique
      ['#E8493D', '#F08A24', '#FFD63E', '#57B847', '#8BD448'],
      ['#3E7DD6', '#74B9F0', '#8F5DDE', '#F2699C', '#8A5A38'],
      ['#E8C99A', '#9A9AA8', '#3A3450', '#FBF3E4']];
    const n = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    let best = null, bd = 1e9;
    for (const row of CRAY) for (const hex of row) {
      const q = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
      const d = (n[0] - q[0]) ** 2 + (n[1] - q[1]) ** 2 + (n[2] - q[2]) ** 2;
      if (d < bd) { bd = d; best = hex; }
    }
    this._cCache.set(c, best);
    return best;
  },

  /* jitter déterministe : même valeur pour une position donnée, mais
     re-tirée toutes les ~130 ms → effet « dessin animé à la main » */
  _ech() { return Math.floor(performance.now() / 130); },
  bruit(a, b) { // hash entier stable
    let h = (a | 0) * 374761393 + (b | 0) * 668265263 + this._ech() * 2246822519;
    h = (h ^ (h >>> 13)) >>> 0;
    return ((h % 1000) / 1000 - .5) * 2; // -1..1
  },

  /* ---------- MATÉRIAU FORME (le chemin est déjà construit dans ctx) ----------
     box = {x, y, w, h} en pixels canvas (décision d'ombrage des grandes formes) */
  shape(ctx, box, fill, stroke, lw, matiere) {
    const st = this.st();
    const aire = box ? box.w * box.h : 0;

    if (st === 1) {                       // PIXEL ART : couleurs rampe rétro
      if (fill) { ctx.fillStyle = this.quant(fill); ctx.fill(); }
      if (stroke) { ctx.strokeStyle = this.quant(stroke); ctx.lineWidth = lw || 3; ctx.lineJoin = 'round'; ctx.stroke(); }
      return;
    }

    if (st === 2 || st === 3) {           // RÉALISME / PHOTO : volumes peints
      const photo = st === 3;
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (aire > 1500) {                  // modelé clippé sur les grandes formes
        ctx.save(); ctx.clip();
        ctx.globalAlpha = photo ? .16 : .2;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(box.x, box.y, box.w, box.h * .42);
        ctx.globalAlpha = photo ? .3 : .26;
        ctx.fillStyle = '#08101E';
        ctx.fillRect(box.x, box.y + box.h * .68, box.w, box.h * .32 + 1);
        if (photo && aire > 4200) {       // spéculaire photo
          ctx.globalAlpha = .12;
          ctx.beginPath();
          ctx.ellipse(box.x + box.w * .3, box.y + box.h * .22, box.w * .16, box.h * .1, -.5, 0, 7);
          ctx.fill();
        }
        ctx.restore(); ctx.globalAlpha = 1;
      }
      if (stroke) {                       // st 2 : AUCUN contour (peinture pure)
        if (photo) { ctx.globalAlpha = .26; ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); ctx.globalAlpha = 1; }
        if (aire > 3000 && fill) {         // liseré de lumière zénithale (rim light)
          ctx.save(); ctx.clip();
          ctx.globalAlpha = photo ? .38 : .34;
          ctx.strokeStyle = '#FFF3D8'; ctx.lineWidth = Math.max(2, (lw || 3) * .8);
          ctx.beginPath();
          if (ctx.ellipse) ctx.ellipse(box.x + box.w / 2, box.y + 2, box.w / 2 - 1, box.h * .16, 0, 0, 7);
          ctx.stroke();
          ctx.restore(); ctx.globalAlpha = 1;
        }
      }
      return;
    }

    if (st === 5) {                       // PHOTO ANIMÉ : remplissage photo-texturée
      if (fill) {
        if (typeof Photos !== 'undefined' && Photos.ok) {
          /* v1.15.3 : Photos.fill(teinte, matière) — chaque élément
             reçoit SA texture (buisson→feuillage, caisse→bois, borne→
             métal…), pas la pierre générique (retour client) */
          /* nuits néon/cyberpunk : les tours ont des teintes si sombres
             que le multiply écrase le grain de la texture — on relève
             la teinte vers un ton lisible (l'éclairage urbain révèle
             la matière, même la nuit). Retourne un #hex (requis par
             Photos.texture pour le multiply). */
          let fc = fill;
          if (fc && fc[0] === '#' && fc.length === 7) {
            const rgb = U.hex2rgb(fc);
            const l = .3 * rgb[0] + .59 * rgb[1] + .11 * rgb[2];
            if (l < 96) {
              const k = Math.min(.55, (96 - l) / 200);
              const hx = (v) => Math.round(v + (150 - v) * k).toString(16).padStart(2, '0');
              fc = '#' + hx(rgb[0]) + hx(rgb[1]) + hx(rgb[2]);
            }
          }
          Photos.fill(ctx, fc, matiere);
        }
        else { ctx.fillStyle = fill; }
        ctx.fill();
        /* modelé digitisé léger sur les grandes formes (claire en haut, sombre en bas) */
        if (aire > 1500 && box) {
          ctx.save(); ctx.clip();
          ctx.globalAlpha = .17;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(box.x, box.y, box.w, box.h * .4);
          ctx.globalAlpha = .22;
          ctx.fillStyle = '#08101E';
          ctx.fillRect(box.x, box.y + box.h * .66, box.w, box.h * .34 + 1);
          ctx.restore(); ctx.globalAlpha = 1;
        }
      }
      /* contour « sprite découpé » : trait sombre appuyé façon digitisation */
      if (stroke) { ctx.strokeStyle = MAT.quant(stroke); ctx.lineWidth = (lw || 3) * 1.15; ctx.lineJoin = 'round'; ctx.stroke(); }
      return;
    }

    if (st === 4) {                       // DESSIN D'ENFANT : feutres
      const jx = box ? this.bruit(box.x, box.y) * 2.4 : 0;
      const jy = box ? this.bruit(box.y, box.x) * 2.4 : 0;
      if (fill) {                         // coloriage qui dépasse un peu des traits
        ctx.save();
        ctx.translate(jx, jy);
        ctx.globalAlpha = .93;
        ctx.fillStyle = this.crayon(fill);
        ctx.fill();
        ctx.restore(); ctx.globalAlpha = 1;
        if (aire > 3600) {                // hachure de feutre dans les grandes zones
          ctx.save(); ctx.clip(); ctx.globalAlpha = .16;
          ctx.strokeStyle = this.crayon(fill); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
          const b = box || { x: -20, y: -20, w: 40, h: 40 };
          for (let i = 0; i < 4; i++) {
            const hx = b.x + (i + .5) * b.w / 4 + this.bruit(b.x + i, 7) * 3;
            ctx.beginPath();
            ctx.moveTo(hx - 7, b.y + b.h * .3);
            ctx.lineTo(hx + 7, b.y + b.h * .82);
            ctx.stroke();
          }
          ctx.restore(); ctx.globalAlpha = 1;
        }
      }
      if (stroke) {                        // trait tracé deux fois, qui tremble
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = this.crayon(stroke) === '#FBF3E4' ? stroke : this.crayon(stroke);
        ctx.lineWidth = (lw || 3) * 1.18;
        ctx.stroke();
        ctx.globalAlpha = .5;
        const dx = jx * .8 + 1.2, dy = jy * .8 - 1;
        ctx.translate(dx, dy);
        ctx.stroke();
        ctx.translate(-dx, -dy);
        ctx.globalAlpha = 1;
      }
      return;
    }

    /* CARTOON (st 0) : aplats + contours marqués (rendu officiel) */
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.lineJoin = 'round'; ctx.stroke(); }
  },

  /* ---------- MATÉRIAU TRAIT (segments, cordes, moustaches…) ---------- */
  trait(ctx, x1, y1, x2, y2, color, lw, cap) {
    const st = this.st();
    lw = lw || 3;
    ctx.lineCap = cap || 'round';
    if (st === 1) {
      ctx.strokeStyle = this.quant(color); ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      return;
    }
    if (st === 2 || st === 3) {           // détail peint, pas d'encre noire
      ctx.globalAlpha = st === 3 ? .68 : .55;
      ctx.strokeStyle = color; ctx.lineWidth = lw * .92;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    if (st === 5) {                        // PHOTO ANIMÉ : trait digitisé
      ctx.strokeStyle = this.quant(color); ctx.lineWidth = lw * 1.1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      return;
    }
    if (st === 4) {                        // trait de feutre en 3 segments
      const col = this.crayon(color) === '#FBF3E4' ? color : this.crayon(color);
      ctx.strokeStyle = col; ctx.lineWidth = lw * 1.2; ctx.lineJoin = 'round';
      ctx.beginPath();
      const N = 3;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const j = i === 0 || i === N ? 0 : this.bruit((x1 + x2) * t | 0, (y1 + y2) * t | 0) * 2.2;
        const px = x1 + (x2 - x1) * t + (i === 0 || i === N ? 0 : j * .4);
        const py = y1 + (y2 - y1) * t + j;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
      ctx.globalAlpha = .45;
      ctx.translate(1.1, -.9); ctx.stroke(); ctx.translate(-1.1, .9);
      ctx.globalAlpha = 1;
      return;
    }
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  },
};

/* ---------- TRAITEMENT DES TUILES DE PARALLAXE (à la construction) ----------
   Les grands décors (volcans, pyramides, immeubles…) sont remplis en ctx brut
   par les peintres d'époque : ce passe applique la MATIÈRE du style à
   l'image entière, une seule fois par époque. */
const TraitementTuiles = {
  appliquer(tuile, st) {
    if (!tuile || !st) return tuile;
    const cv = tuile.cv, c = cv.getContext('2d');
    const W2 = cv.width, H2 = cv.height;
    if (st === 1) {                        // PIXEL : rampe 6 niveaux sur tout le décor
      /* v1.8 : la tuile peut contenir des textures photo (canvas « tainted »
         en navigation file:// si les images sont déjà chargées) — la passe
         pixel est protégée : sans elle, la couche garde ses couleurs franches,
         le jeu ne doit JAMAIS planter à la construction. */
      try {
        const im = c.getImageData(0, 0, W2, H2), d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          d[i] = Math.min(255, Math.round(d[i] / 51) * 51);
          d[i + 1] = Math.min(255, Math.round(d[i + 1] / 51) * 51);
          d[i + 2] = Math.min(255, Math.round(d[i + 2] / 51) * 51);
        }
        c.putImageData(im, 0, 0);
      } catch (e) { }
      return tuile;
    }
    if (st === 2 || st === 3) {           // RÉALISME / PHOTO : profondeur atmosphérique
      const photo = st === 3;
      const g = c.createLinearGradient(0, 0, 0, H2);
      g.addColorStop(0, U.hexA('#FFE9BC', photo ? .13 : .09));
      g.addColorStop(.5, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(6,10,26,' + (photo ? .3 : .22) + ')');
      c.fillStyle = g; c.fillRect(0, 0, W2, H2);
      c.globalAlpha = photo ? .16 : .11;
      c.fillStyle = c.createPattern(StylesArt.grain(), 'repeat');
      c.fillRect(0, 0, W2, H2);
      c.globalAlpha = 1;
      return tuile;
    }
    if (st === 5) {                       // PHOTO ANIMÉ : posterisation seule
      /* v1.8 : protégée (canvas potentiellement tainted — voir note st 1) */
      try {
        const im = c.getImageData(0, 0, W2, H2), d = im.data;
        for (let i = 0; i < d.length; i += 4) {
          d[i] = Math.round(d[i] / 51) * 51;
          d[i + 1] = Math.round(d[i + 1] / 51) * 51;
          d[i + 2] = Math.round(d[i + 2] / 51) * 51;
        }
        c.putImageData(im, 0, 0);
      } catch (e) { }
      /* v1.13.3 (retour client, fichier 2.txt du dossier « Instructions ») :
         le grain photo cuit dans les tuiles est RETIRÉ LUI AUSSI — même
         netteté que la cinématique de défaite, dont le décor (ciel photo,
         figurants vectoriels) n'a jamais eu de grain. */
      return tuile;
    }
    if (st === 4) {                       // ENFANT : RECOLORAGE feutres + gribouillis
      /* v1.8 : protégée (canvas potentiellement tainted — voir note st 1) */
      try {
      const im = c.getImageData(0, 0, W2, H2), d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const hex = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('');
        const cr = U.hex2rgb(MAT.crayon(hex));
        d[i] = cr[0]; d[i + 1] = cr[1]; d[i + 2] = cr[2];
      }
      c.putImageData(im, 0, 0);
      } catch (e) { }
      c.globalAlpha = .17;
      c.fillStyle = c.createPattern(StylesArt.griffonne(), 'repeat');
      c.fillRect(0, 0, W2, H2);
      c.globalAlpha = 1;
      return tuile;
    }
    return tuile;
  },
};

/* ================= PEINTRES DE DÉCOR PAR STYLE ================= */
const StylesArt = {

  /* damier rétro 2 couleurs (pixel art) — tuile 8×8 mise en cache */
  _dam: new Map(),
  damier(c1, c2) {
    const cle = c1 + c2;
    let cv = this._dam.get(cle);
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = cv.height = 8;
    const c = cv.getContext('2d');
    c.fillStyle = c1; c.fillRect(0, 0, 8, 8);
    c.fillStyle = c2;
    c.fillRect(0, 0, 4, 4); c.fillRect(4, 4, 4, 4);
    this._dam.set(cle, cv);
    return cv;
  },

  /* ---------- CIEL ----------
     st 2/3 : les dégradés plein écran sont coûteux en rendu logiciel →
     le ciel est PRÉ-RENDU dans un canvas (clé = style+taille+palette
     quantifiée à 16 pas : imperceptible même en transition jour/nuit). */
  _cielCv: null, _cielCle: '',
  _snap(h) {
    const n = U.hex2rgb(h).map((v) => Math.min(255, Math.round(v / 17) * 17));
    return '#' + n.map((v) => v.toString(16).padStart(2, '0')).join('');
  },
  ciel(ctx, W, H, s, pal, st) {
    const c0 = pal.ciel[0], c1 = pal.ciel[1];
    if (st === 5) {                       /* PHOTO ANIMÉ : vraie photo de ciel */
      if (typeof Photos !== 'undefined' && Photos.ok) { Photos.ciel(ctx, W, H, pal, st); return; }
      this.peindreCiel(ctx, W, H, { ciel: [c0, c1], soleil: pal.soleil }, 2);
      return;
    }
    if (st === 2 || st === 3) {
      const k0 = this._snap(c0), k1 = this._snap(c1), ks = this._snap(pal.soleil);
      const cle = st + '|' + W + 'x' + H + '|' + k0 + k1 + ks;
      if (this._cielCle !== cle) {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        this.peindreCiel(cv.getContext('2d'), W, H, { ciel: [k0, k1], soleil: ks }, st);
        this._cielCv = cv; this._cielCle = cle;
      }
      ctx.drawImage(this._cielCv, 0, 0);
      return;
    }
    this.peindreCiel(ctx, W, H, { ciel: [c0, c1], soleil: pal.soleil }, st);
  },
  peindreCiel(ctx, W, H, pal, st) {
    const c0 = pal.ciel[0], c1 = pal.ciel[1];
    if (st === 0) {                                    // cartoon : dégradé 2 tons
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, c0); g.addColorStop(1, c1);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      return;
    }
    if (st === 1) {                                    // pixel art : bandes + tramage
      const N = 7, hb = Math.ceil(H / N);
      for (let i = 0; i < N; i++) {
        ctx.fillStyle = hmix(c0, c1, i / (N - 1));
        ctx.fillRect(0, i * hb, W, hb);
      }
      const pat = ctx.createPattern(this.damier(hmix(c0, c1, .5), hmix(c0, c1, .35)), 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, Math.round(H / N) - 5, W, 8);   // rangée de tramage à la 1re frontière
      ctx.fillRect(0, Math.round(H * 5 / N) - 5, W, 8);
      return;
    }
    if (st === 2) {                                    // réalisme : peinture atmosphérique
      const zen = hshade(c0, -.14);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, zen);
      g.addColorStop(.55, c0);
      g.addColorStop(.88, c1);
      g.addColorStop(1, hshade(c1, .1));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      /* bande chaude à l'horizon */
      const ch = ctx.createLinearGradient(0, H * .8, 0, H);
      ch.addColorStop(0, U.hexA('#FFE9C0', 0));
      ch.addColorStop(1, U.hexA('#FFD9A0', .16));
      ctx.fillStyle = ch; ctx.fillRect(0, H * .8, W, H * .2);
      return;
    }
    if (st === 3) {                                    // PHOTO : halo solaire volumétrique
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, hshade(c0, -.2));
      g.addColorStop(.4, c0);
      g.addColorStop(.75, c1);
      g.addColorStop(1, hshade(c1, .06));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      /* halo solaire volumétrique — aligné sur le disque du soleil (W.74/H.17) */
      const sx = W * .74, sy = H * .17, R = Math.max(W, H) * .34;
      const ra = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
      ra.addColorStop(0, U.hexA(pal.soleil, .22));
      ra.addColorStop(.6, U.hexA(pal.soleil, .06));
      ra.addColorStop(1, U.hexA(pal.soleil, 0));
      ctx.fillStyle = ra; ctx.fillRect(sx - R, sy - R, R * 2, R * 2);
      /* brume d'horizon — ne recouvre PAS la zone de course du dino
         (~H.82) pour garder le runner lisible */
      const bz = ctx.createLinearGradient(0, H * .9, 0, H);
      bz.addColorStop(0, U.hexA('#E8EEF5', 0));
      bz.addColorStop(1, U.hexA('#E8EEF5', .14));
      ctx.fillStyle = bz; ctx.fillRect(0, H * .9, W, H * .1);
      return;
    }
    /* st 4 : dessin d'enfant — ciel colorié PLAT (un seul feutre) */
    ctx.fillStyle = MAT.crayon(hmix(c1, c0, .35));
    ctx.fillRect(0, 0, W, H);
  },

  /* ---------- LIGNE D'HORIZON (v1.13.2) ----------
     Les TRAITS de style qui marquaient l'horizon vivaient dans sol(),
     tracés APRÈS la couche « mi » : ils coupaient les décors. Ils sont
     peints ici, bien plus tôt (Jeu.ligneHorizon les appelle AVANT la
     couche « loin »), pour passer derrière TOUS les décors. La moitié
     basse des traits est recouverte par le remplissage du sol : chaque
     trait reste lisible juste au-dessus du bord, sans jamais trancher
     une silhouette. */
  ligneHorizon(ctx, W, s, gy, pal, st) {
    if (!pal) return;
    if (st === 1) {                                    // pixel : trame d'horizon
      const pat = ctx.createPattern(this.damier(pal.sol, pal.sol2), 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, gy - 4, W, 8);
      return;
    }
    if (st === 2 || st === 3) {                        // volumes : arête éclairée
      ctx.fillStyle = U.hexA(hshade(pal.sol, .3), .4);
      ctx.fillRect(0, gy - 3 * s, W, 3 * s);
      return;
    }
    if (st === 4) {                                    // feutre : trait qui tremble, tracé deux fois
      ctx.strokeStyle = MAT.crayon(pal.tache); ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.globalAlpha = pass ? .5 : 1;
        ctx.beginPath();
        const seg = 90 * s;
        for (let x = 0, i = 0; x <= W + seg; x += seg, i++) {
          const y = gy - 5 * s + MAT.bruit(x + pass * 13, gy) * 4 * s;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  },

  /* ---------- SOL ---------- */
  sol(ctx, W, H, s, gy, pal, st) {
    if (st === 5) {                                    // photo animé : sable photo
      if (typeof Photos !== 'undefined' && Photos.ok) { Photos.sol(ctx, W, H, s, gy, pal); return; }
    }
    if (st === 1) {                                    // pixel : trame du milieu du sol
      const p2 = ctx.createPattern(this.damier(pal.sol2, pal.tache), 'repeat');
      ctx.fillStyle = p2;
      ctx.fillRect(0, gy + Math.round((H - gy) * .45), W, 8);
      return;
    }
    if (st === 2 || st === 3) {                        // volumes + grain de matière
      const g = ctx.createLinearGradient(0, gy, 0, H);
      g.addColorStop(0, hshade(pal.sol, .1));
      g.addColorStop(.28, pal.sol);
      g.addColorStop(1, hshade(pal.sol, -.3));
      ctx.fillStyle = g; ctx.fillRect(0, gy, W, H - gy);
      ctx.globalAlpha = st === 3 ? .17 : .12;
      ctx.fillStyle = ctx.createPattern(this.grain(), 'repeat');
      ctx.fillRect(0, gy, W, H - gy);
      ctx.globalAlpha = st === 3 ? .13 : .09;
      ctx.fillStyle = ctx.createPattern(this.grainClair(), 'repeat');
      ctx.fillRect(0, gy, W, Math.min(160 * s, H - gy));
      ctx.globalAlpha = 1;
      return;
    }
    if (st === 4) {                                    // feutre : hachures du sol
      ctx.globalAlpha = .3;
      ctx.fillStyle = ctx.createPattern(this.griffonne(), 'repeat');
      ctx.fillRect(0, gy, W, H - gy);
      ctx.globalAlpha = 1;
      return;
    }
    /* cartoon : rien (le rendu officiel reste tel quel) */
  },

  /* ---------- NUAGES ---------- */
  nuage(ctx, x, y, r, teinte, alpha, st) {
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    if (st === 5) {                                    // photo : vrais nuages découpés
      if (typeof Photos !== 'undefined' && Photos.ok) { Photos.nuage(ctx, x, y, r, teinte, alpha); return; }
      if (alpha !== undefined) ctx.globalAlpha = 1;
    }
    if (st === 1) {                                    // pixel : nuage en BLOCS rétro
      const col = MAT.quant(teinte);
      ctx.fillStyle = col;
      const B = r / 4;
      ctx.fillRect(x, y - B, B * 6, B * 2);
      ctx.fillRect(x + B, y - B * 2.4, B * 3, B * 1.4);
      ctx.fillRect(x + B * 2.2, y - B * 3.2, B * 2, B * 1.2);
      ctx.fillRect(x + B * 4.4, y - B * 1.8, B * 1.6, B * 1.8);
      if (alpha !== undefined) ctx.globalAlpha = 1;
      return;
    }
    if (st === 2 || st === 3) {                        // puffs peints / photo
      const n = st === 3 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const px = x + r * (.18 + i * .3), py = y + (i % 2 ? r * .12 : -r * .06);
        const pr = r * (.5 - i * .07);
        const g = ctx.createRadialGradient(px, py - pr * .2, pr * .1, px, py, pr * 1.25);
        g.addColorStop(0, U.hexA(hshade(teinte, .12), st === 3 ? .8 : .68));
        g.addColorStop(.7, U.hexA(teinte, st === 3 ? .5 : .4));
        g.addColorStop(1, U.hexA(teinte, 0));
        ctx.fillStyle = g;
        ctx.fillRect(px - pr * 1.3, py - pr * 1.3, pr * 2.6, pr * 2.6);
      }
      if (alpha !== undefined) ctx.globalAlpha = 1;
      return;
    }
    if (st === 4) {                                    // nuage gribouillé
      ctx.strokeStyle = '#3E7DD6'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.globalAlpha *= pass ? .55 : 1;
        ctx.beginPath();
        const lx = x + r * .8, ly = y + r * .25;
        for (let k = 0; k <= 14; k++) {
          const a = k / 14 * Math.PI * 1.75 - Math.PI * .92;
          const rr2 = r * (.52 + MAT.bruit(k + pass * 31, x) * .09);
          const px = lx + Math.cos(a) * rr2 * 1.7;
          const py = ly + Math.sin(a) * rr2;
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = alpha !== undefined ? alpha : 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(x + r * .8, y + r * .18, r * .72, r * .34, 0, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    /* cartoon / pixel : le nuage cartoon officiel (pixelisé par le canvas basse rés.) */
    Art.nuage(ctx, x, y, r, teinte, alpha);
  },

  /* ---------- Soleil de dessin d'enfant (coin + rayons + sourire) ---------- */
  soleilEnfant(ctx, x, y, r, s, t) {
    ctx.save();
    ctx.lineCap = 'round';
    const jaune = MAT.crayon('#FFD63E');
    /* rayons de feutre tournants */
    ctx.strokeStyle = jaune; ctx.lineWidth = 6 * s;
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + t * .12;
      const r1 = r * 1.3, r2 = r * (1.62 + (i % 2) * .22);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
      ctx.lineTo(x + Math.cos(a) * r2 + MAT.bruit(i, 3) * 3, y + Math.sin(a) * r2);
      ctx.stroke();
    }
    /* disque tracé deux fois */
    for (let pass = 0; pass < 2; pass++) {
      ctx.globalAlpha = pass ? .5 : 1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = jaune; ctx.fill();
      ctx.strokeStyle = '#E8A24D'; ctx.lineWidth = 5 * s; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    /* visage : deux points + grand sourire */
    ctx.fillStyle = '#3A3450';
    ctx.beginPath(); ctx.arc(x - r * .34, y - r * .18, r * .09, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * .34, y - r * .18, r * .09, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3A3450'; ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.arc(x, y + r * .12, r * .42, .25 * Math.PI * .32, Math.PI * .68); ctx.stroke();
    /* petites joues roses */
    ctx.fillStyle = U.hexA('#F2699C', .5);
    ctx.beginPath(); ctx.arc(x - r * .52, y + r * .16, r * .12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * .52, y + r * .16, r * .12, 0, 7); ctx.fill();
    ctx.restore();
  },

  /* ---------- Textures pré-rendues (une seule fois) ---------- */
  _grain: null,
  grain() {                              // semences sombres (matière réaliste)
    if (this._grain) return this._grain;
    const cv = document.createElement('canvas'); cv.width = cv.height = 96;
    const c = cv.getContext('2d');
    for (let i = 0; i < 340; i++) {
      c.fillStyle = 'rgba(10,14,26,' + (Math.random() * .5 + .2).toFixed(2) + ')';
      c.fillRect(Math.random() * 96, Math.random() * 96, Math.random() * 2.4 + .6, Math.random() * 2.4 + .6);
    }
    this._grain = cv; return cv;
  },
  _grainC: null,
  grainClair() {                          // semences claires (sable éclairé)
    if (this._grainC) return this._grainC;
    const cv = document.createElement('canvas'); cv.width = cv.height = 96;
    const c = cv.getContext('2d');
    for (let i = 0; i < 300; i++) {
      c.fillStyle = 'rgba(255,244,220,' + (Math.random() * .4 + .15).toFixed(2) + ')';
      c.fillRect(Math.random() * 96, Math.random() * 96, Math.random() * 2.2 + .5, Math.random() * 2.2 + .5);
    }
    this._grainC = cv; return cv;
  },
  _grif: null,
  griffonne() {                           // gribouillis de feutre (sol enfant)
    if (this._grif) return this._grif;
    const cv = document.createElement('canvas'); cv.width = cv.height = 160;
    const c = cv.getContext('2d');
    c.strokeStyle = 'rgba(70,50,90,.5)'; c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      c.lineWidth = Math.random() * 2.6 + 1;
      const x = Math.random() * 160, y = Math.random() * 160, L = Math.random() * 26 + 8;
      const a = Math.random() * Math.PI * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.cos(a) * L * .5 + Math.random() * 8 - 4, y + Math.sin(a) * L * .5,
        x + Math.cos(a) * L, y + Math.sin(a) * L + Math.random() * 6 - 3);
      c.stroke();
    }
    this._grif = cv; return cv;
  },
};
