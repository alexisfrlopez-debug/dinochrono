#!/usr/bin/env python3
"""v1.7 — met à jour LISEZMOI.txt (repo + build/)."""
import io

P = '/home/z/my-project/dinochrono-repo/LISEZMOI.txt'
s = io.open(P, encoding='utf-8').read()

s = s.replace(
    'Version 1.6.2 — Jeu autonome pour Windows 10 / 11 (64 bits)',
    'Version 1.7.0 — Jeu autonome pour Windows 10 / 11 (64 bits)')

NOUVEAUTES = '''NOUVEAUTÉS 1.7 :
+ LANGUE — tout le jeu parle FRANÇAIS ou ANGLAIS (Menu >
  OPTIONS > LANGUE) : menus, HUD, blagues des obstacles,
  morts, anachronismes, succès, noms des dinosaures…
  et jusqu'aux enseignes peintes sur les obstacles (le
  SALOON devient CLOSED, etc.). Le réglage est immédiat
  et sauvegardé — pensez-y pour faire jouer la famille
  outre-Manche.
+ ACCÉLÉRATION PROGRESSIVE (Menu > OPTIONS) — comme dans
  le jeu original : la vitesse grimpe sans arrêt pendant
  la course, jusqu'à ×1,5 à l'arrivée du portail (×1,49
  en course infinie). Le facteur live « accél. ×N »
  s'affiche en bas à droite du HUD.
+ JEU ORIGINAL (Menu principal) — le grand classique de
  2014, celui du navigateur sans connexion : désert
  monochrome pixelisé, cactus et ptérodactyles, vitesse
  qui s'emballe, couleurs qui s'inversent toutes les 700
  points, « GAME OVER » authentique et record « HI »
  dédié. Ni couleurs, ni pitié.
+ OBSTACLES — LE BESTIAIRE DU TEMPS (Menu principal) :
  chaque époque y expose ses obstacles (au sol, volants
  et nocturnes) dessinés par leurs propres graphismes,
  avec le petit texte humoristique qui les décrit.
  ESPACE ou ←/→ pour changer d'époque.

'''
s = s.replace('NOUVEAUTÉS 1.6.2 :', NOUVEAUTES + 'NOUVEAUTÉS 1.6.2 :', 1)

# option ACCÉLÉRATION après la VITESSE
OLD_V = '''2) VITESSE DE DÉFILEMENT — la vitesse du monde qui défile :
   de x0,5 (balade) à x1,5 (turbo). Le volume est juste en
   dessous.
'''
NEW_V = OLD_V + '''
2bis) ACCÉLÉRATION PROGRESSIVE (nouveau v1.7) — comme dans
   le jeu original : la course démarre doucement puis la
   vitesse grimpe sans arrêt jusqu'au portail (jusqu'à
   ×1,5 — « Non » pour garder la vitesse constante).
'''
assert OLD_V in s
s = s.replace(OLD_V, NEW_V, 1)

# option LANGUE après la RÉSOLUTION
OLD_R = '''   machine qui peine, passer de AUTO à 720p ou 540p fait
   souvent gagner beaucoup d'images par seconde. Le choix
   est sauvegardé et s'applique immédiatement.
'''
NEW_R = OLD_R + '''
6) LANGUE (nouveau v1.7) — FRANÇAIS ou ANGLAIS : tout le
   jeu suit à la volée (menus, HUD, blagues, enseignes) ;
   la sauvegarde, les records et les succès ne changent pas.
'''
assert OLD_R in s
s = s.replace(OLD_R, NEW_R, 1)

# GRAPHISMES : six rendus (v1.6 avait ajouté PHOTO ANIMÉ)
s = s.replace('4) GRAPHISMES (refondus en v1.4) — cinq rendus VRAIMENT',
              '4) GRAPHISMES (refondus en v1.4, 6 styles en v1.6) — rendus VRAIMENT')

io.open(P, 'w', encoding='utf-8').write(s)
io.open('/home/z/my-project/dinochrono-repo/build/LISEZMOI.txt', 'w', encoding='utf-8').write(s)
print('LISEZMOI.txt à jour (repo + build/)')
