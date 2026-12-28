#!/bin/bash
# DINOCHRONO v1.15.8 — régression complète : suites historiques + v1150-v1158.
# Registre v1.15.6 + test_v1157 (jeu original) + test_v1158 (filet anti-plantage + journal).
# Registre v1.15.5 inchangé + test_v1156 en tête (la livraison du jour).
cd /home/z/my-project/work/gitrepo || exit 1
SUITES="test_v1158 test_v1157 test_v1156 test_v1155 test_v1154 test_v1152 test_v1151 test_v1150 test_v1135 test_v1134 test_v1133 test_v1132 test_v1131 test_v113 test_v112 test_v111 test_v110 test_v19 test_v17 test_v15 test_styles_v14 test_styles_v16 test_dinos test_nav_difficulte test_antiplantage test_saut test_i18n test_rejouer_3d test_difficulte"
TOUTOK=1
for s in $SUITES; do
  if timeout 600 python3 "scripts/$s.py" > "/tmp/reg_$s.log" 2>&1; then
    echo "OK      $s"
  else
    echo "ÉCHEC   $s  (voir /tmp/reg_$s.log)"
    TOUTOK=0
  fi
done
[ $TOUTOK -eq 1 ] && echo "=== RÉGRESSION TOUT OK ===" || echo "=== ÉCHECS ==="
exit $TOUTOK
