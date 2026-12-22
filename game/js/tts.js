/* DINOCHRONO v1.14.0 — TTS : TOUTES les bulles de dialogue DICTÉES.
   ==========================================================================
   Retour client : « J'aimerais que toutes les bulles de dialogue qui
   apparaissent soient dictées en TTS, avec un modèle performant
   (Piper Siwis et Piper Tom et des réglages différents pour chaque
   personnage) ».

   Architecture — LES VOIX SONT PRÉ-FABRIQUÉES (assets/tts/*.ogg),
   jamais synthétisées en jeu : le jeu embarque des clips OGG cuits par
   scripts/tts_generer.py (Piper fr_FR-siwis-medium pour la moitié
   féminine, fr_FR-tom-medium pour la moitié masculine et le GARDIEN —
   chacun avec SES réglages : famille de voix + micro-débit propre au
   personnage, profil posé dédié pour le gardien). Avantages : rendu
   déterministe identique navigateur/exe, zéro dépendance runtime
   (pas de binaire Piper à embarquer), latence nulle de synthèse.

   Transport — ÉLÉMENTS <audio>, PAS fetch/XHR : le jeu se joue en
   exe NW.js, servi par le web, OU OUVERT DIRECTEMENT depuis le zip
   (file://). Or sur file://, fetch et XHR sont bloqués par les
   navigateurs (CORS origin null — le constat antiplantage v1.14) ;
   l'élément <audio> charge une sous-ressource locale PARTOUT, sans
   la moindre erreur console. Les éléments sont mis en cache, rejoués
   à la demande (currentTime=0), enchaînés sur « ended » avec l'écart
   propre à chaque canal (prosodie), et leur volume suit le curseur
   VOLUME du jeu (Au.setVolume → TTS.regleVolume).

   LES QUATRE CANAUX dictés (v1.13.5 les a peintes en direct ;
   v1.14.0 les fait PARLER) :
     • étiquette de première rencontre (entities.js) — l'obstacle se
       présente : « nom » puis « blague » (ou « passe dessous » pour
       les volants hauts) dans SA voix (famille déterministe par
       personnage, débit propre) ;
     • bandeau 3D de première rencontre (mode3d.js) — idem, avec la
       queue 3D « Arrive de face : passe dessous ! » collant au mot
       au texte peint ;
     • parade de défaite (ui.js rParadeDefaite) — le tueur puis
       chaque figurant moqueur citent la queue de LEUR moquerie
       après leur nom, quand SA bulle entre dans la zone lisible
       (template mémorisé moqIdx : la voix dite est TOUJOURS celle
       du texte peint) ;
     • cartouche du gardien (boss.js) — citations, compteur, drapeau
       d'époque : chaque réplique dite UNE FOIS, en entier, jamais
       coupée par la rotation visuelle de 2,4 s.

   Ne sont PAS dictés (choix documenté, retour client « bulles de
   dialogue ») : le sursaut « ! »/« ? » (une réaction, pas une
   parole), les onomatopées peintes « PLOP ! »/« HA HA » (le jeu a
   ses effets), les textes flottants (+75, étiquettes d'écran).

   LANGUE : les voix Piper Siwis/Tom sont FRANÇAISES — en ANGLISH la
   dictée est coupée (une voix française lisant l'anglais serait
   affreuse) ; les bulles écrites restent, elles, bilingues comme
   toujours.

   Réglages : OPTIONS → VOIX DICTÉES (Save.data.opts.voix, vrai par
   défaut) ; VOLUME à 0 coupe tout (le curseur mène aussi les voix).

   Discipline du projet : TTS ne casse JAMAIS la boucle de jeu —
   tout échec (clip manquant, lecture refusée, decode impossible)
   est silencieux, aucun appel ne lève. */
'use strict';

