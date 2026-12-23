/* DINOCHRONO v1.11 — MOTS CACHÉS & CODES BONUS (course infinie)
   ==========================================================================
   Des mots sont PEINTS dans les décors du lointain (un petit panneau de
   bois cloué, l'écriture un peu passée) : « GRRR » en préhistoire,
   « SPHINX » en Égypte, « CHAT » au Far West… Les voir passer pendant la
   course les marque TROUVÉS : le mot déverrouille son CODE BONUS dans le
   menu caché « cheat » (les codes DÉCO : grosse tête, lunettes, chapeau
   melon, dino géant/minus, boîte de nuit). Ça récompense l'exploration :
   les mots sont discrets, sans fanfare d'apparition — il faut REGARDER
   le lointain pour les attraper.

   RÈGLES :
   • course infinie uniquement (c'est là qu'on traverse les époques) ;
   • un mot par époque, tiré du tableau MOTS ci-dessous ;
   • trouvé = le panneau dépasse le dino (il était sous ses yeux) ;
   • la trouvaille est SAUVEGARDÉE (Save.data.mots) — définitive ;
   • les codes débloqués sont purement COSMÉTIQUES : ils ne figurent
     pas dans CHEATS.triche() — records et succès restent valides. */

'use strict';

const MOTS = [
  { ere: 'prehistoire', mot: 'GRRR',   code: 'tete' },
  { ere: 'egypte',      mot: 'SPHINX', code: 'lunettes' },
  { ere: 'farwest',     mot: 'CHAT',   code: 'chapeau' },
  { ere: 'moyenage',    mot: 'DRAGON', code: 'geant' },
  { ere: 'usines',      mot: 'ROBOT',  code: 'minus' },
  { ere: 'neon',        mot: 'BOUM',   code: 'disco' },
];

