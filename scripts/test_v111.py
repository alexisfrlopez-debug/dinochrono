#!/usr/bin/env python3
"""DINOCHRONO v1.11 — suite fonctionnelle des 5 nouvelles fonctionnalités.
1. CINÉMATIQUE DE DÉFAITE : mini-parade « les obstacles se moquent de toi »
   sur l'écran de mort (courte, skippable) — pas en JEU ORIGINAL.
2. GAGS NOCTURNES EXCLUSIFS : la nuit, d'autres scènes (raptors au coin du
   feu, livraison par chauves-souris, convoi d'OVNIS…) — 2D et 3D.
3. MOTS CACHÉS peints dans les décors → CODES BONUS débloquables (codes
   déco : grosse tête, lunettes, chapeau melon, dino géant/minus, disco) —
   les codes déco ne suspendent NI les records NI les succès.
4. BOSS DE FIN D'ÉPOQUE : utilise le journal vusList pour des parades
   personnalisées ; lui survivre paie (prime +75 + succès).
5. PARTAGE DE RECORD : carte récapitulative PNG (distance + style + dino)
   en fin de course infinie — S ou les deux écrans de fin.
Doit finir par : TOUS LES TESTS PASSENT"""
import sys
from playwright.sync_api import sync_playwright

BASE = 'file:///home/z/my-project/game/index.html'
ok = True

def check(lib, cond, info=''):
    global ok
    print(('PASS  ' if cond else 'FAIL  ') + lib + (('  — ' + str(info)) if info != cond else ''))
    if not cond:
        ok = False


def fps_2s(pg):
    return pg.evaluate("""(() => new Promise(res => {
        const t0 = performance.now(); let n = 0;
        const loop = () => { n++; if (performance.now() - t0 > 2000) res(Math.round(n / 2)); else requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
    }))()""")


