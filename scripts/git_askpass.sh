#!/bin/sh
# DINOCHRONO — assistant d'authentification git (GIT_ASKPASS).
# Fournit le jeton GitHub (PAT) à git sans jamais l'afficher ni le stocker
# dans la configuration du dépôt. Le jeton vit uniquement dans le bac à sable :
#   /home/z/my-project/upload/token_git.txt  (exclu du dépôt par .gitignore)
case "$1" in
  *Username*) printf '%s\n' "dinochrono-sync" ;;
  *)          printf '%s\n' "$(tr -d '\r\n' < /home/z/my-project/upload/token_git.txt)" ;;
esac
