/* DINOCHRONO v1.11 — BOSS DE FIN D'ÉPOQUE (course infinie)
   ==========================================================================
   À la FIN de chaque époque traversée en course infinie (260 m avant la
   frontière), un GARDIEN se dresse dans le lointain : une version GÉANTE
   d'un obstacle que le joueur a DÉJÀ rencontré dans l'époque — piochée
   dans le journal Jeu.vusList (c'est bien le moins qu'il puisse faire).
   Couronné, il garde la frontière et PARADE (au sens « réplique ») :
   ses moqueries sont PERSONNALISÉES par le journal — il cite les
   obstacles croisés, il connaît leur nombre, il a « causé » avec eux.
   Lui survivre (franchir la frontière) : bonus +75, pluie d'étincelles,
   succès « Gardien d'époque ». Le boss ne touche jamais le dino : c'est
   un spectacle de fond, pas un mur — le mur, c'est son métier.

   Crochets : Jeu.majPartie (2D) et M3D.majPartie (3D) → BOSS.maj(J, dt) ;
   Jeu.renduMonde (2D) et M3D.rendu (3D) → BOSS.dessine(ctx, J). */

'use strict';

/* réplique d'époque (une par tableau — le gardien a du répertoire) */
const BOSS_LINES = {
  prehistoire: 'La météorite attendra son tour : c\'est MOI qui te garde la sortie.',
  egypte: 'Les pharaons me paient en blé. J\'aurais préféré tes pièces.',
  rome: 'ARENA DELICTA ! Le lion arbitre. Moi, je gagne.',
  moyenage: 'Armé chevalier par tout le royaume pour TE bloquer. Vale !',
  farwest: 'THIS ERA AIN\'T BIG ENOUGH for the two of us, dino.',
  usines: 'Le syndicat a voté : c\'est moi le chef d\'équipe, aujourd\'hui.',
  neon: 'High score ou hors-jeu — choisis ton camp, champion.',
  ville: 'Circulez, y a rien à voir. Sauf MOI, évidemment.',
  cyberpunk: 'Ton périphérique m\'appartient. Ta course aussi, accessoirement.',
  magique: 'Un sort d\'immunité ? Personne ne me l\'a enseigné. Dommage pour toi.',
};
const BOSS_LINE_BASE = 'Reviens avec un meilleur saut, on refera connaissance.';