with sync_playwright() as p:
    browser = p.chromium.launch(args=['--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    errs = []

    def nouvelle(dl=False):
        errs.clear()
        ctx = browser.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1, accept_downloads=dl)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        return ctx, pg

    # ============ 1. CINÉMATIQUE DE DÉFAITE (mini-parade moqueuse) ============
    # 1a. course infinie : la parade se construit à la mort
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1200)
    r = pg.evaluate("({vus: (Jeu.vusList[Jeu.eraIdx]||[]).length})")
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(200)
    r = pg.evaluate("({cine: !!Jeu.defaiteCine, n: Jeu.defaiteCine ? Jeu.defaiteCine.liste.length : 0, moq: Jeu.defaiteCine && Jeu.defaiteCine.liste[0].moquerie, fini: Jeu.defaiteCine.fini})")
    check('DÉFAITE : la mini-parade se construit à la mort (obstacles rencontrés)', r['cine'] and r['n'] >= 1, r)
    check('DÉFAITE : chaque figurant a SA moquerie peinte', isinstance(r['moq'], str) and len(r['moq']) > 5, r['moq'])
    # 1b. rendu sans erreur pendant la parade puis carte
    pg.wait_for_timeout(1500)
    check('DÉFAITE : rendu de la parade sans pageerror', not errs, errs)
    # 1c. skippable : un tap court saute la parade → carte OH NON !
    pg.evaluate("UI.tap()")
    r = pg.evaluate("({fini: Jeu.defaiteCine.fini, etat: Jeu.etat})")
    check('DÉFAITE : ESPACE court / clic = PASSER la parade (skippable)', r['fini'] is True and r['etat'] == 'mort', r)
    pg.wait_for_timeout(400)
    check('DÉFAITE : après skip, carte OH NON ! (zones présentes)', not errs and pg.evaluate("UI.zones.length") > 0)
    ctx.close()

    # 1d. JEU ORIGINAL : pas de parade (le classique reste épuré)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&original=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    pg.evaluate("Jeu.mort({def: null})")
    pg.wait_for_timeout(200)
    r = pg.evaluate("({cine: Jeu.defaiteCine})")
    check('DÉFAITE : JEU ORIGINAL épuré — aucune parade', r['cine'] is None, r)
    ctx.close()

    # 1e. course 3D : la parade existe aussi (journal partagé)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&mode3d=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1200)
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(400)
    r = pg.evaluate("({cine: !!Jeu.defaiteCine, n: Jeu.defaiteCine ? Jeu.defaiteCine.liste.length : 0})")
    check('DÉFAITE : parade présente en course 3D', r['cine'] and r['n'] >= 1, r)
    check('DÉFAITE 3D : rendu sans pageerror', not errs, errs)
    ctx.close()

    # ============ 2. GAGS NOCTURNES EXCLUSIFS ============
    # 2a. la nuit tombée : ce sont bien les scènes NOCTURNES
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&nuit=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1500)
    r = pg.evaluate("({nuit: Jeu.nuit, dbgNuit: GAGS._dbgNuit2d||0, listes: Object.keys(GAGS.nuit).length, partage: GAGS.nuitPartage.length})")
    check('NUIT : gags nocturnes dessinés (2D, nuit=1)', r['dbgNuit'] > 0 and r['nuit'] >= 1, r)
    check('NUIT : 10 époques pourvues + 2 scènes partagées (livraison/convoi)', r['listes'] == 10 and r['partage'] == 2, r)
    # 2b. la sélection nocturne sort bien les peintres de nuit
    r = pg.evaluate("""(() => {
        const jour = GAGS._liste(1, Jeu);
        const nuits = [GAGS.nuit[Jeu.era.id][0], GAGS.nuitPartage[0], GAGS.nuitPartage[1]];
        return {estNuit: nuits.includes(jour), peintre: typeof jour};
    })()""")
    check('NUIT : le rang renvoie une scène NOCTURNE (jamais une scène de jour)', r['estNuit'] and r['peintre'] == 'function', r)
    ctx.close()

    # 2c. de jour : pas de scènes nocturnes
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&nuit=0')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1200)
    r = pg.evaluate("({nuit: Jeu.nuit, dbgNuit: GAGS._dbgNuit2d||0, dbgJour: GAGS._dbg2d||0})")
    check('JOUR : aucune scène nocturne (gags de jour, inchangés)', r['dbgNuit'] == 0 and r['dbgJour'] > 0, r)
    ctx.close()

    # 2d. course 3D nocturne : idem
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&nuit=1&mode3d=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1500)
    r = pg.evaluate("({dbgNuit3d: GAGS._dbgNuit3d||0})")
    check('NUIT : gags nocturnes en course 3D (billboards)', r['dbgNuit3d'] > 0, r)
    check('NUIT 3D : rendu sans pageerror', not errs, errs)
    ctx.close()

    # ============ 3. MOTS CACHÉS → CODES BONUS DÉCO ============
    # 3a. le panneau se pose et le mot se TROUVE en passant devant
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    pg.evaluate("Secrets.prochain = Jeu.dist + 5")   # force la pose imminente
    pg.wait_for_timeout(700)
    r = pg.evaluate("({pose: Secrets._dbgPose||0, mot: Secrets.motActif ? Secrets.motActif.mot : null, mots: Object.keys(Save.data.mots||{}).length})")
    check('MOTS : le panneau se pose dans le décor (course infinie)', r['pose'] >= 1 and isinstance(r['mot'], str), r)
    # on force le passage : le mot arrive sur le dino → TROUVÉ
    before = r['mots']
    pg.evaluate("if (Secrets.motActif) Secrets.motActif.x = Jeu.dino.x - 1")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({trouve: Secrets._dbgTrouve||0, mots: Object.keys(Save.data.mots||{}).length, bandeau: UI.bandeauTxt})")
    check('MOTS : passer devant le panneau le marque TROUVÉ (sauvegarde)', r['trouve'] >= 1 and r['mots'] == before + 1, r)
    check('MOTS : bandeau CODE BONUS DÉBLOQUÉ', 'DÉBLOQUÉ' in r['bandeau'], r['bandeau'])
    ctx.close()

    # 3b. pas de mots en mode tableau (l'exploration, c'est la course infinie)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=2')
    pg.wait_for_timeout(2600)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Secrets.prochain = Jeu.dist + 5")
    pg.wait_for_timeout(800)
    r = pg.evaluate("({pose: Secrets._dbgPose||0})")
    check('MOTS : aucun panneau en mode tableau', r['pose'] == 0, r)
    ctx.close()

    # 3c. menu des codes : vérouillé = pas de bascule ; trouvé = bascule libre
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(1800)
    pg.evaluate("Jeu.etat = 'pause'; UI.ouvrirCheats()")
    pg.wait_for_timeout(300)
    idx_chapeau = pg.evaluate("CHEATS_LIB.findIndex(c=>c.k==='chapeau')")
    check('CHEATS : 13 codes (7 v1.10 + 6 déco)', pg.evaluate("CHEATS_LIB.length") == 13, pg.evaluate("CHEATS_LIB.length"))
    pg.evaluate(f"UI.focus = {idx_chapeau}; UI.valider()")
    r = pg.evaluate("({chapeau: CHEATS.chapeau, bandeau: UI.bandeauTxt})")
    check('CHEATS DÉCO : vérouillé → aucune bascule (mot caché à trouver)', r['chapeau'] is False and 'VÉROUILLÉ' in r['bandeau'], r)
    # on débloque (comme si le mot avait été lu), puis on bascule
    pg.evaluate("Save.data.mots['CHAT'] = true")
    pg.evaluate(f"UI.focus = {idx_chapeau}; UI.valider()")
    r = pg.evaluate("({chapeau: CHEATS.chapeau, triche: CHEATS.triche()})")
    check('CHEATS DÉCO : trouvé → bascule possible (CHAPEAU MELON ON)', r['chapeau'] is True, r)
    check('INTÉGRITÉ : les codes déco ne suspendent NI records NI succès', r['triche'] is False, r)
    # rendu vivant avec le chapeau + test de la grosse tête / lunettes
    pg.evaluate("CHEATS.tete = true; CHEATS.lunettes = true; CHEATS.geant = true; CHEATS.disco = true")
    pg.evaluate("UI.fermerCheats(); Jeu.etat='joue'")
    pg.wait_for_timeout(1500)
    check('CHEATS DÉCO : 4 codes cosmétiques actifs sans pageerror', not errs, errs)
    fps = fps_2s(pg)
    check('CHEATS DÉCO (disco compris) : fluidité tenue', fps >= 45, fps)
    ctx.close()

    # 3d. succès du collectionneur quand les 6 mots sont lus
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(400)
    pg.evaluate("""(() => {
        /* 5 mots déjà « lus » (sauvegarde d'une session passée) + le 6e en direct */
        for (const m of ['SPHINX','CHAT','DRAGON','ROBOT','BOUM']) Save.data.mots[m] = true;
        Secrets.prochain = Jeu.dist + 5;
    })()""")
    pg.wait_for_timeout(700)
    r = pg.evaluate("({mot: Secrets.motActif ? Secrets.motActif.mot : null})")
    check('MOTS : le dernier panneau (GRRR) se pose pour la dernière lecture', r['mot'] == 'GRRR', r)
    pg.evaluate("if (Secrets.motActif) Secrets.motActif.x = Jeu.dino.x - 1")
    pg.wait_for_timeout(700)
    r = pg.evaluate("({lexique: !!Save.data.succes.lexique, n: Object.keys(Save.data.mots).length})")
    check('MOTS : succès « Lecteur du lointain » quand les 6 sont lus', r['lexique'] and r['n'] == 6, r)
    ctx.close()

    # ============ 4. BOSS DE FIN D'ÉPOQUE (parades personnalisées vusList) ============
    # 4a. prise de poste en fin d'époque (2D)
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Jeu.prochObst = 0.01")   # des obstacles, vite : le journal doit se remplir
    pg.wait_for_timeout(1500)
    pg.evaluate("Jeu.dist = 2340")   # l'époque 0 s'achève à 2600
    pg.wait_for_timeout(700)
    r = pg.evaluate("({poste: BOSS._dbgPoste||0, actif: !!BOSS.actif, def: BOSS.actif ? BOSS.actif.def.k : null, vus: (Jeu.vusList[0]||[]).length})")
    check('BOSS : prise de poste à 260 m de la frontière (2D)', r['poste'] >= 1 and r['actif'], r)
    check('BOSS : le corps est un obstacle RENCONTRÉ (journal vusList)', r['vus'] > 0 and isinstance(r['def'], str), r)
    # 4b. les PARADES sont personnalisées par le journal
    r = pg.evaluate("""(() => {
        const par = BOSS._parades(Jeu);
        /* v1.14 : _parades porte {txt, tts} (dictée) — la sonde lit le texte peint */
        return {n: par.length, p0: par[0] && par[0].txt, tous: par.map(p => p.txt).join(' ')};
    })()""")
    check('BOSS : parades personnalisées — cite les obstacles rencontrés', r['n'] >= 2 and ('causé' in r['p0'] or 'croisés' in r['p0']), r['p0'][:80])
    # 4c. survie : frontière franchie → prime +75 + succès
    pg.evaluate("Jeu.dist = 2610")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({survecu: BOSS._dbgSurvécu||0, actif: !!BOSS.actif, bossSucces: !!Save.data.succes.boss, bonus: Jeu.bonusPts})")
    check('BOSS : lui survivre paie (+75 en bonus)', r['survecu'] >= 1 and r['actif'] is False and r['bonus'] >= 75, r)
    check("BOSS : succès « Gardien d'époque » débloqué", r['bossSucces'] is True, r)
    check('BOSS : rendu sans pageerror', not errs, errs)
    ctx.close()

    # 4d. course 3D : le boss garde la frontière aussi
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1&mode3d=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1000)
    pg.evaluate("Jeu.dist = 2340")
    pg.wait_for_timeout(700)
    r = pg.evaluate("({poste: BOSS._dbgPoste||0, d2: BOSS._dbg3d||0})")
    check('BOSS : garde en course 3D (billboard couronné)', r['poste'] >= 1 and r['d2'] > 0, r)
    check('BOSS 3D : rendu sans pageerror', not errs, errs)
    ctx.close()

    # 4e. pas de boss en mode tableau
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&era=1')
    pg.wait_for_timeout(2600)
    pg.evaluate("Jeu.introT = 99")
    pg.evaluate("Jeu.dist = 2350")
    pg.wait_for_timeout(600)
    r = pg.evaluate("({actif: !!BOSS.actif, poste: BOSS._dbgPoste||0})")
    check('BOSS : aucun gardien en mode tableau', r['actif'] is False and r['poste'] == 0, r)
    ctx.close()

    # ============ 5. PARTAGE DE RECORD (carte récapitulative) ============
    # 5a. carte PNG : distance + style + dino
    ctx, pg = nouvelle(dl=True)
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(800)
    r = pg.evaluate("""(() => {
        const d = Partage.carteDataURL();
        return {ok: !!d && d.startsWith('data:image/png'), taille: d ? d.length : 0, w: Partage.carte().width, h: Partage.carte().height};
    })()""")
    check('PARTAGE : carte récapitulative PNG (carrée 1080)', r['ok'] and r['w'] == 1080 and r['h'] == 1080, r)
    check('PARTAGE : contenu non trivial (image encodée)', r['taille'] > 20000, r['taille'])
    # 5b. touche S sur l'écran de mort de la course infinie
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(1400)
    with pg.expect_download(timeout=8000) as dl_info:
        pg.keyboard.press('s')
    dl = dl_info.value
    check('PARTAGE : S sur l\'écran de mort → fichier téléchargé', 'dinochrono-record' in dl.suggested_filename, dl.suggested_filename)
    # 5c. pas de partage hors course infinie
    pg2_ok = pg.evaluate("Partage._dbg")
    pg.evaluate("Jeu.demarrer(1)")   # un tableau, pas une course infinie
    pg.wait_for_timeout(1500)
    pg.evaluate("Jeu.mort({def: ERAS[Jeu.eraIdx].obstacles[0]})")
    pg.wait_for_timeout(1300)
    pg.keyboard.press('s')
    pg.wait_for_timeout(300)
    r = pg.evaluate("Partage._dbg")
    check('PARTAGE : S ne fait rien hors course infinie', r == pg2_ok, (r, pg2_ok))
    ctx.close()

    # 5d. S pendant la carte MERCI de la cinématique de fin
    ctx, pg = nouvelle(dl=True)
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2200)
    pg.evaluate("Jeu.seanceFin()")
    pg.wait_for_timeout(500)
    pg.evaluate("Jeu.cine.etape = 2; Jeu.cine.t = 3")
    pg.wait_for_timeout(400)
    with pg.expect_download(timeout=8000) as dl_info:
        pg.keyboard.press('s')
    dl = dl_info.value
    check('PARTAGE : S sur la carte MERCI (cinématique de fin)', 'dinochrono-record' in dl.suggested_filename, dl.suggested_filename)
    ctx.close()

    # ============ Régression rapide ============
    ctx, pg = nouvelle()
    pg.goto(f'{BASE}?etat=joue&bot=1&dieu=1&infini=1')
    pg.wait_for_timeout(2500)
    pg.evaluate("Jeu.introT = 99")
    pg.wait_for_timeout(1500)
    check('RUN INFINI v1.11 : aucune pageerror (gags nuit/mots/boss cumulés)', not errs, errs)
    fps = fps_2s(pg)
    check('RUN INFINI v1.11 : fluidité tenue', fps >= 45, fps)
    r = pg.evaluate("({succes: ACH.length, cheatsItems: CHEATS_LIB.length + 1})")
    check('DONNÉES : 19 succès (17 + lexique + boss)', r['succes'] == 19, r)
    ctx.close()

print()
print('TOUS LES TESTS PASSENT' if ok else 'ÉCHECS DÉTECTÉS')
sys.exit(0 if ok else 1)
