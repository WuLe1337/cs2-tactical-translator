// ═══════════════════════════════════════════════════════════════
//  CS2 战术翻译助手 — 主控制面板逻辑
// ═══════════════════════════════════════════════════════════════

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

let currentToggleHotkey = 'Insert';

function updateTitlebarHint(hotkey) {
  const titlebarHint = $('#titlebar-hint');
  const dict = getAppUiDict(currentUiLang);
  if (titlebarHint && dict.titlebarHint) {
    let text = dict.titlebarHint;
    text = text.replace(/Ins|Insert/i, hotkey);
    titlebarHint.textContent = text;
  }
}

function showToast(msg) {
  let toast = $('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1500);
}

// 自动识别原语言标签 (中文显示)
function detectLangBadge(text) {
  if (!text) return '[英语]';
  if (/[\u0400-\u04FF]/.test(text)) return '[俄语]';
  if (/[\u3040-\u30FF]/.test(text)) return '[日语]';
  if (/[\uAC00-\uD7AF]/.test(text)) return '[韩语]';
  if (/[\u4E00-\u9FA5]/.test(text)) return '[中文]';
  if (/[ñáéíóúçãõ]/i.test(text)) return '[西/葡语]';
  return '[英语]';
}

// ──────────── Tab 导航 ────────────
$$('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    $$('.tab-panel').forEach(p => p.classList.remove('active'));
    $(`#tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// ──────────── 标题栏与退出控制 ────────────
$('#btn-close').addEventListener('click', () => window.cs2api.quitApp());
const btnQuit = $('#btn-quit-app');
if (btnQuit) {
  btnQuit.addEventListener('click', () => window.cs2api.quitApp());
}

// ──────────── 可折叠抽屉 Accordion 控制 ────────────
const toggleUiLang = $('#toggle-ui-lang');
if (toggleUiLang) {
  toggleUiLang.addEventListener('click', () => {
    $('#group-ui-lang').classList.toggle('open');
  });
}

const toggleTargetLang = $('#toggle-target-lang');
if (toggleTargetLang) {
  toggleTargetLang.addEventListener('click', () => {
    $('#group-target-lang').classList.toggle('open');
  });
}

function getAppUiDict(lang) {
  const dicts = window.I18N_DICTIONARY || (typeof I18N_DICTIONARY !== 'undefined' ? I18N_DICTIONARY : null);
  if (!dicts) return {};
  return dicts[lang] || dicts['zh-CN'] || dicts['en'] || {};
}

function getAppTargetMap(uiLang) {
  const maps = window.TARGET_LANG_MAP || (typeof TARGET_LANG_MAP !== 'undefined' ? TARGET_LANG_MAP : null);
  if (!maps) return [];
  return maps[uiLang] || maps['en'] || [];
}

// ──────────── 动态渲染目标语言 (根据 UI 语言动态翻译并去重) ────────────
let currentTargetCode = 'en';

function renderTargetLanguageButtons(uiLang) {
  const list = getAppTargetMap(uiLang);
  const container = $('#content-target-lang');
  if (!container || !list.length) return;

  // 如果之前的目标语言跟当前 UI 语言冲突（例如切到英文 UI，原目标语言为 en），自动重置为第一个合规语言 (如 zh 中文)
  const valid = list.find(item => item.code === currentTargetCode);
  if (!valid) {
    currentTargetCode = list[0].code;
    if (window.cs2api && window.cs2api.setTargetLang) {
      window.cs2api.setTargetLang(currentTargetCode);
    }
  }

  let html = `<div class="setting-row" style="gap:6px; flex-wrap:wrap; display:flex; padding-top:10px;">`;
  let activeText = '';

  list.forEach(item => {
    const isActive = item.code === currentTargetCode;
    if (isActive) activeText = `${item.flag} ${item.name}`;
    html += `<button class="target-lang-btn ${isActive ? 'active' : ''}" data-lang="${item.code}">${item.flag} ${item.name}</button>`;
  });
  html += `</div>`;

  container.innerHTML = html;

  const badge = $('#current-target-badge');
  if (badge && activeText) badge.textContent = activeText;

  // 绑定动态生成的目标语言按钮点击事件
  container.querySelectorAll('.target-lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.target-lang-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lang = btn.dataset.lang;
      currentTargetCode = lang;

      const badge = $('#current-target-badge');
      if (badge) badge.textContent = btn.textContent.trim();

      if (window.cs2api && window.cs2api.setTargetLang) {
        window.cs2api.setTargetLang(lang);
      }
      const dict = getAppUiDict(currentUiLang);
      showToast(dict.savedToast || `✓ Target language set to "${btn.textContent.trim()}"`);
      const group = $('#group-target-lang');
      if (group) group.classList.remove('open');
    });
  });
}

// ──────────── 设置控制 (调节小悬浮框透明度与尺寸) ────────────
$('#setting-opacity').addEventListener('input', (e) => {
  const val = e.target.value;
  $('#opacity-value').textContent = `${val}%`;
  window.cs2api.setOpacity(val / 100);
});

$('#setting-scale').addEventListener('input', (e) => {
  const val = e.target.value;
  $('#scale-value').textContent = `${val}%`;
  window.cs2api.setScale(parseInt(val, 10));
});

// ──────────── 全局打字快捷键录制控制 ────────────
const hotkeyInput = $('#setting-hotkey-input');
let capturedHotkey = 'F7';

if (hotkeyInput) {
  hotkeyInput.addEventListener('focus', () => {
    const dict = getAppUiDict(currentUiLang);
    hotkeyInput.value = (dict && dict.hotkeyRecording) ? dict.hotkeyRecording : 'Press any key on keyboard...';
    hotkeyInput.style.color = 'var(--accent-red)';
  });

  hotkeyInput.addEventListener('blur', () => {
    hotkeyInput.value = capturedHotkey;
    hotkeyInput.style.color = 'var(--accent-gold)';
  });

  hotkeyInput.addEventListener('keydown', (e) => {
    e.preventDefault();
    e.stopPropagation();

    // 忽略单纯按住的修饰键
    if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
      return;
    }

    const mods = [];
    if (e.ctrlKey) mods.push('Ctrl');
    if (e.altKey) mods.push('Alt');
    if (e.shiftKey) mods.push('Shift');
    if (e.metaKey) mods.push('Super');

    let mainKey = e.key;
    if (mainKey === ' ') mainKey = 'Space';
    else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();
    else if (mainKey.startsWith('Arrow')) mainKey = mainKey.replace('Arrow', '');

    const finalKey = mods.length > 0 ? `${mods.join('+')}+${mainKey}` : mainKey;

    capturedHotkey = finalKey;
    hotkeyInput.value = finalKey;
    hotkeyInput.style.color = 'var(--accent-green)';
  });
}

const btnSetHotkey = $('#btn-set-hotkey');
if (btnSetHotkey) {
  btnSetHotkey.addEventListener('click', async () => {
    const ok = await window.cs2api.setHotkey(capturedHotkey);
    const dict = getAppUiDict(currentUiLang);
    if (ok) {
      const msg = (dict && dict.toastHotkeySuccess) ? `${dict.toastHotkeySuccess} "${capturedHotkey}"` : `✓ Hotkey set to "${capturedHotkey}"`;
      showToast(msg);
    } else {
      const msg = (dict && dict.toastHotkeyError) ? dict.toastHotkeyError : `❌ Failed to register hotkey`;
      showToast(msg);
    }
  });
}

// ──────────── 面板显示/隐藏快捷键录制控制 ────────────
const toggleHotkeyInput = $('#setting-toggle-hotkey-input');
let capturedToggleHotkey = 'Insert';

if (toggleHotkeyInput) {
  toggleHotkeyInput.addEventListener('focus', () => {
    const dict = getAppUiDict(currentUiLang);
    toggleHotkeyInput.value = (dict && dict.hotkeyRecording) ? dict.hotkeyRecording : 'Press any key on keyboard...';
    toggleHotkeyInput.style.color = 'var(--accent-red)';
  });

  toggleHotkeyInput.addEventListener('blur', () => {
    toggleHotkeyInput.value = capturedToggleHotkey;
    toggleHotkeyInput.style.color = 'var(--accent-gold)';
  });

  toggleHotkeyInput.addEventListener('keydown', (e) => {
    e.preventDefault();
    e.stopPropagation();

    // 忽略单纯按住的修饰键
    if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
      return;
    }

    const mods = [];
    if (e.ctrlKey) mods.push('Ctrl');
    if (e.altKey) mods.push('Alt');
    if (e.shiftKey) mods.push('Shift');
    if (e.metaKey) mods.push('Super');

    let mainKey = e.key;
    if (mainKey === ' ') mainKey = 'Space';
    else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();
    else if (mainKey.startsWith('Arrow')) mainKey = mainKey.replace('Arrow', '');

    const finalKey = mods.length > 0 ? `${mods.join('+')}+${mainKey}` : mainKey;

    capturedToggleHotkey = finalKey;
    toggleHotkeyInput.value = finalKey;
    toggleHotkeyInput.style.color = 'var(--accent-green)';
  });
}

const btnSetToggleHotkey = $('#btn-set-toggle-hotkey');
if (btnSetToggleHotkey) {
  btnSetToggleHotkey.addEventListener('click', async () => {
    const ok = await window.cs2api.setToggleHotkey(capturedToggleHotkey);
    const dict = getAppUiDict(currentUiLang);
    if (ok) {
      const msg = (dict && dict.toastHotkeySuccess) ? `${dict.toastHotkeySuccess} "${capturedToggleHotkey}"` : `✓ Hotkey set to "${capturedToggleHotkey}"`;
      showToast(msg);
      currentToggleHotkey = capturedToggleHotkey;
      updateTitlebarHint(currentToggleHotkey);
      applyUiLanguage(currentUiLang); // 重新应用语言以刷新关于面板等地方的文字
    } else {
      const msg = (dict && dict.toastHotkeyError) ? dict.toastHotkeyError : `❌ Failed to register hotkey`;
      showToast(msg);
    }
  });
}

if (window.cs2api && window.cs2api.onSetToggleHotkey) {
  window.cs2api.onSetToggleHotkey((hotkey) => {
    currentToggleHotkey = hotkey;
    capturedToggleHotkey = hotkey;
    const toggleHotkeyInput = $('#setting-toggle-hotkey-input');
    if (toggleHotkeyInput) toggleHotkeyInput.value = hotkey;
    updateTitlebarHint(hotkey);
    applyUiLanguage(currentUiLang);
  });
}

// ──────────── 日志监听控制 ────────────
const btnAutoDetectSetting = $('#btn-auto-detect-setting');
if (btnAutoDetectSetting) {
  btnAutoDetectSetting.addEventListener('click', async () => {
    const path = await window.cs2api.autoDetectLog();
    const dict = getAppUiDict(currentUiLang);
    if (path) {
      $('#setting-logpath').value = path;
      $('#log-status').className = 'log-status connected';
      const statusText = $('#status-text');
      if (statusText) statusText.textContent = dict.connectedText;
      showToast(dict.toastAutoDetectSuccess || '✓ Path auto-detected! Click Save to apply');
    } else {
      showToast(dict.toastAutoDetectFail || '❌ console.log not found, please browse manually');
    }
  });
}

const btnBrowseLogpath = $('#btn-browse-logpath');
if (btnBrowseLogpath) {
  btnBrowseLogpath.addEventListener('click', async () => {
    const filePath = await window.cs2api.openLogFileDialog();
    const dict = getAppUiDict(currentUiLang);
    if (filePath) {
      $('#setting-logpath').value = filePath;
      showToast(dict.toastBrowseFile || '✓ File selected! Click Save to apply');
    }
  });
}

$('#btn-set-logpath').addEventListener('click', async () => {
  const path = $('#setting-logpath').value.trim();
  const dict = getAppUiDict(currentUiLang);
  if (path) {
    await window.cs2api.setLogPath(path);
    $('#log-status').className = 'log-status connected';
    const statusText = $('#status-text');
    if (statusText) statusText.textContent = dict.connectedText;
    showToast(dict.toastLogPathSaved || '✓ Path saved successfully!');
  } else {
    showToast('⚠️ Please select or enter console.log path');
  }
});

// 监听战场新消息 (同步保存在大面板历史列表中)
if (window.cs2api && window.cs2api.onNewChat) {
  window.cs2api.onNewChat(async (data) => {
    const { isAll, channelTag, player, message } = data;
    const tagClass = isAll ? 'all' : 'team';
    const tagTitle = isAll ? '[全员·公屏]' : '[队伍·队友]';
    const langBadge = detectLangBadge(message);

    let translated;
    try {
      translated = await window.cs2api.translate(message, 'auto', 'zh');
    } catch {
      translated = message;
    }

    const feed = $('#log-feed');
    if (feed) {
      const empty = feed.querySelector('.log-empty');
      if (empty) empty.remove();

      const msgEl = document.createElement('div');
      msgEl.className = 'log-msg';
      msgEl.innerHTML = `
        <div class="log-msg-header">
          <span class="log-channel ${tagClass}">${tagTitle}</span>
          <span class="hud-lang-tag" style="font-size:9px;background:rgba(255,255,255,0.1);padding:1px 4px;border-radius:3px;">${langBadge}</span>
          <span class="log-player">${escapeHtml(player)}</span>
        </div>
        <div class="log-original">"${escapeHtml(message)}"</div>
        <div class="log-translated">${escapeHtml(translated)}</div>
      `;
      feed.appendChild(msgEl);
      setTimeout(() => {
        feed.scrollTo({ top: feed.scrollHeight, behavior: 'smooth' });
      }, 10);
    }

    const logStatus = $('#log-status');
    if (logStatus) {
      logStatus.className = 'log-status connected';
      $('#log-status .status-text').textContent = '🟢 已连接 console.log';
    }
  });
}

// ──────────── i18n 国际化 UI 渲染 ────────────
let currentUiLang = 'zh-CN';

function applyUiLanguage(lang) {
  const dict = getAppUiDict(lang);
  if (!dict || !dict.appName) return;
  currentUiLang = lang;

  // 1. 标题与导航
  const logoText = $('.logo-text');
  if (logoText) logoText.textContent = dict.appName;

  updateTitlebarHint(currentToggleHotkey);

  const tabSettingsLabel = document.querySelector('.nav-btn[data-tab="settings"] .nav-label');
  if (tabSettingsLabel) tabSettingsLabel.textContent = dict.settingsTab;

  const tabAboutLabel = document.querySelector('.nav-btn[data-tab="about"] .nav-label');
  if (tabAboutLabel) tabAboutLabel.textContent = dict.aboutTab;

  // 2. 系统设置面板
  const panelSettingsTitle = document.querySelector('#tab-settings .panel-header h2');
  if (panelSettingsTitle) panelSettingsTitle.textContent = dict.titleSettings;

  const panelSettingsDesc = document.querySelector('#tab-settings .panel-header .panel-desc');
  if (panelSettingsDesc) panelSettingsDesc.textContent = dict.descSettings;

  const lblUiLang = $('#lbl-ui-lang');
  if (lblUiLang) lblUiLang.textContent = dict.uiLangLabel;

  const lblTargetLang = $('#lbl-target-lang');
  if (lblTargetLang) lblTargetLang.textContent = dict.targetLangLabel;

  const lblOpacity = $('#lbl-opacity');
  if (lblOpacity) lblOpacity.textContent = dict.opacityLabel;

  const lblScale = $('#lbl-scale');
  if (lblScale) lblScale.textContent = dict.scaleLabel;

  const lblHotkey = $('#lbl-hotkey');
  if (lblHotkey) lblHotkey.textContent = dict.hotkeyLabel;

  const lblToggleHotkey = $('#lbl-toggle-hotkey');
  if (lblToggleHotkey) {
    if (lang.startsWith('zh')) {
      lblToggleHotkey.textContent = '游戏内唤醒/隐藏大面板快捷键 (点击下方输入框并按下物理键盘任意键):';
    } else if (lang === 'ru') {
      lblToggleHotkey.textContent = 'Горячая клавиша скрытия/вызова панели (Нажмите клавишу):';
    } else {
      lblToggleHotkey.textContent = 'In-Game Show/Hide Control Panel Hotkey (Click box & press any key):';
    }
  }

  const toggleHotkeyInput = $('#setting-toggle-hotkey-input');
  if (toggleHotkeyInput && dict.hotkeyPlaceholder) {
    toggleHotkeyInput.placeholder = dict.hotkeyPlaceholder;
  }

  const btnSetToggleHotkeyEl = $('#btn-set-toggle-hotkey');
  if (btnSetToggleHotkeyEl) btnSetToggleHotkeyEl.textContent = dict.applyHotkeyBtn;

  const hotkeyInput = $('#setting-hotkey-input');
  if (hotkeyInput && dict.hotkeyPlaceholder) hotkeyInput.placeholder = dict.hotkeyPlaceholder;

  const btnSetHotkey = $('#btn-set-hotkey');
  if (btnSetHotkey) btnSetHotkey.textContent = dict.applyHotkeyBtn;

  const lblLogpath = $('#lbl-logpath');
  if (lblLogpath) lblLogpath.textContent = dict.logPathLabel;

  const btnAutoDetect = $('#btn-auto-detect-setting');
  if (btnAutoDetect) btnAutoDetect.textContent = dict.autoDetectBtn;

  const btnBrowse = $('#btn-browse-logpath');
  if (btnBrowse) btnBrowse.textContent = dict.browseBtn;

  const btnSetLogpath = $('#btn-set-logpath');
  if (btnSetLogpath) btnSetLogpath.textContent = dict.saveBtn;

  const statusText = $('#status-text');
  if (statusText) {
    const isConnected = $('#log-status').classList.contains('connected');
    statusText.textContent = isConnected ? dict.connectedText : dict.disconnectedText;
  }

  const condebugBox = $('#condebug-hint-box');
  if (condebugBox) {
    const codeTag = `<code style="background:rgba(255,255,255,0.1); padding:1px 5px; border-radius:3px; color:var(--accent-gold); font-family:monospace;">-condebug</code>`;
    condebugBox.innerHTML = (dict.condebugHint || '').replace('-condebug', codeTag);
  }

  const settingLogPath = $('#setting-logpath');
  if (settingLogPath && dict.logPathPlaceholder) settingLogPath.placeholder = dict.logPathPlaceholder;

  const btnClose = $('#btn-close');
  if (btnClose && dict.quitBtn) btnClose.title = dict.quitBtn;

  const btnQuitApp = $('#btn-quit-app');
  if (btnQuitApp) btnQuitApp.textContent = dict.quitBtn;

  // 3. 动态渲染目标语言按钮组（根据当前 UI 界面语言进行翻译）
  renderTargetLanguageButtons(lang);

  // 4. 关于面板 (精准单块注入，绝不重复)
  const aboutTitle = $('#about-title');
  if (aboutTitle) aboutTitle.textContent = dict.aboutTab;

  const aboutDesc = $('#about-desc');
  if (aboutDesc) aboutDesc.textContent = dict.aboutDesc;

  const aboutCardBox = $('#about-card-box');
  if (aboutCardBox) {
    let insTitle = (dict.guideInsTitle || '').replace(/Ins|Insert/gi, currentToggleHotkey);
    let insDesc1 = (dict.guideInsDesc1 || '').replace(/Ins|Insert/gi, currentToggleHotkey);
    let insDesc2 = (dict.guideInsDesc2 || '').replace(/Ins|Insert/gi, currentToggleHotkey);
    aboutCardBox.innerHTML = `
      <h3 style="color:var(--accent-gold); margin-bottom:8px;">${dict.guideTitle}</h3>
      <p><strong style="color:var(--accent-green)">${insTitle}</strong></p>
      <p>${insDesc1}</p>
      <p>${insDesc2}</p>
      
      <h3 style="color:var(--accent-ct); margin-top:14px; margin-bottom:8px;">${dict.pasteTitle}</h3>
      <p>${dict.pasteDesc1}</p>
      <p>${dict.pasteDesc2}</p>
    `;
  }

  const authorTag = $('#author-tag');
  if (authorTag && dict.authorTag) authorTag.textContent = dict.authorTag;

  const authorRoleLabel = $('#author-role-label');
  if (authorRoleLabel && dict.authorRole) authorRoleLabel.textContent = dict.authorRole;

  const authorEmailLabel = $('#author-email-label');
  if (authorEmailLabel && dict.authorEmail) authorEmailLabel.textContent = dict.authorEmail;

  const authorQqLabel = $('#author-qq-label');
  if (authorQqLabel && dict.authorQQ) authorQqLabel.textContent = dict.authorQQ;

  const authorStatement = $('#author-statement');
  if (authorStatement && dict.authorStatement) authorStatement.textContent = dict.authorStatement;

  // 打赏区块 i18n
  const donateTitle = $('#donate-title');
  if (donateTitle && dict.donateTitle) donateTitle.textContent = dict.donateTitle;

  const donateSubtitle = $('#donate-subtitle');
  if (donateSubtitle && dict.donateSubtitle) donateSubtitle.textContent = dict.donateSubtitle;

  const donateWechatLabel = $('#donate-wechat-label');
  if (donateWechatLabel && dict.donateWechat) donateWechatLabel.innerHTML = `<span style="color:#07C160;">💚</span> ${dict.donateWechat}`;

  const donateCryptoLabel = $('#donate-crypto-label');
  if (donateCryptoLabel && dict.donateCrypto) donateCryptoLabel.innerHTML = `<span>🔴</span> ${dict.donateCrypto}`;

  // 绑定二维码放大提示
  const zoomHints = document.querySelectorAll('.zoom-hint');
  zoomHints.forEach(hint => {
    if (dict.clickToEnlarge) hint.textContent = dict.clickToEnlarge;
  });

  const qrZoomLabel = $('#qr-zoom-label');
  if (qrZoomLabel) {
    if (lang.startsWith('zh')) {
      qrZoomLabel.textContent = lang === 'zh-TW' ? '點擊任意處關閉' : '点击任意处关闭';
    } else {
      qrZoomLabel.textContent = 'Click anywhere to close';
    }
  }


  const firstRunTitle = $('#first-run-title');
  if (firstRunTitle) firstRunTitle.textContent = dict.firstRunTitle;

  const firstRunDesc = $('#first-run-desc');
  if (firstRunDesc) firstRunDesc.textContent = dict.firstRunDesc;

  const btnConfirmFirstRun = $('#btn-confirm-first-run');
  if (btnConfirmFirstRun) btnConfirmFirstRun.textContent = dict.confirmLangBtn;

  // 同步更新设置面板中的语言按钮激活状态与文字 Badge
  $$('.ui-lang-btn').forEach(btn => {
    const active = btn.dataset.uilang === lang;
    btn.classList.toggle('active', active);
    if (active) {
      const badge = $('#current-ui-badge');
      if (badge) badge.textContent = btn.textContent.trim();
    }
  });
}

// ──────────── UI 界面语言选择控制 ────────────
$$('.ui-lang-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    $$('.ui-lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const uilang = btn.dataset.uilang;
    const badge = $('#current-ui-badge');
    if (badge) badge.textContent = btn.textContent.trim();

    applyUiLanguage(uilang);
    if (window.cs2api && window.cs2api.saveConfig) {
      await window.cs2api.saveConfig({ uiLang: uilang });
    }
    const dicts = window.I18N_DICTIONARY || (typeof I18N_DICTIONARY !== 'undefined' ? I18N_DICTIONARY : null);
    const dict = dicts ? (dicts[uilang] || dicts['zh-CN']) : null;
    showToast(dict && dict.savedToast ? dict.savedToast : `✓ UI Language updated`);
    const group = $('#group-ui-lang');
    if (group) group.classList.remove('open');
  });
});

const btnReopenLangModal = $('#btn-reopen-lang-modal');
if (btnReopenLangModal) {
  btnReopenLangModal.addEventListener('click', () => {
    firstRunModalStep = 1;

    const modal = $('#first-run-modal');
    const firstRunTitle = $('#first-run-title');
    const firstRunDesc = $('#first-run-desc');
    const langOptions = $('.ui-lang-options');
    const guideStep = $('#first-run-guide-step');
    const btnConfirmFirstRun = $('#btn-confirm-first-run');

    const dicts = window.I18N_DICTIONARY || (typeof I18N_DICTIONARY !== 'undefined' ? I18N_DICTIONARY : null);
    const dict = dicts ? (dicts[currentUiLang] || dicts['zh-CN']) : null;

    if (firstRunTitle && dict) firstRunTitle.textContent = dict.firstRunTitle || '请选择软件界面语言 / Choose Interface Language';
    if (firstRunDesc && dict) firstRunDesc.textContent = dict.firstRunDesc || '欢迎使用 CS2 文本翻译工具，请选择您偏好的软件界面语言：';
    if (langOptions) langOptions.style.display = 'block';
    if (guideStep) guideStep.style.display = 'none';
    if (btnConfirmFirstRun && dict) btnConfirmFirstRun.textContent = dict.confirmLangBtn || '确定并进入软件 / Confirm';

    if (modal) modal.style.display = 'flex';
  });
}

// ──────────── 首次启动 Modal 控制 ────────────
const FIRST_RUN_GUIDES = {
  'zh-CN': `
    <h4 style="color:var(--accent-gold); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
      <span>⚠️</span> 请务必配置 CS2 启动参数（核心步骤）
    </h4>
    <p style="margin-bottom:8px;">为了使翻译助手能够读取游戏聊天日志，您需要在 Steam 中开启 CS2 日志输出：</p>
    <ol style="margin-left:16px; margin-bottom:12px; padding:0;">
      <li style="margin-bottom:4px;">打开 <strong>Steam</strong> $\rightarrow$ 右击 <strong>Counter-Strike 2</strong> $\rightarrow$ 选择 <strong>属性 (Properties)</strong>。</li>
      <li style="margin-bottom:4px;">在 <strong>通用 (General)</strong> 页下方的 <strong>启动选项 (Launch Options)</strong> 中添加以下参数：
        <code style="background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px; color:var(--accent-green); font-family:monospace; margin-left:4px;">-condebug</code>
      </li>
      <li style="color:var(--text-muted); font-size:11px;"><em>(注意：若已有其他参数，用空格隔开即可，例如: -novid -condebug)</em></li>
    </ol>
    <h4 style="color:var(--accent-ct); margin-bottom:6px;">🖥️ 建议游戏视频设置：</h4>
    <p>游戏内的 <strong>显示模式 (Display Mode)</strong> 请设置为 <strong>“无边框窗口 (Borderless Windowed)”</strong>，以便在游戏内打字呼出悬浮窗时平滑不闪屏。</p>
  `,
  'zh-TW': `
    <h4 style="color:var(--accent-gold); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
      <span>⚠️</span> 請務必配置 CS2 啟動參數（核心步驟）
    </h4>
    <p style="margin-bottom:8px;">為了使翻譯助手能够讀取遊戲聊天日誌，您需要在 Steam 中開啟 CS2 日誌輸出：</p>
    <ol style="margin-left:16px; margin-bottom:12px; padding:0;">
      <li style="margin-bottom:4px;">打開 <strong>Steam</strong> $\rightarrow$ 右擊 <strong>Counter-Strike 2</strong> $\rightarrow$ 選擇 <strong>屬性 (Properties)</strong>。</li>
      <li style="margin-bottom:4px;">在 <strong>通用 (General)</strong> 頁下方的 <strong>啟動選項 (Launch Options)</strong> 中添加以下參數：
        <code style="background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px; color:var(--accent-green); font-family:monospace; margin-left:4px;">-condebug</code>
      </li>
      <li style="color:var(--text-muted); font-size:11px;"><em>(注意：若已有其他參數，用空格隔開即可，例如: -novid -condebug)</em></li>
    </ol>
    <h4 style="color:var(--accent-ct); margin-bottom:6px;">🖥️ 建議遊戲視頻設置：</h4>
    <p>遊戲內的 <strong>顯示模式 (Display Mode)</strong> 請設置為 <strong>“無邊框窗口 (Borderless Windowed)”</strong>，以便在遊戲內打字呼出懸浮窗時平滑不閃屏。</p>
  `,
  'en': `
    <h4 style="color:var(--accent-gold); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
      <span>⚠️</span> Enable CS2 Launch Options (Required)
    </h4>
    <p style="margin-bottom:8px;">To allow the translator to read game logs, please enable debugging in Steam:</p>
    <ol style="margin-left:16px; margin-bottom:12px; padding:0;">
      <li style="margin-bottom:4px;">Open <strong>Steam</strong> $\rightarrow$ Right-click <strong>Counter-Strike 2</strong> $\rightarrow$ <strong>Properties</strong>.</li>
      <li style="margin-bottom:4px;">Under <strong>General</strong> tab, scroll down to <strong>Launch Options</strong> and add:
        <code style="background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px; color:var(--accent-green); font-family:monospace; margin-left:4px;">-condebug</code>
      </li>
      <li style="color:var(--text-muted); font-size:11px;"><em>(Separate from other options with a space, e.g., -novid -condebug)</em></li>
    </ol>
    <h4 style="color:var(--accent-ct); margin-bottom:6px;">🖥️ Recommended Display Settings:</h4>
    <p>Set CS2 <strong>Display Mode</strong> to <strong>"Borderless Windowed"</strong> for a seamless overlay experience.</p>
  `,
  'ru': `
    <h4 style="color:var(--accent-gold); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
      <span>⚠️</span> Настройка параметров запуска CS2 (Обязательно)
    </h4>
    <p style="margin-bottom:8px;">Чтобы переводчик мог считывать чат игры, включите отладку в Steam:</p>
    <ol style="margin-left:16px; margin-bottom:12px; padding:0;">
      <li style="margin-bottom:4px;">Откройте <strong>Steam</strong> $\rightarrow$ Кликните правой кнопкой на <strong>Counter-Strike 2</strong> $\rightarrow$ <strong>Свойства</strong>.</li>
      <li style="margin-bottom:4px;">Во вкладке <strong>Общие</strong> прокрутите вниз до <strong>Параметров запуска</strong> и добавьте:
        <code style="background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px; color:var(--accent-green); font-family:monospace; margin-left:4px;">-condebug</code>
      </li>
      <li style="color:var(--text-muted); font-size:11px;"><em>(Отделяйте от других параметров пробелом, например: -novid -condebug)</em></li>
    </ol>
    <h4 style="color:var(--accent-ct); margin-bottom:6px;">🖥️ Рекомендуемые настройки:</h4>
    <p>Установите режим отображения CS2 на <strong>«Полноэкранный в окне (Borderless Windowed)»</strong>.</p>
  `
};

let selectedModalUiLang = 'zh-CN';
let firstRunModalStep = 1;

$$('.ui-lang-option-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    $$('.ui-lang-option-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedModalUiLang = btn.dataset.uilang;
    applyUiLanguage(selectedModalUiLang);
    if (window.cs2api && window.cs2api.saveConfig) {
      await window.cs2api.saveConfig({ uiLang: selectedModalUiLang });
    }
  });
});

const btnCloseFirstRun = $('#btn-close-first-run');
if (btnCloseFirstRun) {
  btnCloseFirstRun.addEventListener('click', () => window.cs2api.quitApp());
}

const btnConfirmFirstRun = $('#btn-confirm-first-run');
if (btnConfirmFirstRun) {
  btnConfirmFirstRun.addEventListener('click', async () => {
    if (firstRunModalStep === 1) {
      applyUiLanguage(selectedModalUiLang);

      const firstRunTitle = $('#first-run-title');
      const firstRunDesc = $('#first-run-desc');
      const langOptions = $('.ui-lang-options');
      const guideStep = $('#first-run-guide-step');

      if (firstRunTitle) {
        if (selectedModalUiLang.startsWith('zh')) {
          firstRunTitle.textContent = '⚙️ 首次运行设置引导';
        } else if (selectedModalUiLang === 'ru') {
          firstRunTitle.textContent = '⚙️ Руководство по первоначальной настройке';
        } else {
          firstRunTitle.textContent = '⚙️ First-Run Setup Guide';
        }
      }

      if (firstRunDesc) {
        if (selectedModalUiLang.startsWith('zh')) {
          firstRunDesc.textContent = '为了确保翻译功能 100% 正常运行，请完成以下配置：';
        } else if (selectedModalUiLang === 'ru') {
          firstRunDesc.textContent = 'Пожалуйста, выполните следующие настройки, чтобы переводчик работал правильно:';
        } else {
          firstRunDesc.textContent = 'To ensure the translator works 100% correctly, please complete this setup:';
        }
      }

      if (langOptions) langOptions.style.display = 'none';
      if (guideStep) {
        guideStep.innerHTML = FIRST_RUN_GUIDES[selectedModalUiLang] || FIRST_RUN_GUIDES['en'];
        guideStep.style.display = 'block';
      }

      if (selectedModalUiLang.startsWith('zh')) {
        btnConfirmFirstRun.textContent = '我已配置好，进入助手 / Ready, let\'s play!';
      } else if (selectedModalUiLang === 'ru') {
        btnConfirmFirstRun.textContent = 'Настройка завершена, запустить!';
      } else {
        btnConfirmFirstRun.textContent = 'I\'m ready, launch the translator!';
      }

      firstRunModalStep = 2;
    } else {
      if (window.cs2api && window.cs2api.saveConfig) {
        await window.cs2api.saveConfig({ uiLang: selectedModalUiLang });
      }
      const modal = $('#first-run-modal');
      if (modal) modal.style.display = 'none';
      showToast(`✓ Welcome! Language set to ${selectedModalUiLang}`);
    }
  });
}

// ──────────── 初始化配置恢复 (从 config.json 恢复所有记忆项) ────────────
async function initConfig() {
  if (!window.cs2api || !window.cs2api.getConfig) return;
  const cfg = await window.cs2api.getConfig();
  if (!cfg) return;

  // 0. 恢复保存的面板隐藏/显示快捷键
  if (cfg.toggleHotkey) {
    capturedToggleHotkey = cfg.toggleHotkey;
    currentToggleHotkey = cfg.toggleHotkey;
    const toggleHotkeyInput = $('#setting-toggle-hotkey-input');
    if (toggleHotkeyInput) toggleHotkeyInput.value = cfg.toggleHotkey;
  }

  // 1. 检查首次启动 (uiLang 为空)
  if (!cfg.uiLang) {
    const modal = $('#first-run-modal');
    if (modal) modal.style.display = 'flex';
  } else {
    applyUiLanguage(cfg.uiLang);
    $$('.ui-lang-btn').forEach(btn => {
      const active = btn.dataset.uilang === cfg.uiLang;
      btn.classList.toggle('active', active);
      if (active) {
        const badge = $('#current-ui-badge');
        if (badge) badge.textContent = btn.textContent.trim();
      }
    });
  }

  // 2. 恢复保存的物理热键
  if (cfg.hotkey) {
    capturedHotkey = cfg.hotkey;
    if (hotkeyInput) hotkeyInput.value = cfg.hotkey;
  }

  // 3. 恢复透明度
  if (cfg.opacity) {
    const opacityPct = Math.round(cfg.opacity * 100);
    const opacityInput = $('#setting-opacity');
    if (opacityInput) opacityInput.value = opacityPct;
    const opacityValue = $('#opacity-value');
    if (opacityValue) opacityValue.textContent = `${opacityPct}%`;
  }

  // 4. 恢复尺寸缩放
  if (cfg.scale) {
    const scaleInput = $('#setting-scale');
    if (scaleInput) scaleInput.value = cfg.scale;
    const scaleValue = $('#scale-value');
    if (scaleValue) scaleValue.textContent = `${cfg.scale}%`;
  }

  // 5. 恢复目标翻译语言
  if (cfg.targetLang) {
    currentTargetCode = cfg.targetLang;
    renderTargetLanguageButtons(cfg.uiLang || 'zh-CN');
  }

  // 6. 恢复 console.log 路径
  if (cfg.logPath) {
    const logpathInput = $('#setting-logpath');
    if (logpathInput) logpathInput.value = cfg.logPath;
    const logStatus = $('#log-status');
    if (logStatus) {
      logStatus.className = 'log-status connected';
      const dict = getAppUiDict(currentUiLang);
      const statusText = $('#status-text');
      if (statusText) statusText.textContent = dict.connectedText;
    }
  }
}

initConfig();

document.addEventListener('DOMContentLoaded', () => {
  if (window.cs2api && window.cs2api.autoDetectLog) {
    window.cs2api.autoDetectLog().then(path => {
      if (path) {
        $('#log-status').className = 'log-status connected';
        const dict = getAppUiDict(currentUiLang);
        const statusText = $('#status-text');
        if (statusText) statusText.textContent = dict.connectedText;
        $('#setting-logpath').value = path;
      }
    });
  }
});

function getEventAccelerator(e) {
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
    return null;
  }
  const mods = [];
  if (e.ctrlKey) mods.push('Ctrl');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (e.metaKey) mods.push('Super');

  let mainKey = e.key;
  if (mainKey === ' ') mainKey = 'Space';
  else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();
  else if (mainKey.startsWith('Arrow')) mainKey = mainKey.replace('Arrow', '');
  if (mainKey === 'Ins') mainKey = 'Insert';
  if (mainKey === 'Del') mainKey = 'Delete';
  if (mainKey === 'Esc') mainKey = 'Escape';

  return mods.length > 0 ? `${mods.join('+')}+${mainKey}` : mainKey;
}

// 本地按键监听，作为全局快捷键可能失效时的备用机制（动态匹配用户配置）
document.addEventListener('keydown', (e) => {
  const acc = getEventAccelerator(e);
  if (acc && acc.toLowerCase() === currentToggleHotkey.toLowerCase()) {
    e.preventDefault();
    if (window.cs2api && window.cs2api.toggleMainWindow) {
      window.cs2api.toggleMainWindow();
    }
  }
});
