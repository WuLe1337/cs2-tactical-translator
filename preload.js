const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cs2api', {
  // 翻译
  translate: (text, sourceLang, targetLang) =>
    ipcRenderer.invoke('translate', { text, sourceLang, targetLang }),

  // 剪贴板
  clipboardWrite: (text) => ipcRenderer.invoke('clipboard:write', text),

  // 日志监听
  onNewChat: (callback) => {
    ipcRenderer.on('log:new-chat', (event, data) => callback(data));
  },
  setLogPath: (filePath) => ipcRenderer.invoke('log:set-path', filePath),
  autoDetectLog: () => ipcRenderer.invoke('log:auto-detect'),
  openLogFileDialog: () => ipcRenderer.invoke('dialog:open-log-file'),

  // 窗口控制
  toggleHud: () => ipcRenderer.invoke('window:toggle-hud'),
  toggleMainWindow: () => ipcRenderer.invoke('window:toggle-main'),
  setIgnoreMouse: (ignore) => ipcRenderer.invoke('window:set-ignore-mouse', ignore),
  onFocusInput: (callback) => {
    ipcRenderer.on('hud:focus-input', () => callback());
  },
  onStateChange: (callback) => {
    ipcRenderer.on('hud:state-change', (event, mode) => callback(mode));
  },
  setTargetLang: (lang) => ipcRenderer.invoke('setting:set-target-lang', lang),
  onSetTargetLang: (callback) => {
    ipcRenderer.on('hud:set-target-lang', (event, lang) => callback(lang));
  },
  onSetUiLang: (callback) => {
    ipcRenderer.on('hud:set-ui-lang', (event, lang) => callback(lang));
  },
  onSetHotkey: (callback) => {
    ipcRenderer.on('hud:set-hotkey', (event, hotkey) => callback(hotkey));
  },
  setHotkey: (hotkey) => ipcRenderer.invoke('setting:set-hotkey', hotkey),
  setToggleHotkey: (hotkey) => ipcRenderer.invoke('setting:set-toggle-hotkey', hotkey),
  onSetToggleHotkey: (callback) => {
    ipcRenderer.on('main:set-toggle-hotkey', (event, hotkey) => callback(hotkey));
  },
  close: () => ipcRenderer.invoke('window:close'),
  showMainWindow: () => ipcRenderer.invoke('window:show-main'),
  setOpacity: (opacity) => ipcRenderer.invoke('window:set-opacity', opacity),
  setScale: (scalePercent) => ipcRenderer.invoke('window:set-scale', scalePercent),
  getConfig: () => ipcRenderer.invoke('config:get'),
  saveConfig: (cfg) => ipcRenderer.invoke('config:set', cfg),
  restoreGameFocus: () => ipcRenderer.invoke('window:restore-game-focus'),
  quitApp: () => ipcRenderer.invoke('app:quit'),
});
