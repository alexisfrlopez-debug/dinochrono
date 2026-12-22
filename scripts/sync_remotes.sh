#!/bin/bash
# DINOCHRONO — Synchronisation systématique GitHub + Google Drive
# --------------------------------------------------------------------------
# RÈGLE PERMANENTE DU PROJET : toute modification (code, docs, livrables)
# est synchronisée immédiatement via ce script, sans attendre la fin de la
# session. Idempotent : n'envoie que ce qui a changé, ne fait rien sinon.
# État des empreintes : /home/z/my-project/download/.sync-etat.json
# Uploads Drive : OAuth utilisateur (scripts/drive_upload_utilisateur.py) —
# les comptes de service n'ont plus de quota de stockage Google (403).
#
# Usage :
#   bash scripts/sync_remotes.sh              # tout (git + miroir + livrables)
#   bash scripts/sync_remotes.sh git           # GitHub (main + étiquettes)
#   bash scripts/sync_remotes.sh miroir        # bundle + zip + REPRISE.md -> Drive
#   bash scripts/sync_remotes.sh livrables     # exe + LISEZMOI -> Livrables vX.Y
#   --force : tout renvoyer, même inchangé
# --------------------------------------------------------------------------
set -u

REPO=/home/z/my-project/work/dinochrono   # correctif v1.13 : le dépôt vit ici
                                           # depuis le recyclage du bac à sable
DL=/home/z/my-project/download
ETAT=$DL/.sync-etat.json
VERSION=v1.13.1
GITHUB_URL=https://github.com/alexisfrlopez-debug/dinochrono.git
DRIVE_PROJET=1o2aX_DhthlXQiKxo5vNt8-zB9q7lJZ74     # racine du dossier projet Drive
DRIVE_MIROIR=1r61byfrFNmuK3Eb-tfhKuMnKpvW0bp6X      # « Dinochrono - Miroir Git »
BUNDLE=$DL/dinochrono-miroir.git
SRCZIP=$DL/dinochrono-source-v1.13.1.zip

PHASE=tout
FORCE=0
for a in "$@"; do
  case "$a" in
    git|miroir|livrables|tout) PHASE=$a ;;
    --force) FORCE=1 ;;
  esac
done

CHANGEMENTS=0

# ---- dépendances Python (le bac à sable peut être recyclé) ---------------
python3 -c 'import googleapiclient, google.oauth2' 2>/dev/null || \
  pip install --user -q google-api-python-client google-auth >/dev/null 2>&1 || \
  pip install -q google-api-python-client google-auth >/dev/null 2>&1

# ---- état (JSON plat) -----------------------------------------------------
etat_get() {
  python3 -c '
import json, sys
try: d = json.load(open(sys.argv[1]))
except Exception: d = {}
print(d.get(sys.argv[2], ""))' "$ETAT" "$1" 2>/dev/null
}
etat_set() {
  python3 -c '
import json, sys, os
p, k, v = sys.argv[1], sys.argv[2], sys.argv[3]
try: d = json.load(open(p))
except Exception: d = {}
d[k] = v
t = p + ".tmp"
json.dump(d, open(t, "w"), indent=1)
os.replace(t, p)' "$ETAT" "$1" "$2"
}
sha() { sha256sum "$1" 2>/dev/null | cut -c1-64; }

# sync_fichier <parent_drive> <fichier> <cle> <libelle>
# Envoie le fichier vers Drive si son empreinte a changé ; mémorise l'état.
sync_fichier() {
  PARENT="$1"; FICHIER="$2"; CLE="$3"; LIBELLE="$4"
  if [ ! -f "$FICHIER" ]; then echo "$LIBELLE : ABSENT ($FICHIER)"; return 0; fi
  S=$(sha "$FICHIER")
  if [ "$FORCE" = 1 ] || [ "$(etat_get "$CLE")" != "$S" ]; then
    if python3 "$REPO/scripts/drive_upload_utilisateur.py" "$PARENT" "$FICHIER"; then
      etat_set "$CLE" "$S"
      CHANGEMENTS=$((CHANGEMENTS+1))
      echo "$LIBELLE : envoyé"
    else
      echo "$LIBELLE : ÉCHEC d'envoi (retenté au prochain passage)"
    fi
  else
    echo "$LIBELLE : inchangé"
  fi
}

