; DINOCHRONO — exe portable (extracteur silencieux avec l'icône du jeu)
; Compilation : makensis portable.nsi

!define NOM "Dinochrono"
Name "Dinochrono Portable"
OutFile "Dinochrono-Portable.exe"
Icon "icon.ico"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SilentInstall silent
InstallDir "$EXEDIR\Dinochrono"
SubCaption 0 "Extraction"
SubCaption 1 " "
SubCaption 2 " "
SubCaption 3 " "

VIProductVersion 1.5.3.0
VIAddVersionKey "ProductName" "Dinochrono Portable"
VIAddVersionKey "FileDescription" "Dinochrono - Le paradoxe temporel du dinosaure"
VIAddVersionKey "LegalCopyright" "Jeu fait maison - Polices Luckiest Guy et Baloo 2 (licence OFL)"
VIAddVersionKey "FileVersion" "1.5"

Section "Principal"
  IfFileExists "$INSTDIR\Dinochrono.exe" lancer
  SetOutPath "$INSTDIR"
  DetailPrint "Extraction de Dinochrono (premiere fois seulement)..."
  File /r "app_nw\*.*"
lancer:
  Exec "$INSTDIR\Dinochrono.exe"
SectionEnd
