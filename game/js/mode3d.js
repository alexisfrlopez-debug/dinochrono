/* DINOCHRONO v1.5 — MODE 3D pseudo-3D : route en perspective + billboards
   ============================================================================
   Même simulation que le mode classique (vitesse, distance, obstacles des
   10 époques, cycle jour/nuit, anachronismes, records partagés) mais vue
   « de face » : projection perspective maison sur le canvas 2D — aucune
   dépendance, rendu logiciel fluide.
   Contrôles : ESPACE = saut (hauteur variable identique au 2D),
   flèches ←/→ = déplacement latéral, V = caméra 1re / 3e personne.
   Les obstacles des époques sont dessinés par leurs peintres habituels
   (billboards) — aucun dessin à refaire, le style graphique s'applique. */
'use strict';

const M3D = {
  FOCAL: 640,        // focale caméra (unités)
  CAM_H: 250,        // hauteur caméra au-dessus du sol (3e personne)
  CAM_D_3P: 420,     // recul caméra derrière le dino
  CAM_H_1P: 165,     // hauteur d'œil (1re personne)
  CAM_D_1P: 80,      // quasi dans la tête du dino
  TRACK_HW: 300,     // demi-largeur de la piste (unités)
  LARG_DINO: 72,     // demi-largeur du dino (collision latérale)
  HAUT_DINO: 108,    // hauteur du corps du dino (unités)
  LAT_V: 330,        // vitesse latérale (unités/s)
  SPAWN_D: 2800,     // profondeur d'apparition des obstacles
  FOG_D: 2400,       // début du voile de brume
  camX: 0, u: 0, dir: 0, vue: 0,
  /* v1.15.5 : cache des patterns PHOTO ANIMÉ pour les quads projetés
     (murets, piste, terrain) — clé (matière | teinte quantifiée) ; la
     nuit est quantifiée en 8 pas par l'appelant → jeu borné de teintes. */
  _pat3d: new Map(),
  /* v1.15.5 : pattern de tuile BRUTE (non teintée) — la recette du sol
     2D (Photos.sol) : tuile grise + voile translucide de teinte. Elle
     garde son grain même sur les teintes NOIRES (nuit, néon, cyberpunk)
     là où le multiply écraserait tout (tuile 176 × teinte 33/255 → 23 :
     invisible, σ 2.7 mesuré). Cache clé 'RAW|matière'. */
  _patBrut(ctx, matiere, dy) {
    const t = Photos.img['tex_' + matiere];
    if (!t) return null;
    const cle = 'RAW|' + matiere;
    let p = this._pat3d.get(cle);
    if (!p) { p = ctx.createPattern(t, 'repeat'); this._pat3d.set(cle, p); }
    if (p && dy !== undefined && p.setTransform) {
      try { p.setTransform(new DOMMatrix().translate(0, dy)); } catch (e) { }
    }
    return p;
  },
  /* v1.15.5 : REMPLIT LE CHEMIN COURANT du caller (beginPath déjà posé) :
     - teinte claire/moyenne (luma ≥ 96, après relevage) → TEXTURE TEINTÉE
       par multiply (l'authentique « photo animée », validé v1.15.4) ;
     - teinte SOMBRE (luma < 96 — nuits, néon #3A3A5E, cyberpunk #132438)
       → TUILE BRUTE puis VOILE TRANSLUCIDE 0.62 : le grain reste VISIBLE
       (mêmes règles que le sol 2D, qui n'a jamais eu de zones noires
       plates la nuit). */
  _remplitChemin(ctx, coul, matiere, st, dy) {
    if (st !== 5 || typeof Photos === 'undefined' || !Photos.ok
      || !coul || coul[0] !== '#' || coul.length !== 7
      || !Photos.img['tex_' + matiere]) {
      ctx.fillStyle = coul; ctx.fill(); return;
    }
    let tc = coul;
    const rgb = U.hex2rgb(coul);
    let l = .3 * rgb[0] + .59 * rgb[1] + .11 * rgb[2];
    if (l < 96) {
      const k = Math.min(.55, (96 - l) / 200);
      const hx = (v) => Math.round(v + (150 - v) * k).toString(16).padStart(2, '0');
      tc = '#' + hx(rgb[0]) + hx(rgb[1]) + hx(rgb[2]);
      l = .3 * parseInt(tc.slice(1, 3), 16) + .59 * parseInt(tc.slice(3, 5), 16)
        + .11 * parseInt(tc.slice(5, 7), 16);
    }
    if (l >= 96) {
      const t = Photos.texture(tc, matiere);
      if (t) {
        const cle = matiere + '|' + MAT.quant(tc);
        let p = this._pat3d.get(cle);
        if (!p) { p = ctx.createPattern(t, 'repeat'); this._pat3d.set(cle, p); }
        if (p) {
          if (dy !== undefined && p.setTransform) {
            try { p.setTransform(new DOMMatrix().translate(0, dy)); } catch (e) { }
          }
          ctx.fillStyle = p; ctx.fill(); return;
        }
      }
      ctx.fillStyle = coul; ctx.fill();
    } else {
      /* tuile brute + voile léger (recette sol 2D, voile .38) : le grain
         survit à la nuit même sur les tuiles douces (béton σ 13 : un voile
         épais le mangerait) ; l'alternance c1/c2 des murets reste lisible
         par les joints et le dessus clair. */
      const p = this._patBrut(ctx, matiere, dy);
      if (p) { ctx.fillStyle = p; ctx.fill(); }
      ctx.fillStyle = U.hexA(coul, .45);
      ctx.fill();
    }
  },

  reset() {
    this.camX = 0; this.u = 0; this.dir = 0;
    this.vue = U.clamp((Save.data && Save.data.opts && Save.data.opts.vue3d) | 0, 0, 1);
  },

  /* ---------- caméra ---------- */
  camD() { return this.vue ? this.CAM_D_1P : this.CAM_D_3P; },
  camH() {
    const saut = Jeu.dino ? Jeu.dino.alt : 0;
    return (this.vue ? this.CAM_H_1P : this.CAM_H) + saut * (this.vue ? .55 : .3);
  },
  horizon() { return Jeu.H * (this.vue ? .44 : .40); },
  /* échelle d'un billboard à la profondeur d (pixels par unité de référence) */
  pk(d) { return this.FOCAL / Math.max(80, d + this.camD()); },
  /* v1.5.2 — échelle des billboards = pk(d), LE facteur de perspective
     utilisé pour les positions (px par unité monde). Avant : k3 (×s) —
     incohérent avec pk (rapport FOCAL/(camD·s) ≈ 2,3 en 3e pers., 12 en
     1re) : les sprites étaient dessinés trop petits pour la géométrie,
     d'où des obstacles « invisibles » flottant dans un monde trop grand.
     Désormais sprites et positions partagent la MÊME perspective. */
  k3(d) { return this.pk(d); },
  /* projection d'un point monde (x latéral, y altitude, d profondeur) */
  proj(x, y, d) {
    const p = this.pk(d);
    return { x: Jeu.W / 2 + (x - this.camX) * p, y: this.horizon() + (this.camH() - y) * p, p };
  },
  fog(d) { return U.clamp(1 - (d - this.FOG_D) / 900, 0, 1); },
  /* v1.5.2 — échelle VRAIE des obstacles/items : perspective pk + léger
     bonus de lisibilité au loin (×1,22 à l'apparition, annulé sous 300 u)
     — taille exacte au contact, croissance géométrique authentique :
     l'obstacle grandit à mesure qu'il se rapproche. */
  kObst(d) {
    return this.pk(d) * (1 + 0.22 * U.clamp((d - 300) / 2500, 0, 1));
  },
  /* brume atténuée pour les obstacles et items (gameplay : doivent rester
     lisibles bien plus loin que le décor d'ambiance) */
  fogO(d) { return U.clamp(1 - (d - 2500) / 1200, 0, 1); },

  basculerVue() {
    this.vue = 1 - this.vue;
    if (Save.data) { Save.data.opts.vue3d = this.vue; Save.save(); }
    Au.clic();
  },
  touche(dir, enfoncee) { if (enfoncee) this.dir = dir; else if (this.dir === dir) this.dir = 0; },

  /* ---------- saut (physique identique au 2D, en unités monde) ---------- */
  espaceBas() {
    const d = Jeu.dino;
    /* v1.9 : AILES / LICORNE enfin jouables en 3D — ESPACE fait battre
       des ailes : chaque battement donne un coup de vol, la gravité douce
       du vol retombe ; au sol, ESPACE redécolle aussitôt. */
    if (d.vol) {
      d.vy = CFG.VOL_IMPULSION;
      d.battement++; d.monter = true;
      Au.battement();
      const p = this.proj(d.zw, d.alt + 50, 0);
      Jeu.particules.add({
        x: p.x - 20 * Jeu.s, y: p.y - 40 * Jeu.s, vx: -120 * Jeu.s, vy: 60 * Jeu.s,
        vie: .4, tmax: .4, taille: 6 * Jeu.s, couleur: '#FFFFFF', type: 'etoile',
      });
      return;
    }
    d.tampon = CFG.TAMPON;
    if (!d.auSol && d.coyote <= 0) return;
    this.saut();
  },
  saut() {
    const d = Jeu.dino, J = Jeu;
    /* v1.10 code secret SUPER SAUT (idem 2D, en unités monde) */
    d.vy = CFG.SAUT * (CHEATS.saut ? 1.5 : 1); d.auSol = false; d.coyote = 0; d.maintien = 0; d.sq = -0.14;
    Au.saut();
    const p = this.proj(d.zw, 0, 0);
    J.particules.poussiere(p.x, p.y, 6, J.s, '#E8DCC8');
    if (!Save.data.succes.premier_saut) J.succes('premier_saut');
  },

  /* ================= SIMULATION ================= */
  majPartie(dt) {
    const J = Jeu, d = J.dino, s = J.s;
    J.v = J.vitesseCourante();
    const vU = J.v / s;                          // vitesse en unités monde/s
    this.u += vU * dt;
    J.dist += J.v * dt / (CFG.METRE * s);        // les mêmes mètres que le 2D
    J.pts = Math.floor(J.dist) + J.bonusPts;

    if (DBG.bot) this.bot(dt, vU);

    // ----- physique du saut (constantes CFG partagées, en unités) -----
    d.phase += dt * (6 + J.v / (30 * s));
    if (d.vol) {
      /* v1.9 : VOL en 3D (ailes / licorne) — même modèle qu'en 2D :
         gravité douce + plafond ; ESPACE = battement d'ailes. */
      d.vy += CFG.VOL_GRAVITE * dt;
      d.monter = false;
      const plafond = 560;
      if (d.alt > plafond && d.vy < 0) d.vy = 0;
    } else {
      if (d.tampon > 0 && (d.auSol || d.coyote > 0)) { this.saut(); d.tampon = 0; }
      if (d.vy < 0 && d.maintenu && d.maintien < CFG.MAINTIEN_MAX) {
        d.maintien += dt; d.vy += CFG.GRAVITE_MAINTENU * dt;
        if (U.chance(dt * 16)) {
          const p = this.proj(d.zw, d.alt + 40, 0);
          J.particules.add({
            x: p.x + U.rand(-28, 46) * s, y: p.y - U.rand(0, 40) * s,
            vx: U.rand(-30, 50) * s, vy: -U.rand(120, 220) * s,
            vie: .38, tmax: .38, taille: U.rand(4, 7) * s,
            couleur: peauDino().corps, type: 'etoile',
          });
        }
      } else d.vy += CFG.GRAVITE * dt * (CHEATS.lune ? 0.55 : 1);   /* v1.10 : GRAVITÉ LUNAIRE */
      if (d.vy > 0) d.maintenu = false;
    }
    /* NB : vy suit la convention écran (négatif = monte) mais alt est une
       ALTITUDE (positif = haut) → l'axe est inversé à l'intégration */
    d.alt -= d.vy * dt;
    if (d.alt <= 0) {
      if (!d.auSol && d.vy > 400) {
        d.sq = 0.2; Au.atterrissage();
        const p = this.proj(d.zw, 0, 0);
        J.particules.poussiere(p.x, p.y, 8, J.s);
      }
      d.alt = 0; d.vy = 0; d.auSol = true; d.coyote = CFG.COYOTE;
    } else d.auSol = false;
    d.tampon -= dt; d.coyote -= dt;
    d.sq = U.lerp(d.sq, 0, dt * 9);

    // ----- déplacement latéral (flèches ←/→) -----
    const bw = this.TRACK_HW - 70;
    const avant = d.zw;
    d.zw = U.clamp(d.zw + this.dir * this.LAT_V * dt, -bw, bw);
    // caméra : suit le dino (3e pers. avec un léger retard, 1re pers. franche)
    const cible = d.zw * (this.vue ? 1 : .72);
    this.camX += (cible - this.camX) * Math.min(1, dt * (this.vue ? 10 : 6));

    // ----- ambiances & pouvoirs -----
    J.ambiance(dt);
    if (J.pouvoir) {
      if (!CHEATS.infinis) J.pouvoir.t -= dt;   /* v1.10 : POUVOIRS INFINIS */
      if (J.pouvoir.t <= 0) J.finPouvoir();
      if (J.pouvoir && J.pouvoir.type === 'feu') {
        J.prochainFeu -= dt;
        if (J.prochainFeu <= 0) {
          J.prochainFeu = 0.55;
          // en 3D, le souffle pulvérise l'obstacle le plus proche dans la voie
          let cible = null;
          for (const o of J.obstacles) {
            if (o.briser || o.d <= 0 || o.d > 900) continue;
            if (Math.abs(o.zw - d.zw) < o.w / 2 + 40 && (!cible || o.d < cible.d)) cible = o;
          }
          if (cible) J.briserObstacle(cible, J.obstacles.indexOf(cible));
          Au.bouleFeu();
        }
      }
    }

    // ----- apparitions -----
    J.apparitions(dt);

    /* v1.11 : mots cachés (crochet 3D, en unités monde) + boss de fin
       d'époque — cf. secrets.js / boss.js */
    if (typeof Secrets !== 'undefined') Secrets.maj3D(J, dt, vU);
    if (typeof BOSS !== 'undefined') BOSS.maj(J, dt);
    /* v1.12 : gags premium — l'interactif garanti de l'époque + les
       easter eggs tirés (course infinie uniquement, cf. gags.js) */
    if (typeof GAGS !== 'undefined' && GAGS.maj) GAGS.maj(J, dt, vU);

    // ----- obstacles : approche + collisions 3D -----
    for (let i = J.obstacles.length - 1; i >= 0; i--) {
      const o = J.obstacles[i];
      o.d -= vU * dt;
      if (o.altW) o.bobU = Math.sin(J.t * 3 + o.phase) * 10;
      if (o.d + this.camD() < 70) { J.obstacles.splice(i, 1); continue; }
      if (o.briser) continue;
      const demiW = o.w / 2;
      if (o.d < demiW * .6 + 30 && o.d > -(demiW + 12)) {
        if (Math.abs(d.zw - o.zw) < demiW + this.LARG_DINO) {
          const vertical = o.altW
            ? (d.alt + this.HAUT_DINO > o.altW + 10 && d.alt < o.altW + o.h - 10)
            : d.alt < o.h - 14;
          if (vertical) {
            if (J.pouvoir && J.pouvoir.type === 'licorne') {
              const p = this.proj(o.zw, o.altW + o.h / 2, o.d);
              J.particules.etincelle(p.x, p.y, 6, J.s, '#FFD23F');
            } else if (J.pouvoir && J.pouvoir.type === 'cornes' && !o.altW) {
              J.briserObstacle(o, i);
            } else if (J.pouvoir && J.pouvoir.type === 'sablier') {
              J.secousse = Math.max(J.secousse, .3);
              if (!DBG.dieu && !CHEATS.invincible) { J.mort(o); return; }
            } else {
              if (!DBG.dieu && !CHEATS.invincible) { J.mort(o); return; }
            }
          }
        }
      }
    }

    // ----- items -----
    for (let i = J.items.length - 1; i >= 0; i--) {
      const it = J.items[i];
      it.d -= vU * dt; it.t += dt;
      if (it.d < -120) { J.items.splice(i, 1); continue; }
      if (it.d < 70 && it.d > -40
        && Math.abs(d.zw - it.zw) < 64
        && Math.abs(d.alt + 54 - it.altW) < 96) {
        J.donnerPouvoir(it.type);
        J.items.splice(i, 1);
      }
    }

    // ----- portail de fin -----
    /* v1.10 : en course infinie 3D, le PORTAIL DE FIN apparaît après un TOUR
       COMPLET des époques — comme en 2D (cf. Jeu.FIN_DIST) */
    if (!J.portail && !J.original
      && ((J.infini && J.dist >= J.FIN_DIST) || (!J.infini && J.dist >= J.cible))) {
      J.portail = { d: 2600 };
      try { Journal.marqueur('portail de fin apparu (3D) — distance ' + Math.round(J.dist) + ' m, caméra '
        + (this.vue ? '1re personne' : '3e personne')); } catch (e) { }
      Au.portail();
      J.textes.add(T('LE PORTAIL !'), J.W / 2, J.H * .5, J.pal.accent, 46);
    }
    if (J.portail) {
      J.portail.d -= vU * dt;
      if (J.portail.d <= 60) {
        if (J.infini) J.finCourseInfinie(); else J.finNiveau();
        return;
      }
    }

    // ----- succès 3D / nuit / infini / anachronismes (partagés avec le 2D) -----
    if (J.dist >= 800) J.succes('pilote_3d');
    if (cycleOpt() === CYCLES[0] && DBG.nuit === undefined) {
      if (!J.aVuNuit && J.nuit > .85) J.aVuNuit = true;
      else if (J.aVuNuit && J.nuit < .12) { J.aVuNuit = false; J.succes('chauve_souris'); }
    }
    if (J.infini) {
      /* v1.9 : transition PROGRESSIVE d'époque (palette qui interpole,
         murets et grands décors en fondu — cf. Jeu.setEreProgressif) */
      const ei = Math.floor(J.dist / 2600) % ERAS.length;
      if (ei !== J.eraIdx) {
        J.setEreProgressif(ei);
        Au.musique(ei);
        J.nouvelleEpoqueSonore(ei);   /* v1.13 : rugissement + ambiance */
        if (typeof UI !== 'undefined') UI.bandeau(T('ÉPOQUE ') + (ei + 1) + ' : ' + J.era.nom, 2.6);
      }
      if (J.dist >= 3000) J.succes('infini3000');
      if (J.dist > (Save.data.infiniRecord || 0) && Math.floor(J.dist) % 500 === 0) Save.data.infiniRecord = Math.floor(J.dist);
    }
    if (J.anachroQueue.length && J.dist >= J.anachroQueue[0]
      && J.t - (J.dernierBandeau || 0) > 1.4
      && J.era.anachros && J.era.anachros.length) {   /* v1.10 : garde-fou (époque sans anachronismes) */
      J.dernierBandeau = J.t;
      J.anachroQueue.shift();
      const txt = J.era.anachros[J.anachroQueue.length % J.era.anachros.length];
      if (typeof UI !== 'undefined') UI.bandeau(txt, 4.6);
    }

    J.particules.maj(dt);
    J.etiquettes.maj(dt);
    J.tempsSansSauv += dt;
    if (J.tempsSansSauv > 6) { J.tempsSansSauv = 0; Save.save(); }
  },

  /* ---------- apparitions 3D (obstacles latéraux, items en vol) ---------- */
  spawnObstacle() {
    const J = Jeu, era = J.era, n = J.nuit;
    const pNuit = n > .8 ? .78 : n > .55 ? .6 : n > .3 ? .35 : 0;
    const airsJour = era.airs, airsNuit = era.airsNuit || [];
    const solsJour = era.obstacles, solsNuit = era.obstaclesNuit || [];
    const air = U.chance(J.obstacles.length > 2 ? .3 : .22) && airsJour.length;
    let def, alt = null, altW = 0;
    if (air) {
      const nocturne = n > .55 && airsNuit.length > 0 && U.chance(pNuit);
      const liste = nocturne ? airsNuit : airsJour;
      def = U.choice(liste); alt = def.alt;
      altW = alt === 'haut' ? CFG.HAUTEURS_AIR.haut : CFG.HAUTEURS_AIR.bas;
    } else {
      const nocturne = solsNuit.length > 0 && U.chance(pNuit);
      const liste = nocturne ? solsNuit : solsJour;
      def = U.choice(liste);
      if (def.ana && U.chance(.5)) { const autres = liste.filter((o) => !o.ana); if (autres.length) def = U.choice(autres); }
    }
    const o = {
      def, k: def.k, w: def.w, h: def.h, alt, altW,
      d: this.SPAWN_D + U.rand(0, 220),
      zw: U.rand(-1, 1) * (this.TRACK_HW - def.w) * .82,
      phase: Math.random() * 6, bobU: 0, briser: false,
    };
    J.obstacles.push(o);
    if (!J.vus[def.k + (alt || '')]) {
      J.vus[def.k + (alt || '')] = true;
      if (typeof UI !== 'undefined') {
        UI.bandeau(def.nom + (alt === 'haut' ? T(' — arrive de face : passe dessous !') : T(' — ') + def.blague), 3.4);
      }
    }
    J.marquerVu(def, alt);   /* v1.10 : journal de la course (cinématique de fin) */
  },

  spawnItem() {
    const J = Jeu;
    let type;
    const r = Math.random();
    /* v1.9 : en 3D, TOUT le bestiaire des bonus tombe — AILES et LICORNE
       comprises. Elles manquaient depuis la v1.5 (le vol 3D n'était pas
       branché) : ESPACE fait maintenant battre des ailes, et la licorne
       garde ses étincelles + pièces aimantées en 3D comme en 2D. */
    if (r < .5) type = 'piece';
    else if (r < .62) type = 'ailes';
    else if (r < .74) type = 'feu';
    else if (r < .85) type = 'cornes';
    else if (r < .92) type = 'sablier';
    else type = 'licorne';
    const haut = U.chance(.5);
    const it = {
      type,
      d: this.SPAWN_D,
      zw: U.rand(-.8, .8) * this.TRACK_HW * .85,
      altW: haut ? U.rand(200, 300) : U.rand(90, 150),
      t: Math.random() * 6,
    };
    for (const o of J.obstacles) {
      if (Math.abs(o.d - it.d) < 260 && Math.abs(o.zw - it.zw) < 200) return;
    }
    J.items.push(it);
  },

  /* v1.9 — DÉLIRE GRAPHIQUE en 3D aussi : la PALETTE qui change le style */
  spawnPalette() {
    const J = Jeu;
    const it = {
      type: 'palette',
      d: this.SPAWN_D,
      zw: U.rand(-.8, .8) * this.TRACK_HW * .85,
      altW: U.rand(90, 240),
      t: Math.random() * 6,
    };
    for (const o of J.obstacles) {
      if (Math.abs(o.d - it.d) < 260 && Math.abs(o.zw - it.zw) < 200) return;
    }
    J.items.push(it);
  },

  /* ---------- bot de test 3D (esquive + saut) ---------- */
  bot(dt, vU) {
    const J = Jeu, d = J.dino;
    if (J.botAppui > 0) { J.botAppui -= dt; d.maintenu = true; if (J.botAppui <= 0) d.maintenu = false; }
    let danger = null;
    for (const o of J.obstacles) {
      if (o.d < 0 || o.d > 700 || o.briser) continue;
      if (Math.abs(o.zw - d.zw) < o.w / 2 + this.LARG_DINO + 10) {
        if (!danger || o.d < danger.d) danger = o;
      }
    }
    if (danger) {
      this.dir = danger.zw > d.zw ? -1 : 1;   // fuir du côté opposé
      if (!danger.altW && danger.d < 320 && d.auSol) { this.espaceBas(); J.botAppui = .22; }
    } else this.dir = 0;
  },

  /* ---------- v1.6.1 : MURETS latéraux en perspective ----------
     La piste est désormais DÉLIMITÉE du décor par deux murets bas
     (hauteur MURET_H unités) dont le parement alterne par segment →
     repère de défilement. Matériau par époque (DECORS3D.MURETS).
     v1.15.5 : en PHOTO ANIMÉ les faces des murets reçoivent la TEXTURE
     de leur matériau (pierre/bois/métal/béton/cristal — retour client :
     textures manquantes « surtout en mode 3D »), qui COULE vers le
     joueur avec le défilement (dy) ; la nuit est quantifiée en 8 pas
     pour borner les teintes mises en cache. */
  dessineMurets(ctx, pal, nuit) {
    if (typeof DECORS3D === 'undefined') return;
    const st = styleIdx();
    const conf = DECORS3D.MURETS[Jeu.era.id] || DECORS3D.MURETS.prehistoire;
    const H = 44, WW = 26, L2 = 150;      // hauteur / épaisseur / segment (unités)
    const u = this.u;
    const nq = Math.round(nuit * 8) / 8;   /* v1.15.5 : nuit quantifiée → teintes bornées en cache */
    const mixN = (c) => nq > 0 ? hmix(c, '#242C50', .62 * nq) : c;
    const dyTex = (u * 0.45) % 128;        /* v1.15.5 : la texture coule avec le défilement */
    /* v1.9 : pendant une transition d'époque, la MATIÈRE des murets glisse
       de l'ancienne couleur vers la nouvelle (pierre → sable → bois…) */
    let c1 = conf.c1, c2 = conf.c2, cH = conf.haut;
    if (Jeu.trans && Jeu.trans.murets) {
      const k = U.easeInOut(Jeu.transK());
      const anc = Jeu.trans.murets;
      c1 = hmix(anc.c1, c1, k); c2 = hmix(anc.c2, c2, k); cH = hmix(anc.haut, cH, k);
    }
    const c1M = mixN(c1), c2M = mixN(c2), cHM = mixN(cH);
    const kMin = Math.floor((u - L2) / L2), kMax = Math.ceil((u + this.FOG_D + 500) / L2);
    for (let k = kMax; k >= kMin; k--) {                // loin → près
      const d1 = k * L2 - u, d2 = d1 + L2;
      if (d2 <= 0) continue;
      const a = Math.max(0, d1), b = d2;
      const fogA = this.fog((a + b) / 2);
      if (fogA <= .02) continue;
      const coul = (k & 1) ? c1M : c2M;
      for (const cote of [-1, 1]) {
        const xi = cote * this.TRACK_HW, xo = cote * (this.TRACK_HW + WW);
        const p1 = this.proj(xi, 0, a), p2 = this.proj(xi, 0, b);
        const p3 = this.proj(xi, H, b), p4 = this.proj(xi, H, a);
        ctx.globalAlpha = fogA;
        /* face intérieure du muret — v1.15.5 : TEXTURE de la matière
           (teintée par multiply, ou tuile brute + voile la nuit) */
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
        ctx.closePath();
        this._remplitChemin(ctx, coul, conf.mat || 'pierre', st, dyTex);
        /* dessus du muret (visible, caméra plus haute) — texture aussi */
        const q3 = this.proj(xo, H, b), q4 = this.proj(xo, H, a);
        ctx.beginPath();
        ctx.moveTo(p4.x, p4.y); ctx.lineTo(p3.x, p3.y);
        ctx.lineTo(q3.x, q3.y); ctx.lineTo(q4.x, q4.y);
        ctx.closePath();
        this._remplitChemin(ctx, cHM, conf.mat || 'pierre', st, dyTex);
        /* détails de matière — seulement si le segment est assez gros */
        const hpx = Math.abs(p4.y - p1.y);
        if (hpx > 14 && fogA > .25) {
          ctx.strokeStyle = mixN(U.shade(conf.c2, -.28));
          ctx.lineWidth = Math.max(1.5, 2 * Jeu.s);
          if (conf.type === 'pierre' || conf.type === 'bois') {
            /* joints verticaux entre segments + lignes d'assise (pierre) /
               planches verticales (bois) */
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p4.x, p4.y); ctx.stroke();
            if (conf.type === 'pierre') {
              const m1 = this.proj(xi, H * .45, a), m2 = this.proj(xi, H * .45, b);
              ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke();
            } else {
              for (const tt of [.33, .66]) {
                const dm = a + (b - a) * tt;
                const g1 = this.proj(xi, 0, dm), g2 = this.proj(xi, H, dm);
                ctx.beginPath(); ctx.moveTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); ctx.stroke();
              }
            }
          } else if (conf.type === 'metal') {
            /* rivets : deux points au milieu de la face */
            const rm = this.proj(xi, H * .5, (a + b) / 2);
            ctx.fillStyle = mixN(U.shade(conf.haut, -.35));
            ctx.fillRect(rm.x - 2, rm.y - 2, 4, 4);
            const rm2 = this.proj(xi, H * .5, a + (b - a) * .25);
            ctx.fillRect(rm2.x - 2, rm2.y - 2, 4, 4);
          } else if (conf.type === 'barriere') {
            /* bandes de signalisation jaunes un segment sur deux */
            if (!(k & 1)) {
              const s1 = this.proj(xi, H * .42, a), s2 = this.proj(xi, H * .42, b);
              const s3 = this.proj(xi, H * .72, b), s4 = this.proj(xi, H * .72, a);
              ctx.fillStyle = mixN('#E8C93C');
              ctx.beginPath();
              ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y);
              ctx.lineTo(s3.x, s3.y); ctx.lineTo(s4.x, s4.y);
              ctx.closePath(); ctx.fill();
            }
          } else if (conf.type === 'neon' && conf.liseré) {
            /* liseré néon lumineux sur l'arête supérieure intérieure */
            ctx.strokeStyle = conf.liseré;
            ctx.lineWidth = Math.max(2, 2.6 * Jeu.s);
            ctx.beginPath(); ctx.moveTo(p4.x, p4.y); ctx.lineTo(p3.x, p3.y); ctx.stroke();
          } else if (conf.type === 'bonbon') {
            /* rayure « canne de sucre » : bande blanche sur un segment sur deux */
            if (!(k & 1)) {
              const w = (b - a) * .3;
              const s1 = this.proj(xi, 0, a), s2 = this.proj(xi, 0, a + w);
              const s3 = this.proj(xi, H, a + w), s4 = this.proj(xi, H, a);
              ctx.fillStyle = mixN('#FFF0F8');
              ctx.beginPath();
              ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y);
              ctx.lineTo(s3.x, s3.y); ctx.lineTo(s4.x, s4.y);
              ctx.closePath(); ctx.fill();
            }
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  },

  /* ---------- v1.6.1 : GRANDS DÉCORS hors piste (billboards) ----------
     Les silhouettes qu'on voit en FOND dans les modes 2D — volcans,
     pyramides, châteaux, usines, mégatours… — cette fois vus DE FACE et
     posés au-delà des murets, à l'échelle pk(d) : ils GRANDISSENT à mesure
     qu'ils se rapprochent de la caméra, puis s'estompent dans la brume.
     v1.9 : pendant une transition d'époque, les silhouettes de l'ANCIENNE
     époque s'effacent pendant que celles de la nouvelle fondent (deux
     passes en alpha croisé — les sprites pré-rendus restant en cache). */
  dessineGrandsDecors(ctx, pal) {
    if (typeof DECORS3D === 'undefined') return;
    if (Jeu.trans) {
      const k = U.easeInOut(Jeu.transK());
      this.passGrandsDecors(ctx, pal, Jeu.trans.eraIdx, 1 - k);
      this.passGrandsDecors(ctx, pal, Jeu.eraIdx, k);
    } else {
      this.passGrandsDecors(ctx, pal, Jeu.eraIdx, 1);
    }
  },

  passGrandsDecors(ctx, pal, eraIdx, alphaMul) {
    if (alphaMul <= .02) return;
    const J = Jeu, u = this.u;
    const st = styleIdx();
    const nq = Math.round(J.nuit * 12) / 12;   // nuit quantifiée (clé de cache)
    const eraId = (ERAS[eraIdx] || J.era).id;
    const KD = 500;
    const k0 = Math.floor(u / KD), k1 = k0 + Math.ceil((this.FOG_D + 700) / KD);
    for (let k = k1; k >= k0; k--) {                     // loin → près
      for (const cote of [-1, 1]) {
        const hsh = (((k * 2654435761) ^ (eraIdx * 131) ^ (cote > 0 ? 0x9E3779B1 : 0x7BF39A21)) >>> 0);
        if ((hsh % 9) < 1) continue;                      // espacement irrégulier léger
        const ent = DECORS3D.tirer(eraId, hsh >>> 3);
        if (!ent) continue;
        /* v1.6.2 : latéralisation dépendant de la LARGEUR du sprite — un
           grand décor plus large que sa marge latérale recouvrait visuellement
           la piste et les murets (mesas, volcans). L'empreinte au sol du
           billboard reste intégralement AU-DELÀ du muret (26 d'épaisseur),
           avec un souffle plus grand pour les marqueurs de loin. */
        /* (hsh >>> … et pas >> : hsh ≥ 2³¹, un décalage SIGNÉ rend le modulo
           NÉGATIF — c'était la cause racine des décors/« obstacles » posés SUR
           les murets, voire à l'intérieur de la piste !) */
        const marge = ent.g ? 60 + (hsh >>> 8) % 420 : 40 + (hsh >>> 8) % 220;
        const off = this.TRACK_HW + 26 + ent.w / 2 + marge;
        const d = k * KD - u + (hsh >>> 16) % 200;
        if (d < 60 || d > this.FOG_D + 600) continue;
        const p = this.proj(cote * off, 0, d);
        const sc = this.pk(d) * .9;
        const fogA = this.fog(d);
        if (fogA <= .02 || sc <= 0) continue;
        /* v1.6.1 perf : décor pré-rendu (une peinture par style/nuit/époque)
           puis BLIET à l'échelle — indispensable au PHOTO ANIMÉ dont les
           remplissages photo-texturés coûtaient trop cher plein écran ;
           les détails animés (fumées, antenne) restent en direct. */
        const spr = DECORS3D.sprite(ent, st, nq);
        const kk = sc / spr.sc0;
        ctx.save();
        ctx.globalAlpha = fogA * alphaMul;
        ctx.translate(p.x, p.y);
        try {
          const W2 = spr.cv.width, H2 = spr.cv.height;
          ctx.drawImage(spr.cv, -W2 * kk / 2, -(H2 - 12) * kk, W2 * kk, H2 * kk);
          const an = DECORS3D.anim[ent.fn];
          if (an) an(ctx, pal, sc, J.t, fogA);
        } catch (e) {
          if (!Jeu._dessinRate) Jeu._dessinRate = {};
          if (!Jeu._dessinRate[ent.fn]) { Jeu._dessinRate[ent.fn] = (e && e.message) || 'err'; console.error('granddecor ' + ent.fn, e); }
          if (typeof Journal !== 'undefined') Journal.filet('granddecor-' + ent.fn, e);   /* v1.15.8 */
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
  },

  /* ================= RENDU ================= */
  rendu(ctx) {
    const J = Jeu, W = J.W, H = J.H, s = J.s, pal = J.pal, nuit = J.nuit;
    const st = styleIdx();
    const hy = this.horizon();

    ctx.save();
    if (J.secousse > 0) {
      const a = J.secousse * 12 * s;
      ctx.translate(U.rand(-a, a), U.rand(-a, a));
    }

    // ----- ciel (peintre par style, réutilisé du 2D) -----
    StylesArt.ciel(ctx, W, hy + 6, s, pal, st);
    /* étoiles : v1.6.1 PHOTO ANIMÉ — sur le calque NET (renduTextes de
       game.js) : la posterisation 1/3 de l'écran les effaçait */
    if (nuit > .06 && J.era.id !== 'neon' && st !== 5) {
      const n = nuit;
      for (let i = 0; i < 46; i++) {
        const sx = ((i * 823 + 511) % 1000) / 1000 * W;
        const sy = Math.pow(((i * 373 + 89) % 1000) / 1000, 1.6) * hy * .9;
        const tw = .35 + .65 * Math.abs(Math.sin(J.t * (.5 + (i % 5) * .3) + i * 2.1));
        ctx.globalAlpha = n * tw * .9;
        const r = (i % 7 === 0 ? 2.6 : 1.6) * s;
        ctx.fillStyle = i % 11 === 0 ? '#FFE9B8' : '#FFFFFF';
        ctx.fillRect(sx - r / 2, sy - r / 2, r, r);
      }
      ctx.globalAlpha = 1;
    }
    // soleil / lune — mêmes positions relatives que le 2D
    if (J.era.id !== 'neon') {
      const sx = W * .74, sy = H * .17, r = 64 * s;
      if (nuit < .97) {
        ctx.save(); ctx.globalAlpha = 1 - nuit;
        if (st === 4) StylesArt.soleilEnfant(ctx, sx, sy, r * .92, s, J.t);
        else {
          Art.glow(ctx, sx, sy, r * 2.6, pal.soleil, st >= 2 ? .3 : .45);
          /* v1.15.5 : en PHOTO ANIMÉ 3D, le soleil reçoit sa PHOTOSPHÈRE
             (comme le 2D v1.15.4 — fin des astres en aplat en 3D) */
          if (st === 5 && typeof Photos !== 'undefined' && Photos.ok && Photos.img.tex_soleil) {
            ctx.save();
            ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.clip();
            const texS = Photos.texture(pal.soleil, 'soleil');
            if (texS) {
              ctx.translate(sx, sy);
              ctx.rotate(J.t * .015);
              ctx.drawImage(texS, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
            }
            ctx.restore();
            ctx.strokeStyle = U.hexA('#FFE9B0', .85);
            ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.arc(sx, sy, r - 1, 0, Math.PI * 2); ctx.stroke();
          } else {
            Art.circ(ctx, sx, sy, r, pal.soleil, null);
          }
        }
        ctx.restore();
      }
      if (nuit > .03) {
        ctx.save(); ctx.globalAlpha = nuit;
        const mx = W * .3, my = H * .16, mr = 52 * s;
        Art.glow(ctx, mx, my, mr * 2.4, '#DFE8FF', .3);
        /* v1.15.5 : en PHOTO ANIMÉ 3D, la lune reçoit son RÉGOLITHE
             (comme le 2D v1.15.3) */
        if (st === 5 && typeof Photos !== 'undefined' && Photos.ok && Photos.img.tex_lune) {
          ctx.save();
          ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.clip();
          const tex = Photos.texture('#E6ECFC', 'lune');
          if (tex) {
            ctx.translate(mx, my);
            ctx.rotate(J.t * .02);
            ctx.drawImage(tex, -mr * 1.4, -mr * 1.4, mr * 2.8, mr * 2.8);
          }
          ctx.restore();
          ctx.strokeStyle = 'rgba(214,226,252,0.8)';
          ctx.lineWidth = 2 * s;
          ctx.beginPath(); ctx.arc(mx, my, mr - 1, 0, Math.PI * 2); ctx.stroke();
        } else {
          Art.circ(ctx, mx, my, mr, '#E6ECFC', null);
          Art.circ(ctx, mx - mr * .3, my - mr * .2, mr * .22, '#C9D4EE', null);
          Art.circ(ctx, mx + mr * .25, my + mr * .3, mr * .16, '#C9D4EE', null);
        }
        ctx.restore();
      }
    }
    // nuages près de l'horizon (léger parallaxe avec la caméra)
    if (J.era.id !== 'neon' && J.era.id !== 'cyberpunk') {
      const stC = st;
      const teinteJour = J.era.id === 'usines' ? '#E8E0D2' : '#FFFFFF';
      let teinte = nuit > 0 ? hmix(teinteJour, '#3A4570', .72 * nuit) : teinteJour;
      if (stC >= 2) teinte = hmix(teinte, '#C9CFDD', stC === 3 ? .5 : .35);
      const alphaN = (J.era.id === 'usines' ? .5 : .8) * (1 - .3 * nuit);
      for (let i = 0; i < 3; i++) {
        const perio = W + 420 * s;
        const base = ((i * 419 + 233) % 1000) / 1000;
        const cx = ((base * perio) - (this.u * .12 + this.camX * .3) % perio + perio) % perio - 210 * s;
        const cy = hy * (.45 + (i % 2) * .22);
        const r = (40 + (i * 19) % 22) * s;
        StylesArt.nuage(ctx, cx, cy, r, teinte, alphaN, stC);
      }
    }

    // ----- terrain latéral + piste en perspective -----
    const solBas = hshade(pal.sol, -.32), solHaut = hshade(pal.sol, -.16);
    const gTer = ctx.createLinearGradient(0, hy, 0, H);
    gTer.addColorStop(0, solHaut); gTer.addColorStop(1, solBas);
    /* v1.15.5 (retour client : « il manque encore des textures réalistes à
       certains endroits, surtout en mode 3D ») : le TERRAIN de la course 3D
       reçoit la texture du SOL de son époque (herbe/dunes/béton — même
       Photos.SOL_EPOQUES que le 2D), puis le dégradé d'origine par-dessus
       en voile translucide — la teinte garde son modelé, la matière son
       grain. Repli : dégradé pur hors PHOTO ANIMÉ. */
    const matSol = (typeof Photos !== 'undefined' && Photos.ok
      && Photos.SOL_EPOQUES && Photos.SOL_EPOQUES[J.era.id]) || null;
    if (st === 5 && matSol) {
      /* la recette du SOL 2D (Photos.sol) : TUILE BRUTE + voile translucide
         — le grain reste visible sur toute teinte, même nuit profonde */
      const pB = this._patBrut(ctx, Photos.SOL_EPOQUES[J.era.id]);
      if (pB) { ctx.fillStyle = pB; ctx.fillRect(0, hy, W, H - hy); }
      else { ctx.fillStyle = gTer; ctx.fillRect(0, hy, W, H - hy); }
      ctx.fillStyle = gTer; ctx.globalAlpha = .5;
      ctx.fillRect(0, hy, W, H - hy);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = gTer;
      ctx.fillRect(0, hy, W, H - hy);
    }
    // bandes de piste alternées (défilent avec la distance parcourue)
    /* v1.15.6 (retour client : « la texture de la route ne donne pas un
       effet réaliste, il faudrait remettre la texture d'origine ») : la
       PISTE retrouve son rendu D'ORIGINE — bandes alternées en APLAT
       (teintes pal.sol / sol2, comme avant v1.15.5 et comme les autres
       styles) ; la texture d'époque reste sur le TERRAIN autour (demande
       v1.15.5 « textures réalistes surtout en 3D ») et sur les murets,
       mais la route praticable reste lisible et propre. */
    const L = 300, u = this.u;
    const kMin = Math.floor((u - L) / L), kMax = Math.ceil((u + this.FOG_D + 600) / L);
    for (let k = kMin; k <= kMax; k++) {
      const d1 = k * L - u, d2 = d1 + L;
      if (d2 <= 0) continue;
      if (d1 > this.FOG_D + 500) break;
      const a1 = this.proj(-this.TRACK_HW, 0, Math.max(0, d1)), a2 = this.proj(this.TRACK_HW, 0, Math.max(0, d1));
      const b1 = this.proj(-this.TRACK_HW, 0, Math.max(0, d2)), b2 = this.proj(this.TRACK_HW, 0, Math.max(0, d2));
      const coulB = (k & 1) ? hshade(pal.sol, -.07) : pal.sol2;
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y);
      ctx.lineTo(b2.x, b2.y); ctx.lineTo(b1.x, b1.y);
      ctx.closePath();
      ctx.fillStyle = coulB; ctx.fill();
    }
    // ----- v1.8 : BRUME D'HORIZON EN ARRIÈRE-PLAN -----
    /* Dessinée juste après la piste et AVANT murets/décors/obstacles :
     autrefois plaquée en dernier plan sur TOUTE la scène, elle « brouillardait »
    aussi les obstacles proches (bandes de brume en plein écran). Désormais
    elle voile le fond (ciel + piste au loin) et reste DERRIÈRE chaque
    billboard : plus d'effet brouillard au premier plan. */
    {
      const brume = ctx.createLinearGradient(0, hy - 4, 0, hy + 100);
      brume.addColorStop(0, U.hexA(pal.brume, .55));
      brume.addColorStop(1, U.hexA(pal.brume, 0));
      ctx.fillStyle = brume;
      ctx.fillRect(0, hy - 4, W, 104);
    }

    /* ----- v1.6.2 : MURETS + DÉCORS hors piste. Les obstacles-décor au bord
       de piste (sprites de cactus/rochers posés juste derrière les murets :
       on les prenait pour des obstacles de jeu mal placés) sont SUPPRIMÉS :
       désormais les zones de décor ne contiennent QUE les silhouettes des
       fonds 2D (volcans, pyramides, châteaux…), plus denses et plus proches
       des murets — et les obstacles de jeu restent strictement SUR la piste. ----- */
    this.dessineMurets(ctx, pal, nuit);
    this.dessineGrandsDecors(ctx, pal);
    /* v1.10 : GAGS D'ARRIÈRE-PLAN (course infinie uniquement) — mêmes
       silhouettes humoristiques que le 2D, en billboards hors piste */
    if (typeof GAGS !== 'undefined') GAGS.dessine3D(ctx, this);
    /* v1.11 : mots cachés en panneaux de bord de piste + boss de fin
       d'époque en billboard géant — cf. secrets.js / boss.js */
    if (typeof Secrets !== 'undefined') Secrets.dessine3D(ctx, this);
    if (typeof BOSS !== 'undefined') BOSS.dessine(ctx, J);

    // ----- obstacles (billboards, tri par profondeur descendante) -----
    /* v1.5.2 : ceux qui ONT DÉPASSÉ le dino (d<0, entre caméra et dino)
       se dessinent APRÈS lui — l'ordre des plans suit la vraie profondeur. */
    const visibles = J.obstacles.filter((o) => o.d < this.FOG_D + 600 && o.d + this.camD() >= 70);
    visibles.sort((a, b) => b.d - a.d);
    const dessinerObst = (o) => {
      const A = o.altW ? o.altW + (o.bobU || 0) : 0;
      const p = this.proj(o.zw, A, o.d);
      const sc = this.kObst(o.d);
      const fogA = this.fogO(o.d);
      if (fogA <= 0.02) return;
      /* v1.5.2 : ombre au sol — ancre le billboard sur la piste et sert de
         repère de taille qui grandit lui aussi avec l'approche.
         v1.15.6 (retour client : « supprimer les textures d'ombre sous les
         obstacles, elles ne matchent pas avec celles du sol où les ombres
         sont projetées ») : en PHOTO ANIMÉ la tache plate disparaît —
         sur la piste remise en aplat elle tranchait d'autant ; les autres
         styles gardent leur ancrage (le sol y est aussi en aplat). */
      if (st !== 5) {
        const pg = this.proj(o.zw, 0, o.d);
        ctx.save();
        ctx.globalAlpha = fogA * (o.altW ? .35 : .62);
        Art.ell(ctx, pg.x, pg.y + 4 * this.pk(o.d), o.w * sc * (o.altW ? .45 : .62), o.w * sc * (o.altW ? .13 : .18), 'rgba(8,10,26,.6)', null);
        ctx.restore();
      }
      const fn = (EraArt.dessineFace && EraArt.dessineFace[o.k]) || EraArt.dessine[o.k];
      /* v1.6 PHOTO ANIMÉ : obstacles photo en billboards aussi */
      const photo = (st === 5 && typeof Photos !== 'undefined' && Photos.ok) ? Photos.obst(o.k, true) : null;
      ctx.save();
      ctx.globalAlpha = fogA;
      ctx.translate(p.x, p.y);
      if (st === 4) {   // dessin d'enfant : ça bouge comme un dessin animé
        ctx.rotate(MAT.bruit(o.d | 0, o.zw | 0) * .028);
      }
      try {
        if (photo) Photos.boite(ctx, photo.im, o.w, o.h, sc, photo);
        else if (fn) fn(ctx, o.def, pal, sc, J.t);
        else Art.rr(ctx, -o.w * sc / 2, -o.h * sc, o.w * sc, o.h * sc, 8 * sc, pal.accent, '#241D33', 3 * sc);
      } catch (e) {
        if (!Jeu._dessinRate) Jeu._dessinRate = {};
        if (!Jeu._dessinRate[o.k]) { Jeu._dessinRate[o.k] = (e && e.message) || 'err'; console.error('obst3d ' + o.k, e); }
        /* v1.15.8 : le filet existe toujours — et l'incident est AUSSI consigné
           dans le journal (journal.js) : un peintre qui lâche n'est plus muet. */
        if (typeof Journal !== 'undefined') Journal.filet('obst3d-' + o.k, e);
        Art.rr(ctx, -o.w * sc / 2, -o.h * sc, o.w * sc, o.h * sc, 8 * sc, pal.accent, '#241D33', 3 * sc);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    };
    for (const o of visibles) if (o.d >= 0) dessinerObst(o);

    // ----- portail -----
    /* v1.15.8 : le portail avait le SEUL tracé 3D sans filet — tout incident
       dans Portail.draw (matière MAGIE du style PHOTO ANIMÉ, motif, teinte)
       tuait la boucle au moment même du franchissement, sans trace. Le
       filet saute le sprite, consigne l'incident (journal.js) et la course
       continue jusqu'à la carte. */
    if (J.portail) {
      const dP = J.portail.d;
      const p = this.proj(0, 0, dP);
      const fogA = this.fogO(dP);
      if (fogA > 0.02) {
        ctx.save(); ctx.globalAlpha = fogA;
        try { Portail.draw(ctx, p.x, p.y, this.kObst(dP) * 1.4, J.era, J.t); }
        catch (e) { if (typeof Journal !== 'undefined') Journal.filet('portail3d', e); else console.error('portail3d', e); }
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }

    // ----- items bonus -----
    for (const it of J.items) {
      if (it.d > this.FOG_D + 300) continue;
      const p = this.proj(it.zw, it.altW, it.d);
      const fogA = this.fogO(it.d);
      if (fogA <= 0.02) continue;
      ctx.save(); ctx.globalAlpha = fogA;
      ctx.translate(p.x, p.y);
      /* v1.15.8 : filet sur les bonus (matières du PHOTO ANIMÉ comprises) */
      try { ItemsArt.bulle(ctx, it.type, this.kObst(it.d), it.t); }
      catch (e) { if (typeof Journal !== 'undefined') Journal.filet('item3d-' + it.type, e); else console.error('item3d', e); }
      ctx.restore(); ctx.globalAlpha = 1;
    }

    // ----- dino -----
    const d = J.dino;
    if (!this.vue) {
      /* 3e personne : billboard du dino (peau par style, nuit, inclinaison) */
      const p = this.proj(d.zw, d.alt, 0);
      let peau = (J.pouvoir && J.pouvoir.type === 'licorne') ? PAL_LICORNE : peauDino();
      if (st === 1) {
        peau = teinterPeau(peau, (v) => MAT.quant(hpop(v, .1, 1.02)));
        peau = Object.assign({}, peau, { contour: MAT.quant(peau.contour) });
      } else if (st === 2 || st === 3) {
        const lum = st === 3 ? .82 : .84, desat = st === 3 ? .26 : .26;
        peau = teinterPeau(peau, (v) => hdesat(hshade(v, lum - 1), desat));
        peau = teinterPeau(peau, (v) => hmix(v, '#9A8A6E', st === 3 ? .07 : .13));
      } else if (st === 4) {
        peau = teinterPeau(peau, (v) => MAT.crayon(v));
        peau = Object.assign({}, peau, { contour: MAT.crayon(peau.contour) });
      }
      if (nuit > .03) peau = teinterPeau(peau, (v) => hmix(v, '#2A3468', .4 * nuit));
      // ombre de contact au sol (styles réalistes) — à l'échelle de la perspective
      if (st >= 2) {
        const pg = this.proj(d.zw, 0, 0);
        const k0 = this.pk(0);
        Art.ell(ctx, pg.x, pg.y + 3 * k0, 44 * k0, 9 * k0, 'rgba(8,10,26,' + (st === 3 ? .32 : .22) + ')', null);
      }
      const incline = -this.dir * 0.1 - (d.zw - this.camX) * 0.0009;
      ctx.save();
      ctx.translate(p.x, p.y);
      /* v1.11 CODES DÉCO — dino géant / minus en 3D aussi : le dessin seul,
       la boîte de collision reste honnête */
      if (CHEATS.geant) ctx.scale(1.35, 1.35);
      else if (CHEATS.minus) ctx.scale(.72, .72);
      /* v1.6.1 PHOTO ANIMÉ : l'acteur filmé vu DE DOS en 3D ; v1.13 : la
         MARIONNETTE de l'espèce avec ses POUVOIRS visibles (ailes, cornes,
         licorne) qui manquaient en photo 3D — et PLUS d'inclinaison :
         l'acteur garde son cap, droit, au saut comme au vol (retour client). */
      /* v1.15.8 : filet sur l'acteur (photos par espèce, marionnettes) —
         le dino doit TOUJOURS être dessiné : en cas d'incident, le repli est
         le dessin vectoriel de dos. */
      try {
      if (st === 5 && typeof Photos !== 'undefined' && Photos.ok) {
        Photos.dinoDessineDos(ctx, this.pk(0) * 1.12, {
          t: J.t, auSol: d.auSol, phase: d.phase, squash: d.sq,
          monter: d.monter, feu: J.pouvoir && J.pouvoir.type === 'feu',
          mort: d.mort, skin: peau,
          forme: J.pouvoir && J.pouvoir.type === 'licorne' ? 'licorne' : 'dino',
          ailes: J.pouvoir && J.pouvoir.type === 'ailes',
          cornes: J.pouvoir && J.pouvoir.type === 'cornes',
        });
      } else {
      /* v1.5.2 — vue DE DOS + échelle de perspective vraie (pk(0)) : le
         dino est à la taille que la géométrie impose (≈ FOCAL/camD px/u). */
      Char.drawDos(ctx, this.pk(0), {
        t: J.t, forme: J.pouvoir && J.pouvoir.type === 'licorne' ? 'licorne' : 'dino',
        skin: peau, auSol: d.auSol, phase: d.phase, squash: d.sq,
        maintenu: d.maintenu, battement: d.battement, monter: d.monter,
        ailes: J.pouvoir && J.pouvoir.type === 'ailes',
        cornes: J.pouvoir && J.pouvoir.type === 'cornes',
        feu: J.pouvoir && J.pouvoir.type === 'feu',
        bouche: J.pouvoir && J.pouvoir.type === 'feu',
        chapeau: CHEATS.chapeau,   /* v1.11 : code déco — le melon suit en 3D */
        mort: d.mort, style: st, incline,
      });
      }
      } catch (e) {
        if (typeof Journal !== 'undefined') Journal.filet('dino3d', e); else console.error('dino3d', e);
        try { Char.drawDos(ctx, this.pk(0), { t: J.t, skin: peauDino(), auSol: d.auSol, phase: d.phase, style: st }); } catch (e2) { }
      }
      ctx.restore();
      /* v1.12 — GAG INTERACTIF de l'époque : par-dessus le dino,
         ancré sur sa projection (course infinie, cf. gags.js) */
      if (typeof GAGS !== 'undefined' && GAGS.dessineInteractif) GAGS.dessineInteractif(ctx, J);
    } else {
      /* 1re personne : museau du dino en bas de l'écran + pattes qui pompongent */
      const bob = Math.sin(d.phase) * 8 * s;
      const P = peauDino();
      ctx.save();
      ctx.translate(W / 2, H);
      ctx.globalAlpha = .96;
      /* v1.15.5 : le museau reçoit la matière CUIR (peau) en PHOTO ANIMÉ
         — il sortait du repli « mur de pierre » (retour client : textures
         manquantes en 3D). */
      Art.matiere('cuir');
      // museau vu de l'intérieur
      Art.rr(ctx, -150 * s, -120 * s + bob * .3, 300 * s, 110 * s, 46 * s, P.corps, P.contour, 4 * s);
      Art.matiere(null);
      // narines
      Art.ell(ctx, -46 * s, -78 * s + bob * .3, 16 * s, 20 * s, '#2A1E2E', null);
      Art.ell(ctx, 46 * s, -78 * s + bob * .3, 16 * s, 20 * s, '#2A1E2E', null);
      // petites pattes qui courent en bas
      ctx.globalAlpha = .85;
      for (const cote of [-1, 1]) {
        const ph = d.phase + (cote > 0 ? Math.PI : 0);
        const lv = Math.max(0, -Math.cos(ph)) * 26 * s;
        ctx.save();
        ctx.translate(cote * 120 * s, -14 * s);
        ctx.rotate(cote * (Math.sin(ph) * .3 - .2));
        Art.rr(ctx, -16 * s, -30 * s - lv, 34 * s, 32 * s + lv, 12 * s, P.corps2, P.contour, 3 * s);
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /* v1.5.2 : obstacles qui viennent de DÉPASSER le dino (d<0) — plus
       proches que lui, ils se dessinent par-dessus (vraie profondeur),
       en géant qui « passe devant la caméra » : l'effet whoosh. */
    for (const o of visibles) if (o.d < 0) dessinerObst(o);

    // ----- particules (écran) — v1.6.1 : textes/étiquettes dessinés HORS
    // post-traitement (calque net de main.js) : lisibles dans tous styles,
    // surtout PHOTO ANIMÉ (posterisation + scanlines ne les mangent plus) -----
    J.particules.dessine(ctx, s);

    ctx.restore();  // fin secousse

    // ----- voile nuit + flash (effets plein écran, par-dessus la scène) -----
    if (nuit > .05) {
      /* v1.6.1 : voile nocturne renforcé en PHOTO ANIMÉ (le ciel photo
         clair sinon masquait la différence jour/nuit) */
      const av = (st === 5 ? .30 : .12) * nuit;
      ctx.fillStyle = 'rgba(16,22,58,' + av.toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (J.flashEre > 0) {
      ctx.fillStyle = U.hexA('#FFFFFF', J.flashEre * .8);
      ctx.fillRect(0, 0, W, H);
    }
  },
};