const Secrets = {
  motActif: null,     /* {ereIdx, mot, code, x, d} — panneau actuellement posé */
  prochain: 0,        /* distance (m) de la prochaine pose */

  reset(J) {
    this.motActif = null;
    this.prochain = (J && J.dist ? J.dist : 0) + 300;
  },

  /* le mot encore introuvable de l'époque donnée (null si déjà trouvé) */
  _motDeLere(ereId) {
    const m = MOTS.find((mm) => mm.ere === ereId);
    if (!m) return null;
    return (Save.data.mots && Save.data.mots[m.mot]) ? null : m;
  },

  _gating(J) {
    return J.infini && !J.original && J.etat === 'joue' && !!J.era;
  },

  /* ---------- pose du panneau (2D et 3D partagent la distance) ---------- */
  _peutPoser(J) {
    if (!this._gating(J) || this.motActif) return false;
    if (J.dist < this.prochain) return false;
    const m = this._motDeLere(J.era.id);
    if (!m) { this.prochain = J.dist + 500; return false; }   /* époque déjà « lue » */
    return true;
  },

  maj2D(J, dt) {
    if (!this._gating(J)) { this.motActif = null; return; }
    /* la pose */
    if (this._peutPoser(J)) {
      this.motActif = {
        ereIdx: J.eraIdx, mot: '', code: '', x: J.W + 340 * J.s, tw: Math.random() * 6,
        mot2: null,
      };
      const m = this._motDeLere(J.era.id);
      this.motActif.mot = m.mot; this.motActif.code = m.code; this.motActif.mot2 = m;
      this.prochain = J.dist + U.rand(420, 780);
      Secrets._dbgPose = (Secrets._dbgPose || 0) + 1;   /* sonde de test */
    }
    /* le défilement : même parallaxe que les gags (0,2) — peint AU loin */
    const w = this.motActif;
    if (!w) return;
    w.tw = (w.tw || 0) + dt;
    if (J.eraIdx !== w.ereIdx) { this.motActif = null; return; }   /* époque tournée */
    w.x -= J.v * .2 * dt;
    if (w.x <= J.dino.x + 46 * J.s) { this._trouve(J, w); }
    else if (w.x < -260 * J.s) this.motActif = null;   /* précaution */
  },

  maj3D(J, dt, vU) {
    if (!this._gating(J)) { this.motActif = null; return; }
    if (this._peutPoser(J)) {
      const m = this._motDeLere(J.era.id);
      this.motActif = {
        ereIdx: J.eraIdx, mot: m.mot, code: m.code, mot2: m,
        d: 2600, tw: Math.random() * 6, /* x inutile en 3D */
      };
      this.prochain = J.dist + U.rand(420, 780);
      Secrets._dbgPose3d = (Secrets._dbgPose3d || 0) + 1;   /* sonde de test */
    }
    const w = this.motActif;
    if (!w) return;
    w.tw = (w.tw || 0) + dt;
    if (J.eraIdx !== w.ereIdx) { this.motActif = null; return; }
    w.d -= vU * dt;
    if (w.d <= 0) this._trouve(J, w);
  },

  /* ---------- MOT TROUVÉ : déblocage du code bonus ---------- */
  _trouve(J, w) {
    this.motActif = null;
    if (!w.mot2) return;
    const nouveau = !(Save.data.mots || {})[w.mot2.mot];
    if (!nouveau) return;   /* déjà repéré (retour d'une sauvegarde, double pose) */
    if (!Save.data.mots) Save.data.mots = {};
    Save.data.mots[w.mot2.mot] = true;
    Save.save();
    Secrets._dbgTrouve = (Secrets._dbgTrouve || 0) + 1;   /* sonde de test */
    /* le grattement de la trouvaille */
    const px = J.mode3d ? J.W * .6 : J.dino.x + 40 * J.s;
    const py = J.gy - 240 * J.s;
    J.particules.etincelle(px, py, 14, J.s, '#FFD23F');
    J.textes.add(T('MOT TROUVÉ : ') + w.mot2.mot + T(' !'), px, py - 40 * J.s, '#FFD23F', 40);
    const c = (typeof CHEATS_LIB !== 'undefined' && CHEATS_LIB.find((x) => x.k === w.mot2.code)) || null;
    if (typeof UI !== 'undefined') {
      UI.bandeau(T('MOT TROUVÉ : « ') + w.mot2.mot + T(' » — CODE BONUS DÉBLOQUÉ : ')
        + (c ? T(c.nom) : w.mot2.code) + T(' !'), 5);
    }
    try { Au.succes(); } catch (e) { }
    /* le succès du collectionneur de mots */
    if (MOTS.every((mm) => Save.data.mots[mm.mot])) J.succes('lexique');
  },

  /* ---------- rendu : le panneau peint dans le décor ---------- */
  /* panneau de bois cloué, écriture passée — discret, c'est le principe */
  _panneau(ctx, mot, s, pal, tw) {
    /* lettres généreuses : c'est peint au lointain, mais il faut POUVOIR le lire
       (720p ~ 16 px de haut par lettre — lisible, discret, c'est le contrat) */
    const fs = Math.max(24, Math.min(38, mot.length > 5 ? 26 : 32));
    const pw = Math.max(130, mot.length * fs * .8 + 64);
    const ph = fs + 40;
    ctx.save();
    ctx.rotate(-.035);
    /* planche — v1.15.5 : matière BOIS en PHOTO ANIMÉ (sortait du repli
       « mur de pierre » — retour client : textures en rapport avec
       l'élément) */
    Art.matiere('bois');
    Art.rr(ctx, -pw / 2, -ph, pw, ph, 6, '#8A6A4A', '#4A3347', 2.6);
    Art.matiere(null);
    ctx.strokeStyle = 'rgba(74,51,71,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-pw / 2 + 8, -ph * .35); ctx.lineTo(pw / 2 - 8, -ph * .35); ctx.stroke();
    /* les deux clous */
    Art.circ(ctx, -pw / 2 + 13, -ph + 11, 3.4, '#3A2E58', null);
    Art.circ(ctx, pw / 2 - 13, -ph + 11, 3.4, '#3A2E58', null);
    /* le mot, légèrement délavé (peint depuis des siècles) */
    const fl = .68 + Math.sin(tw * 2.2) * .1;   /* reflet doux qui attire l'œil */
    ctx.globalAlpha = fl;
    Art.txt(ctx, mot, 0, -ph / 2 + 4, { police: F_LOGO, size: fs, fill: '#FFF0DC', lw: 0, s: 1 });
    ctx.globalAlpha = 1;
    ctx.restore();
    /* une petite étoile qui scintille près du panneau : « ici, regarde » */
    Art.star(ctx, pw / 2 + 18, -ph - 8, 6, tw * 3, '#FFE14D', null);
  },

  dessine2D(ctx, J) {
    const w = this.motActif;
    if (!w || !J.infini || J.original) return;
    Secrets._dbg2d = (Secrets._dbg2d || 0) + 1;   /* sonde de test */
    const s = J.s;
    const y = J.gy;   /* v1.13.2 : le panneau POSE au sol de l'horizon (avant : gy − 236, cloué en plein ciel) — la bande de sol repeinte après lui masque sa base : plus rien ne flotte (retour client) */
    ctx.save();
    ctx.globalAlpha = .92;
    ctx.translate(w.x, y);
    ctx.scale(s, s);
    try { this._panneau(ctx, w.mot, 1, J.pal, w.tw || 0); } catch (e) { }
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  dessine3D(ctx, m3d) {
    const J = Jeu;
    const w = this.motActif;
    if (!w || !J.infini || J.original) return;
    Secrets._dbg3d = (Secrets._dbg3d || 0) + 1;   /* sonde de test */
    const d = w.d;
    const fogA = m3d.fog(d);
    if (fogA <= .04) return;
    const cote = 1;   /* posé au bord droit de la piste, comme une enseigne */
    const off = m3d.TRACK_HW + 26 + 240;
    const p = m3d.proj(cote * off, 30, d);
    const sc = m3d.pk(d) * 1.15;
    if (sc <= 0) return;
    ctx.save();
    ctx.globalAlpha = fogA * .95;
    ctx.translate(p.x, p.y);
    ctx.scale(sc, sc);
    try { this._panneau(ctx, w.mot, 1, J.pal, w.tw || 0); } catch (e) { }
    ctx.restore();
    ctx.globalAlpha = 1;
  },
};