const BOSS = {
  actif: null,       /* {eraIdx, def, t, fait} — le gardien en poste */
  _faits: {},        /* eraIdx déjà gardés dans CE run (une seule visite) */

  reset() { this.actif = null; this._faits = {}; if (typeof TTS !== 'undefined' && TTS.stop) TTS.stop(); },   /* v1.14 : le gardien parti, sa voix se tait */

  _gating(J) {
    return J.infini && !J.original && J.etat === 'joue'
      && J.era && J.era.id !== 'original';
  },

  /* ---------- simulation (2D et 3D partagent : tout est en distance) ---------- */
  maj(J, dt) {
    if (!this._gating(J)) return;
    const eraIdx = Math.floor(J.dist / 2600) % ERAS.length;
    const finEre = (Math.floor(J.dist / 2600) + 1) * 2600;

    /* déjà en poste ? il reste jusqu'au changement d'époque (survie) */
    if (this.actif) {
      this.actif.t += dt;
      /* le gardien est dépassé : l'époque a tourné → SURVIE + prime */
      if (eraIdx !== this.actif.eraIdx || J.dist > J.FIN_DIST) {
        this._recompense(J);
        this.actif = null;
      }
      return;
    }

    /* prise de poste : 260 m avant la frontière, une seule fois par run */
    const reste = finEre - J.dist;
    if (reste <= 260 && reste > 24 && !this._faits[eraIdx]
      && J.dist < J.FIN_DIST - 200) {
      this._faits[eraIdx] = true;
      /* le corps du gardien : un obstacle RENCONTRÉ, grossi (journal vusList —
         s'il est vide (impossible), le premier obstacle de l'époque) */
      const vus = J.vusList[eraIdx] || [];
      const def = (vus.length ? vus[vus.length - 1].def : (J.era.obstacles || [])[0]);
      if (def) {
        this.actif = { eraIdx, def, t: 0, fait: false };
        BOSS._dbgPoste = (BOSS._dbgPoste || 0) + 1;   /* sonde de test */
        try { Au.impact(); Au.rugissement(); } catch (e) { }   /* v1.13 : le gardien annonce la couleur */
        J.secousse = Math.max(J.secousse, .45);
        const txt = T('LE GARDIEN DE L\'ÉPOQUE SE DRESSE !');
        J.textes.add(txt, J.W / 2, J.gy - 320 * J.s, '#FF9BB0', 38);
      }
    }
  },

  /* survie du gardien : prime + succès (jamais sous triche — la grande classe) */
  _recompense(J) {
    if (!CHEATS.triche()) {
      J.bonusPts += 75;
      J.succes('boss');
      const p = J.mode3d && typeof M3D !== 'undefined' ? M3D.proj(J.dino.zw, J.dino.alt + 80, 0) : null;
      J.particules.etincelle(p ? p.x : J.dino.x, p ? p.y : J.dino.y - 80 * J.s, 16, J.s, '#FFD23F');
      J.textes.add('+75', p ? p.x + 40 * J.s : J.dino.x + 60 * J.s, (p ? p.y : J.dino.y - 150 * J.s), '#FFD23F', 34);
    }
    BOSS._dbgSurvécu = (BOSS._dbgSurvécu || 0) + 1;   /* sonde de test */
    if (typeof TTS !== 'undefined' && TTS.stop) TTS.stop();   /* v1.14 : frontière franchie — le discours s'achève */
  },

  /* ---------- les PARADES (répliques) : personnalisées par vusList ----------
     Le gardien cite les obstacles croisés, leur nombre, et sort sa
     réplique d'époque. Rotation lente (une réplique toutes les ~2,4 s).
     Les citations sont COURTES (deux noms max) : la bulle doit rester
     lisible d'un coup d'œil, même sur un petit écran.
     v1.14 (retour client) : chaque entrée porte AUSSI sa séquence de
     clips dictés (tts:) — fragments pré-cuits par scripts/tts_generer.py,
     assemblés pour coller au texte peint ; le profil gardien est Tom
     posé, lent, autoritaire (réglage cuit, cf. assets/tts/tts_manifest.js). */
  _ttsCausee(eraIdx, deux) {
    const cles = ['f_causee'];
    deux.forEach((e, i) => {
      const v = (typeof TTS !== 'undefined' && TTS._voixDe) ? TTS._voixDe(eraIdx, e.def) : null;
      if (v) {
        if (i) cles.push('f_et');
        cles.push(v.nomg);
      }
    });
    cles.push('f_raconte');
    return cles;
  },
  _parades(J) {
    const a = this.actif;
    const vus = (J.vusList && J.vusList[a.eraIdx]) || [];
    const lst = [];
    if (vus.length >= 2) {
      const noms = vus.slice(-2).map((e) => e.def.nom);
      lst.push({
        txt: '« J\'ai causé avec ' + noms.join(' et ') + ' : ils m\'ont tout raconté. »',
        tts: BOSS._ttsCausee(a.eraIdx, vus.slice(-2)),
      });
      /* le compteur : nombres 2-99 pré-cuits au profil gardien */
      const n = vus.length;
      lst.push({
        txt: '« ' + n + ' croisés dans cette époque, et tu t\'effondres devant MOI ? »',
        tts: (n >= 2 && n <= 99) ? ['num_' + n, 'f_croises'] : null,
      });
    } else if (vus.length === 1) {
      const v0 = (typeof TTS !== 'undefined' && TTS._voixDe) ? TTS._voixDe(a.eraIdx, vus[0].def) : null;
      lst.push({
        txt: '« ' + vus[0].def.nom + ' m\'a décrit ta technique. C\'est court. »',
        tts: v0 ? [v0.nomg, 'f_decrit'] : null,
      });
    }
    const ligne = BOSS_LINES[J.era.id];
    lst.push({
      txt: '« ' + (ligne || BOSS_LINE_BASE) + ' »',
      tts: [ligne ? 'boss_' + J.era.id : 'boss_base'],
    });
    return lst;
  },

  /* ---------- rendu : 2D (fond géant) et 3D (billboard qui approche) ---------- */
  dessine(ctx, J) {
    const a = this.actif;
    if (!a) return;
    const st = styleIdx();
    const pal = J.pal;
    const era = ERAS[a.eraIdx];
    const reste = Math.max(0, (Math.floor(J.dist / 2600) + 1) * 2600 - J.dist);
    const prog = U.clamp(1 - reste / 260, 0, 1);   /* 0 = prise de poste, 1 = frontière */
    const entree = U.back(U.clamp(a.t / .8, 0, 1));

    if (J.mode3d && typeof M3D !== 'undefined') {
      /* ---- 3D : le gardien se tient SUR la frontière, on fonce sur lui ---- */
      BOSS._dbg3d = (BOSS._dbg3d || 0) + 1;   /* sonde de test */
      const m3d = M3D;
      const d = Math.max(220, reste * 10);   /* 1 m = 10 u monde */
      if (d > m3d.FOG_D + 200) return;
      const fogA = m3d.fogO(d);
      if (fogA <= .03) return;
      const off = m3d.TRACK_HW + 60;
      const p = m3d.proj(off, 0, d);
      const sc = m3d.kObst(d) * 2.1 * entree;
      const fn = (EraArt.dessineFace && EraArt.dessineFace[a.def.k]) || EraArt.dessine[a.def.k];
      ctx.save();
      ctx.globalAlpha = fogA;
      ctx.translate(p.x, p.y);
      ctx.scale(2.1 * entree, 2.1 * entree);
      try {
        if (fn) fn(ctx, a.def, pal, m3d.kObst(d), J.t);
        else Art.rr(ctx, -a.def.w * m3d.kObst(d) / 2, -a.def.h * m3d.kObst(d), a.def.w * m3d.kObst(d), a.def.h * m3d.kObst(d), 8 * m3d.kObst(d), pal.accent, '#241D33', 3 * m3d.kObst(d));
      } catch (e) { }
      ctx.restore();
      ctx.globalAlpha = 1;
      /* la couronne, même en 3D : c'est le boss quand même */
      const cy = p.y - a.def.h * m3d.kObst(d) * 2.1 * entree - 10 * J.s;
      BOSS._couronne(ctx, p.x, cy, J.s * m3d.kObst(d) * 2);
      BOSS._bubbles(ctx, J, era, a, st, p.x - 30 * J.s, cy - 12 * J.s, fogA);
      return;
    }

    /* ---- 2D : géant du lointain, à droite, il approche en grossissant ---- */
    BOSS._dbg2d = (BOSS._dbg2d || 0) + 1;   /* sonde de test */
    const s = J.s;
    const bx = J.W * (0.88 - 0.22 * prog);
    const by = J.gy;   /* v1.13.2 : le gardien A LES PIEDS SUR L'HORIZON (avant : gy − 140 — il flottait) : géant planté au fond de la piste, la bande de sol repeinte après lui masque ses talons (retour client : plus de personnage suspendu) */
    const grossit = (1.9 + prog * .8) * entree;
    const bob = Math.sin(J.t * 2.4) * 6 * s;
    const fn = EraArt.dessine[a.def.k];
    ctx.save();
    ctx.globalAlpha = .96;
    ctx.translate(bx, by + bob);
    ctx.scale(grossit, grossit);
    try {
      if (fn) {
        if (EraArt.profilDroite && EraArt.profilDroite.has(a.def.k)) ctx.scale(-1, 1);
        fn(ctx, a.def, pal, s, J.t);
      } else Art.rr(ctx, -a.def.w * s / 2, -a.def.h * s, a.def.w * s, a.def.h * s, 8 * s, pal.accent, '#241D33', 3 * s);
    } catch (e) { /* le gardien ne casse jamais la boucle de rendu */ }
    ctx.restore();
    ctx.globalAlpha = 1;
    /* la couronne (c'est le boss quand même) */
    const cy = by - a.def.h * s * grossit - 14 * s + bob;
    BOSS._couronne(ctx, bx, cy, s);
    /* bulle : le gardien PARADE (journal vusList à l'appui) */
    BOSS._bubbles(ctx, J, era, a, st, bx - 30 * s, cy - 12 * s, 1);
  },

  _couronne(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(Jeu.t * 2) * .06);
    ctx.fillStyle = '#FFD23F';
    ctx.strokeStyle = '#B8860B'; ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.moveTo(-22 * s, 0);
    ctx.lineTo(-22 * s, -16 * s); ctx.lineTo(-11 * s, -5 * s);
    ctx.lineTo(0, -20 * s); ctx.lineTo(11 * s, -5 * s);
    ctx.lineTo(22 * s, -16 * s); ctx.lineTo(22 * s, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  },

  _bubbles(ctx, J, era, a, st, x, y, alpha) {
    const s = J.s;
    const parades = BOSS._parades(J);
    const idx = Math.floor(a.t / 2.4) % parades.length;
    const txt = parades[idx].txt;
    /* v1.14 (retour client) : chaque réplique affichée est DICTÉE une
       seule fois (sa voix finit sa phrase — la rotation de 2,4 s ne la
       coupe pas), séquence pré-cuite par l'entrée de parade. */
    if (a.ditIdx !== idx) {
      a.ditIdx = idx;
      if (!a.dits) a.dits = {};
      if (!a.dits[idx] && parades[idx].tts && typeof TTS !== 'undefined' && TTS.ditBoss)
        try { TTS.ditBoss(parades[idx].tts); } catch (e) { }
      a.dits[idx] = true;
    }
    const bw = Math.min(560 * s, J.W * .52);
    const bh = 108 * s;
    const bx = U.clamp(x - bw / 2, 10 * s, J.W - bw - 10 * s);
    const by = U.clamp(y - bh - 10 * s, 96 * s, J.H * .62);
    ctx.save();
    ctx.globalAlpha = alpha;
    /* v1.13.5 (retour client) : cartouche « interface » EN DIRECT — en PHOTO
       ANIMÉ l'ancien Art.rr passait par MAT.shape : le bleu nuit devenait
       TEXTURE DE PIERRE teintée + modelé (4 061 px pierre, 0 px pur). La
       boîte du gardien est une INTERFACE, pas un rocher : cartouche et
       queue peints SANS matériau (recette parade v1.13.4) — bleu nuit uni
       0,92 + liseré rose + ombre portée douce, identiques dans les 6
       styles ; POLICE AGRANDIE au régime lisible de la parade (17 → 21 px,
       boîte 96 → 108·s, interlignes à l'échelle). */
    Art.rrp(ctx, bx, by, bw, bh, 14 * s);
    ctx.save();
    ctx.shadowColor = 'rgba(12,8,24,0.45)';
    ctx.shadowBlur = 10 * s;
    ctx.shadowOffsetY = 4 * s;
    ctx.fillStyle = 'rgba(20,14,38,0.92)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#FF9BB0';
    ctx.lineWidth = 3 * s;
    ctx.lineJoin = 'round';
    ctx.stroke();
    Art.txt(ctx, T('LE GARDIEN : ') + a.def.nom, bx + 16 * s, by + 24 * s,
      { police: F_LOGO, size: 20, fill: '#FFD23F', align: 'left', s });
    /* sa réplique (2 lignes si besoin) */
    ctx.font = `700 ${21 * s}px ${F_UI}`;
    const mots = txt.split(' ');
    let l1 = '', l2 = '';
    for (const m2 of mots) {
      const test = (l1 + ' ' + m2).trim();
      if (ctx.measureText(test).width < bw - 32 * s) l1 = test;
      else l2 = (l2 + ' ' + m2).trim();
    }
    Art.txt(ctx, l1, bx + 16 * s, by + 56 * s, { police: F_UI, gras: true, size: 21, fill: '#FFF6E3', align: 'left', s });
    if (l2) Art.txt(ctx, l2, bx + 16 * s, by + 82 * s, { police: F_UI, gras: true, size: 21, fill: '#FFF6E3', align: 'left', s });
    /* la petite pointe de la bulle vers le gardien (peinte en direct :
       couture invisible, le remplissage recouvre le liseré du bas) */
    const qy = by + bh;
    ctx.beginPath();
    ctx.moveTo(bx + bw * .5 - 10 * s, qy);
    ctx.lineTo(bx + bw * .5 + 10 * s, qy);
    ctx.lineTo(bx + bw * .5, qy + 14 * s);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20,14,38,0.92)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx + bw * .5 - 10 * s, qy);
    ctx.lineTo(bx + bw * .5, qy + 14 * s);
    ctx.lineTo(bx + bw * .5 + 10 * s, qy);
    ctx.strokeStyle = '#FF9BB0';
    ctx.lineWidth = 3 * s;
    ctx.stroke();
    ctx.restore();
  },
};
