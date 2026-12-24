; DINOCHRONO — installateur Windows complet (français)
; Compilation : makensis installateur.nsi

!include "MUI2.nsh"

!define NOM "Dinochrono"
!define VERSION "1.15.6"
!define EDITEUR "Fait maison (avec un dinosaure)"

Name "${NOM} ${VERSION}"
OutFile "Dinochrono-Installateur.exe"
InstallDir "$PROGRAMFILES64\Dinochrono"
RequestExecutionLevel admin
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
SetCompressor /SOLID lzma

VIProductVersion 1.15.6.0
VIAddVersionKey "ProductName" "Dinochrono"
VIAddVersionKey "FileDescription" "Installateur de Dinochrono"
VIAddVersionKey "LegalCopyright" "Dinochrono - licence PolyForm Noncommercial 1.0.0 (usage non commercial ; licence commerciale : voir LICENSE)"
VIAddVersionKey "FileVersion" "1.15.6.0"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "licence.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!define MUI_FINISHPAGE_RUN "$INSTDIR\Dinochrono.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Lancer Dinochrono maintenant"
!define MUI_FINISHPAGE_SHOWREADME ""
!define MUI_FINISHPAGE_LINK "Astuce : garde la barre d'espace, c'est la seule touche qu'il faut."
!define MUI_WELCOMEPAGE_TITLE "Bienvenue dans l'installateur de DINOCHRONO"
!define MUI_WELCOMEPAGE_TEXT "Ce programme va installer DINOCHRONO - Le paradoxe temporel du dinosaure.$\r$\n$\r$\nUn dino qui court a travers 10 epoques, des anachronismes, des licornes volantes et une seule touche : ESPACE.$\r$\n$\r$\nCliquez sur Suivant pour continuer."

!insertmacro MUI_LANGUAGE "French"

InstallDirRegKey HKLM "Software\Dinochrono" "InstallDir"

Section "Dinochrono (obligatoire)" SecPrincipal
  SectionIn RO
  SetOutPath "$INSTDIR"
  File /r "app_nw\*.*"
  File "licence.txt"
  File "..\LICENSE"
  File "..\LISEZMOI.txt"

  WriteUninstaller "$INSTDIR\Desinstaller.exe"

  ; Menu Demarrer
  CreateDirectory "$SMPROGRAMS\Dinochrono"
  CreateShortCut "$SMPROGRAMS\Dinochrono\Dinochrono.lnk" "$INSTDIR\Dinochrono.exe"
  CreateShortCut "$SMPROGRAMS\Dinochrono\Desinstaller Dinochrono.lnk" "$INSTDIR\Desinstaller.exe"
  ; Bureau
  CreateShortCut "$DESKTOP\Dinochrono.lnk" "$INSTDIR\Dinochrono.exe"

  ; Cle de desinstallation
  WriteRegStr HKLM "Software\Dinochrono" "InstallDir" "$INSTDIR"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dinochrono" "DisplayName" "Dinochrono"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dinochrono" "DisplayVersion" "${VERSION}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dinochrono" "Publisher" "${EDITEUR}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dinochrono" "DisplayIcon" "$INSTDIR\Dinochrono.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dinochrono" "UninstallString" "$INSTDIR\Desinstaller.exe"
SectionEnd

Section "un.Desinstallation"
  Delete "$DESKTOP\Dinochrono.lnk"
  RMDir /r "$SMPROGRAMS\Dinochrono"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Dinochrono"
  DeleteRegKey HKLM "Software\Dinochrono"
SectionEnd