# ---- phase 1 : GitHub -----------------------------------------------------
phase_git() {
  cd "$REPO" || { echo "ÉCHEC : dépôt introuvable"; exit 1; }
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "$GITHUB_URL"
  export GIT_ASKPASS="$REPO/scripts/git_askpass.sh"
  export GIT_TERMINAL_PROMPT=0
  MODIFS=$(git status --porcelain | head -3)
  [ -n "$MODIFS" ] && echo "AVERTISSEMENT : modifications locales non commitées (non publiées) :"$'\n'"$MODIFS"
  HEAD=$(git rev-parse HEAD)
  if [ "$FORCE" = 1 ] || [ "$(etat_get commit)" != "$HEAD" ]; then
    if SORTIE=$(git push origin main --tags 2>&1); then
      etat_set commit "$HEAD"
      CHANGEMENTS=$((CHANGEMENTS+1))
      echo "GitHub     : poussé ${HEAD:0:8} (main + étiquettes)"
    else
      echo "GitHub     : ÉCHEC de push"
      echo "$SORTIE" | tail -5
      exit 1
    fi
  else
    echo "GitHub     : déjà à jour (${HEAD:0:8})"
  fi
}

# ---- phase 2 : miroir Drive (bundle + zip + REPRISE.md) -------------------
phase_miroir() {
  cd "$REPO" || exit 1
  git bundle create "$BUNDLE.tmp" --all >/dev/null 2>&1 && mv -f "$BUNDLE.tmp" "$BUNDLE" \
    || echo "Miroir     : échec de régénération du bundle (ancien conservé)"
  sync_fichier "$DRIVE_MIROIR"  "$BUNDLE"                miroir_bundle "Miroir     : bundle"
  sync_fichier "$DRIVE_MIROIR"  "$SRCZIP"                miroir_zip    "Miroir     : zip source"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/REPRISE.md"  reprise       "Drive      : REPRISE.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.3.md" taches_v13  "Drive      : TACHES-v1.3.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.4.md" taches_v14  "Drive      : TACHES-v1.4.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.5.md" taches_v15  "Drive      : TACHES-v1.5.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.6.md" taches_v16  "Drive      : TACHES-v1.6.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.6.1.md" taches_v161 "Drive      : TACHES-v1.6.1.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.6.2.md" taches_v162 "Drive      : TACHES-v1.6.2.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.7.md"   taches_v17   "Drive      : TACHES-v1.7.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.8.md"   taches_v18   "Drive      : TACHES-v1.8.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.9.md"   taches_v19   "Drive      : TACHES-v1.9.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.10.md"  taches_v110  "Drive      : TACHES-v1.10.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.11.md"  taches_v111  "Drive      : TACHES-v1.11.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.12.md"  taches_v112  "Drive      : TACHES-v1.12.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.13.md"  taches_v113  "Drive      : TACHES-v1.13.md (racine)"
  sync_fichier "$DRIVE_PROJET"  "$REPO/docs/TACHES-v1.13.1.md" taches_v1131 "Drive      : TACHES-v1.13.1.md (racine)"
}

# ---- phase 3 : livrables Drive -------------------------------------------
phase_livrables() {
  CLE_DOSSIER="dossier_livrables_$VERSION"
  DOSSIER=$(etat_get "$CLE_DOSSIER")
  if [ -z "$DOSSIER" ]; then
    DOSSIER=$(python3 "$REPO/scripts/drive_test.py" creer "Dinochrono - Livrables $VERSION" "$DRIVE_PROJET" \
              | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])' 2>/dev/null)
    [ -n "$DOSSIER" ] && etat_set "$CLE_DOSSIER" "$DOSSIER"
  fi
  if [ -z "$DOSSIER" ]; then
    echo "Livrables  : ÉCHEC, dossier « Dinochrono - Livrables $VERSION » introuvable"
    exit 1
  fi
  echo "Livrables  : dossier https://drive.google.com/drive/folders/$DOSSIER"
  sync_fichier "$DOSSIER" "$DL/LISEZMOI.txt"               livrables_LISEZMOI.txt                "Livrables  : LISEZMOI.txt"
  sync_fichier "$DOSSIER" "$DL/Dinochrono-Installateur.exe" livrables_Dinochrono-Installateur.exe "Livrables  : Installateur.exe"
  sync_fichier "$DOSSIER" "$DL/Dinochrono-Portable.exe"     livrables_Dinochrono-Portable.exe     "Livrables  : Portable.exe"
}

case "$PHASE" in
  git)       phase_git ;;
  miroir)    phase_miroir ;;
  livrables) phase_livrables ;;
  tout)      phase_git; phase_miroir; phase_livrables ;;
esac

if [ "$CHANGEMENTS" = 0 ]; then
  echo "RIEN À FAIRE — GitHub et Drive sont à jour."
else
  echo "SYNCHRONISATION OK — $CHANGEMENTS changement(s) publié(s)."
fi
