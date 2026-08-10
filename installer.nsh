!include "nsDialogs.nsh"
!include "MUI2.nsh"

LangString PAGE_TITLE 2052 "附加任务"
LangString PAGE_TITLE 1033 "Additional Tasks"

LangString PAGE_SUBTITLE 2052 "选择您想要在安装 CS2翻译助手 时执行的附加任务。"
LangString PAGE_SUBTITLE 1033 "Select the additional tasks you would like to perform."

LangString LABEL_TEXT 2052 "选择要创建的快捷方式："
LangString LABEL_TEXT 1033 "Select the shortcuts you want to create:"

LangString DESKTOP_CHECKBOX 2052 "创建桌面快捷方式 (&D)"
LangString DESKTOP_CHECKBOX 1033 "Create desktop shortcut (&D)"

LangString STARTMENU_CHECKBOX 2052 "创建开始菜单快捷方式 (&S)"
LangString STARTMENU_CHECKBOX 1033 "Create start menu shortcut (&S)"

; 使用具名变量，避免被 electron-builder 的安装宏覆盖
Var Checkbox_DesktopShortcut
Var Checkbox_StartMenuShortcut
Var WantDesktopShortcut
Var WantStartMenuShortcut

Page custom CreateShortcutsPage LeaveShortcutsPage

Function CreateShortcutsPage
  !insertmacro MUI_HEADER_TEXT "$(PAGE_TITLE)" "$(PAGE_SUBTITLE)"
  nsDialogs::Create 1018
  Pop $0

  ${NSD_CreateLabel} 0 0 100% 20u "$(LABEL_TEXT)"
  Pop $1

  ${NSD_CreateCheckBox} 10u 25u 100% 10u "$(DESKTOP_CHECKBOX)"
  Pop $Checkbox_DesktopShortcut
  ${NSD_SetState} $Checkbox_DesktopShortcut 1

  ${NSD_CreateCheckBox} 10u 40u 100% 10u "$(STARTMENU_CHECKBOX)"
  Pop $Checkbox_StartMenuShortcut
  ${NSD_SetState} $Checkbox_StartMenuShortcut 1

  nsDialogs::Show
FunctionEnd

Function LeaveShortcutsPage
  ; 存入具名变量，确保 customInstall 时不会被覆盖
  ${NSD_GetState} $Checkbox_DesktopShortcut $WantDesktopShortcut
  ${NSD_GetState} $Checkbox_StartMenuShortcut $WantStartMenuShortcut
FunctionEnd

!macro customInstall
  ${If} $WantDesktopShortcut == 1
    CreateShortCut "$DESKTOP\CS2翻译助手.lnk" "$INSTDIR\CS2翻译助手.exe" "" "$INSTDIR\CS2翻译助手.exe" 0
  ${EndIf}
  ${If} $WantStartMenuShortcut == 1
    CreateShortCut "$SMPROGRAMS\CS2翻译助手.lnk" "$INSTDIR\CS2翻译助手.exe" "" "$INSTDIR\CS2翻译助手.exe" 0
  ${EndIf}
!macroend

!macro customUninstall
  Delete "$DESKTOP\CS2翻译助手.lnk"
  Delete "$SMPROGRAMS\CS2翻译助手.lnk"
  RMDir /r "$APPDATA\cs2-tactical-translator"
!macroend