const TTS = {
  _elems: {},       /* id → { el, pret } — cache d'éléments <audio> */
  _elem: null,      /* élément en lecture */
  _occupe: false,   /* une suite est en lecture */
  _fin: null,       /* minuteur d'écart entre deux fragments */
  _queue: [],       /* suites en attente : { cles, gap } */
  _journal: [],     /* preuve de test : { perso, cles } — plafonné à 40 */
  _vol: 0.72,       /* volume (miroir du curseur VOLUME via Au.setVolume) */
  _stats: { dictees: 0, morceaux: 0 },
  MAX_CACHE: 60,    /* éléments gardés en mémoire au-delà du nécessaire */

  /* la dictée est-elle active ? (option utilisateur + volume + langue) */
  actif() {
    if (typeof TTS_CLIPS === 'undefined' || !TTS_CLIPS) return false;
    if (typeof Save === 'undefined' || !Save.data || !Save.data.opts) return false;
    if (Save.data.opts.voix === false) return false;
    if (!(Save.data.opts.volume > 0)) return false;
    if (typeof I18N !== 'undefined' && I18N.langue !== 'fr') return false;
    return true;
  },

  /* volume du curseur VOLUME du jeu (Au.setVolume appelle ce miroir —
     les éléments <audio> ne passent pas par le graphe WebAudio) */
  regleVolume(v) {
    this._vol = v;
    if (this._elem) { try { this._elem.volume = v; } catch (e) { } }
  },

  /* ---------- registre des personnages ----------
     clé = époque__k__nom (les textes français font foi — la dictée
     n'existe qu'en français) ; entrée = { fam, jit, nom, nomg, blg }. */
  _voixDe(eraIdx, def) {
    if (!def || typeof TTS_DEFS === 'undefined') return null;
    return TTS_DEFS[eraIdx + '__' + def.k + '__' + def.nom] || null;
  },
  _famille(v) { return v && v.fam === 0 ? 'siwis' : 'tom'; },

  /* ---------- les QUATRE canaux ---------- */

  /* 1) étiquette/bandeau de première rencontre : « nom », blague à la
     suite. variante '3d' : la queue « passe dessous » colle AU MOT au
     bandeau de M3D.spawnObstacle. */
  ditEtiquette(eraIdx, def, alt, variante) {
    if (!this.actif()) return;
    const v = this._voixDe(eraIdx, def);
    if (!v) return;
    const cles = [v.nom];
    if (alt === 'haut') cles.push('pd' + (variante === '3d' ? '3d' : '') + '_' + this._famille(v));
    else if (v.blg) cles.push(v.blg);
    this.ditSeq(cles, { perso: 'etiquette', gap: 0.42 });
  },

  /* 2) parade de défaite : le figurant cite SA moquerie.
     moqIdx : -1 = tueur, 0..5 = MOQUERIES (mémorisé à la construction
     de la parade par Jeu.mort — la queue dite correspond TOUJOURS au
     texte peint). */
  ditMoquerie(eraIdx, def, moqIdx) {
    if (!this.actif()) return;
    const v = this._voixDe(eraIdx, def);
    if (!v) return;
    const fam = this._famille(v);
    const queue = moqIdx < 0 ? 'moqT_' + fam : ('moq' + moqIdx + '_' + fam);
    this.ditSeq([v.nom, queue], { perso: 'parade', gap: 0.26 });
  },

  /* 3) le gardien : séquence toute prête (fragments pré-cuits) */
  ditBoss(cles) {
    if (!this.actif() || !cles || !cles.length) return;
    this.ditSeq(cles, { perso: 'gardien', gap: 0.14 });
  },

  /* ---------- moteur : file FIFO, fragments enchaînés ---------- */
  ditSeq(cles, o) {
    if (!this.actif()) return;
    const ok = cles.filter((c) => TTS_CLIPS[c]);
    if (!ok.length) return;
    o = o || {};
    this._journal.push({ perso: o.perso || '?', cles: ok.slice() });
    if (this._journal.length > 40) this._journal.shift();
    this._stats.dictees++; this._stats.morceaux += ok.length;
    this._queue.push({ cles: ok, gap: o.gap !== undefined ? o.gap : 0.15 });
    if (!this._occupe) this._suivant();
  },

  _suivant() {
    if (!this._queue.length) { this._occupe = false; this._elem = null; return; }
    this._occupe = true;
    const e = this._queue.shift();
    this._joueEntree(e, 0);
  },

  /* joue l'entrée fragment par fragment : « ended » → écart → suivant.
     Tout échec (chargement, lecture refusée par l'autoplay) saute au
     fragment suivant sans jamais lever ni logger. */
  _joueEntree(e, i) {
    if (i >= e.cles.length) { this._occupe = false; this._suivant(); return; }
    this._charge(e.cles[i]).then((el) => {
      if (!el) { this._joueEntree(e, i + 1); return; }
      try { el.currentTime = 0; } catch (err) { }
      el.volume = this._vol;
      this._elem = el;
      const avance = () => {
        this._elem = null;
        this._fin = setTimeout(() => { this._fin = null; this._joueEntree(e, i + 1); },
          (i < e.cles.length - 1 ? e.gap : 0.05) * 1000);
      };
      el.onended = avance;
      el.onerror = avance;
      const p = el.play();
      if (p && p.catch) p.catch(() => { /* autoplay : silencieux */ });
    }).catch(() => { this._joueEntree(e, i + 1); });
  },

  /* charge (ou retrouve) l'élément <audio> d'un clip — promesse résolue
     quand le clip est jouable (null si impossible, sans erreur console) */
  _charge(id) {
    const c = this._elems[id];
    if (c && c.pret) return Promise.resolve(c.el);
    if (c && c.promesse) return c.promesse;
    const entree = { el: null, pret: false, promesse: null };
    this._elems[id] = entree;
    /* le cache ne déborde pas : on garde les clips réellement servis */
    if (Object.keys(this._elems).length > this.MAX_CACHE + 20) {
      for (const k in this._elems) {
        if (!this._elems[k].pret && this._elems[k] !== entree) { delete this._elems[k]; break; }
      }
    }
    entree.promesse = new Promise((res) => {
      const el = new Audio(TTS_CLIPS[id].f);
      el.preload = 'auto';
      el.volume = this._vol;
      let fini = false;
      const rendu = (ok) => {
        if (fini) return;
        fini = true;
        entree.el = ok ? el : null;
        entree.pret = ok;
        entree.promesse = null;
        res(ok ? el : null);
      };
      if (el.readyState >= 3) rendu(true);
      else {
        el.oncanplaythrough = () => rendu(true);
        el.onerror = () => rendu(false);
        try { el.load(); } catch (err) { rendu(false); }
      }
    });
    return entree.promesse;
  },

  /* durée réelle d'un clip (preuve de test — l'élément est chargé) ;
     repli sur la durée du manifeste si pas encore chargé */
  dureeClip(id) {
    const c = this._elems[id];
    if (c && c.el && isFinite(c.el.duration) && c.el.duration > 0)
      return c.el.duration;
    return (TTS_CLIPS[id] && TTS_CLIPS[id].d) || 0;
  },

  /* tout arrêter : file vidée, lecture coupée (parade passée, nouvelle
     course, gardien disparu…). Idempotent. */
  stop() {
    this._queue.length = 0;
    if (this._fin) { clearTimeout(this._fin); this._fin = null; }
    if (this._elem) {
      const el = this._elem;
      el.onended = el.onerror = null;
      try { el.pause(); } catch (e) { }
      this._elem = null;
    }
    this._occupe = false;
  },

  /* remise à zéro complète (nouvelle partie) : oublie aussi le cache */
  reset() {
    this.stop();
    this._elems = {};
  },
};
