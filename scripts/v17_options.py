#!/usr/bin/env python3
"""v1.7 — remplace le bloc rOptions (11 entrées, +ACCÉLÉRATION) et le dTxt HUD."""
import io

P = '/home/z/my-project/dinochrono-repo/game/js/ui.js'
src = io.open(P, encoding='utf-8').read()

DEBUT = "    Art.txt(ctx, T('OPTIONS'), W / 2, 64 * s, { police: F_LOGO, size: 52, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });"
FIN = "    this.itemMenu(ctx, s, W / 2, y0 + 9 * (h + gap), w, 9, T('RETOUR'), '', { h: 70 });"

i = src.index(DEBUT)
j = src.index(FIN) + len(FIN)
assert i < j, 'bornes inverses'

NOUVEAU = """    Art.txt(ctx, T('OPTIONS'), W / 2, 62 * s, { police: F_LOGO, size: 52, fill: '#FFF6E3', lw: 11 * s, contour: '#243038', s });
    /* v1.7 : 11 entrées (+ ACCÉLÉRATION, + LANGUE) — rangées resserrées */
    const w = Math.min(700 * s, W * .84);
    const y0 = H * .148, h = 64 * s, gap = 8 * s;
    const vitesseTxt = 'x' + U.fmt1(o.vitesse) + (o.vitesse <= 0.8 ? T('  balade') : o.vitesse >= 1.3 ? T('  turbo !') : '');
    const d = DIFFICULTES[U.clamp(o.difficulte | 0, 0, DIFFICULTES.length - 1)];
    const cy = CYCLES[U.clamp(o.cycle | 0, 0, CYCLES.length - 1)];
    const st = STYLES[U.clamp(o.style | 0, 0, STYLES.length - 1)];
    const rr = resOpt();
    const langueTxt = (o.langue === 'en') ? T('ENGLISH') : T('FRANÇAIS');
    this.itemMenu(ctx, s, W / 2, y0, w, 0, T('VITESSE DE DÉFILEMENT'), T('La vitesse du monde sous les pattes'), { valeur: vitesseTxt, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + (h + gap), w, 1, T('ACCÉLÉRATION PROGRESSIVE'), T("Comme le jeu original : ça s'emballe en courant"), { valeur: o.accel ? T('Oui') : T('Non'), h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 2 * (h + gap), w, 2, T('DIFFICULTÉ'), T('Espacement des obstacles (maintiens pour régler)'), { valeur: d.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 3 * (h + gap), w, 3, T('CYCLE JOUR/NUIT'), T('La nuit tombe en douceur — et change les obstacles'), { valeur: cy.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 4 * (h + gap), w, 4, T('GRAPHISMES'), T('6 styles : cartoon, pixel, réalisme, photo, enfant, photo animé'), { valeur: st.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 5 * (h + gap), w, 5, T('RÉSOLUTION'), T('Auto / 1080p / 720p / 540p — à baisser si ça rame'), { valeur: rr.nom, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 6 * (h + gap), w, 6, T('VOLUME'), T('Musique et effets (maintiens pour régler)'), { valeur: o.volume + '/10', h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 7 * (h + gap), w, 7, T('LANGUE'), T('Le jeu parle français ou anglais'), { valeur: langueTxt, h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 8 * (h + gap), w, 8, T('PLEIN ÉCRAN'), T('Immersion maximale'), { valeur: o.plein ? T('Oui') : T('Non'), h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 9 * (h + gap), w, 9, T('AMNÉSIE TEMPORELLE'), T('Effacer records, pièces et succès'), { pastille: '#FF5E7E', h: 64 });
    this.itemMenu(ctx, s, W / 2, y0 + 10 * (h + gap), w, 10, T('RETOUR'), '', { h: 64 });"""

src = src[:i] + NOUVEAU + src[j:]

# dTxt : affichage du facteur d'accélération live
OLD = "    const dTxt = T('Vitesse x') + U.fmt1(Save.data.opts.vitesse) + '  ·  ' + difficulte().nom + '  ·  ' + styleOpt().court"
NEW = "    const dTxt = T('Vitesse x') + U.fmt1(Save.data.opts.vitesse) + (Save.data.opts.accel && J.vFact ? '  ·  ' + T('accél. ×') + U.fmt1(J.vFact) : '') + '  ·  ' + difficulte().nom + '  ·  ' + styleOpt().court"
assert OLD in src
src = src.replace(OLD, NEW)

io.open(P, 'w', encoding='utf-8').write(src)
print('rOptions (11 entrées) + dTxt accél : OK')
