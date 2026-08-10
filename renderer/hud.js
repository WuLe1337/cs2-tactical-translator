// ═══════════════════════════════════════════════════════════════
//  CS2 战术翻译助手 — 极简小悬浮框 HUD 逻辑
// ═══════════════════════════════════════════════════════════════

let currentLang = 'en';
let currentUiLang = 'zh-CN';
let currentHotkey = 'F7';
let currentToggleHotkey = 'Insert';

const HOTKEY_PREFIX_MAP = {
  'zh-CN': '按 {key} 输入',
  'zh-TW': '按 {key} 輸入',
  'en': 'Press {key} to input ',
  'ru': 'Нажмите {key} для ввода ',
  'pt': 'Pressione {key} para digitar ',
  'es': 'Presione {key} para escribir ',
  'de': 'Drücken Sie {key} zum Eingeben ',
  'fr': 'Appuyez sur {key} pour saisir ',
  'pl': 'Naciśnij {key}, aby wprowadzić ',
  'tr': 'Giriş yapmak için {key} tuşuna basın ',
  'ja': '{key} を押して入力 ',
  'ko': '{key} 누르고 입력 ',
};

function getHotkeyPrefix(lang, key) {
  const template = HOTKEY_PREFIX_MAP[lang] || HOTKEY_PREFIX_MAP['en'] || 'Press {key} to input ';
  return template.replace('{key}', key);
}

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function getUiDict() {
  const dicts = window.I18N_DICTIONARY || (typeof I18N_DICTIONARY !== 'undefined' ? I18N_DICTIONARY : null);
  if (!dicts) return {};
  return dicts[currentUiLang] || dicts['zh-CN'] || dicts['en'] || {};
}

// Toast 提示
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

// 监听模式切换 (对局模式 vs 控制面板模式)
if (window.cs2api && window.cs2api.onStateChange) {
  window.cs2api.onStateChange((mode) => {
    if (mode === 'game') {
      document.body.classList.add('in-game');
      document.body.classList.remove('in-settings');
    } else {
      document.body.classList.remove('in-game');
      document.body.classList.add('in-settings');
    }
  });
}

// 初始默认进入设置模式 (匹配软件首次启动时 Ins 大面板显示的初始状态)
document.body.classList.add('in-settings');

// 自动识别原语言标签 (按 UI 语言动态调整)
function detectLangBadge(text) {
  const dict = getUiDict();
  if (!text) return dict.langBadgeEn || '[English]';
  if (/[\u0400-\u04FF]/.test(text)) return dict.langBadgeRu || '[Russian]';
  if (/[\u3040-\u30FF]/.test(text)) return dict.langBadgeJa || '[Japanese]';
  if (/[\uAC00-\uD7AF]/.test(text)) return dict.langBadgeKo || '[Korean]';
  if (/[\u4E00-\u9FA5]/.test(text)) return dict.langBadgeZh || '[Chinese]';
  if (/[ñáéíóúçãõ]/i.test(text)) return dict.langBadgeEs || '[Spanish/PT]';
  return dict.langBadgeEn || '[English]';
}

// 监听控制面板推送的目标翻译语言
if (window.cs2api && window.cs2api.onSetTargetLang) {
  window.cs2api.onSetTargetLang((lang) => {
    if (lang) currentLang = lang;
  });
}

// 监听全局快捷键唤醒：自动聚焦输入框并解除穿透
if (window.cs2api && window.cs2api.onFocusInput) {
  window.cs2api.onFocusInput(() => {
    const input = $('#hud-input');
    if (input) {
      input.focus();
      input.select();
    }
  });
}

// 打字翻译并自动复制，敲回车瞬间 0 毫秒释放键盘控制归还 CS2
async function doHudTranslate() {
  const input = $('#hud-input');
  const text = input.value.trim();

  // ⚡️ 核心电竞优化：按回车的 0 毫秒立刻清空输入框并释放键盘焦点！
  // 零延迟将 W/A/S/D 身法移动控制权完全交还给 CS2 游戏，后台静默异步请求 AI 翻译
  input.value = '';
  input.blur();
  if (window.cs2api && window.cs2api.setIgnoreMouse) {
    window.cs2api.setIgnoreMouse(true);
  }
  if (window.cs2api && window.cs2api.restoreGameFocus) {
    window.cs2api.restoreGameFocus();
  }

  if (text) {
    try {
      const translated = await window.cs2api.translate(text, 'auto', currentLang);
      await window.cs2api.clipboardWrite(translated);
      const dict = getUiDict();
      showToast(dict.toastTranslated || '✓ Copied to clipboard! Press U/Y + Ctrl+V to send');
    } catch (err) {
      showToast(`❌ Translation Timeout`);
    }
  }
}

$('#hud-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    doHudTranslate();
  } else if (e.key === 'Escape') {
    // 按 Esc 退出打字并恢复鼠标穿透
    $('#hud-input').blur();
    if (window.cs2api && window.cs2api.setIgnoreMouse) {
      window.cs2api.setIgnoreMouse(true);
    }
    if (window.cs2api && window.cs2api.restoreGameFocus) {
      window.cs2api.restoreGameFocus();
    }
  }
});
const btnSend = $('#hud-btn-send');
if (btnSend) {
  btnSend.addEventListener('click', doHudTranslate);
}



// 监听战场新消息 (实时在小悬浮框弹出)
if (window.cs2api && window.cs2api.onNewChat) {
  window.cs2api.onNewChat(async (data) => {
    const { isAll, channelTag, player, message } = data;
    const isAllChannel = isAll;
    const tagClass = isAllChannel ? 'all' : 'team';
    
    const dict = getUiDict();
    const tagTitle = isAllChannel ? (dict.tagAll || '[ALL]') : (dict.tagTeam || '[TEAM]');
    const langBadge = detectLangBadge(message);

    // 战场消息接收后自动翻译为当前 UI 界面语言
    let targetChatLang = currentUiLang.split('-')[0];
    let translated;
    try {
      translated = await window.cs2api.translate(message, 'auto', targetChatLang);
    } catch {
      translated = message;
    }

    const feed = $('#hud-feed');
    if (feed) {

      const item = document.createElement('div');
      item.className = `hud-msg-item ${tagClass}`;
      item.innerHTML = `
        <div>
          <span class="hud-msg-tag ${isAllChannel ? 'hud-tag-all' : 'hud-tag-team'}">${tagTitle}</span>
          <span class="hud-lang-tag">${langBadge}</span>
          <strong style="color:var(--accent-gold);">${escapeHtml(player)}:</strong>
          <span style="color:var(--text-secondary); margin-left:2px;">"${escapeHtml(message)}"</span>
        </div>
        <div class="hud-msg-trans">${escapeHtml(translated)}</div>
      `;
      feed.appendChild(item);
      feed.scrollTop = feed.scrollHeight;

      // 💥 战场消息在弹出 7 秒后自动平滑淡出并移除，保持 HUD 清爽全透明
      setTimeout(() => {
        item.classList.add('fade-out');
        setTimeout(() => {
          if (item.parentNode) {
            item.parentNode.removeChild(item);
          }
        }, 400);
      }, 7000);
    }
  });
}

function updateHudPlaceholder(uilang) {
  if (uilang && typeof uilang === 'string' && uilang.trim()) {
    currentUiLang = uilang;
  }
  const dict = getUiDict();

  const input = document.getElementById('hud-input');
  if (input) {
    let basePlaceholder = (dict && dict.inputPlaceholder) ? dict.inputPlaceholder : "Type text... Press Enter to translate & auto-copy";
    
    // 智能剔除冗余字词，使得拼接出的整句非常自然（如 "按 7 输入消息..."）
    if (currentUiLang.startsWith('zh') && basePlaceholder.startsWith('输入消息')) {
      basePlaceholder = basePlaceholder.replace('输入消息', '消息');
    } else if (currentUiLang === 'en' && basePlaceholder.startsWith('Type text')) {
      basePlaceholder = basePlaceholder.replace('Type text', 'text');
    } else if (currentUiLang === 'ja' && basePlaceholder.startsWith('テキストを入力')) {
      basePlaceholder = basePlaceholder.replace('テキストを入力', 'テキスト');
    } else if (currentUiLang === 'ko' && basePlaceholder.startsWith('텍스트 입력')) {
      basePlaceholder = basePlaceholder.replace('텍스트 입력', '텍스트');
    } else if (currentUiLang === 'ru' && basePlaceholder.startsWith('Введите текст')) {
      basePlaceholder = basePlaceholder.replace('Введите текст', 'текст');
    } else if (currentUiLang === 'pt' && basePlaceholder.startsWith('Digite o texto')) {
      basePlaceholder = basePlaceholder.replace('Digite o texto', 'texto');
    } else if (currentUiLang === 'es' && basePlaceholder.startsWith('Escriba texto')) {
      basePlaceholder = basePlaceholder.replace('Escriba texto', 'texto');
    } else if (currentUiLang === 'de' && basePlaceholder.startsWith('Text eingeben')) {
      basePlaceholder = basePlaceholder.replace('Text eingeben', 'Text');
    } else if (currentUiLang === 'fr' && basePlaceholder.startsWith('Tapez du texte')) {
      basePlaceholder = basePlaceholder.replace('Tapez du texte', 'du texte');
    } else if (currentUiLang === 'pl' && basePlaceholder.startsWith('Wpisz tekst')) {
      basePlaceholder = basePlaceholder.replace('Wpisz tekst', 'tekst');
    } else if (currentUiLang === 'tr' && basePlaceholder.startsWith('Metin yazın')) {
      basePlaceholder = basePlaceholder.replace('Metin yazın', 'metin');
    }

    const prefix = getHotkeyPrefix(currentUiLang, currentHotkey);
    input.placeholder = prefix + basePlaceholder;
  }

  const grip = document.querySelector('.hud-grip');
  if (grip && dict && dict.hudGripTitle) {
    grip.title = dict.hudGripTitle;
  }
}

if (window.cs2api) {
  // 监听来自主面板的界面语言切换事件
  if (window.cs2api.onSetUiLang) {
    window.cs2api.onSetUiLang((lang) => {
      if (lang) updateHudPlaceholder(lang);
    });
  }

  // 监听热键变更事件
  if (window.cs2api.onSetHotkey) {
    window.cs2api.onSetHotkey((hotkey) => {
      if (hotkey) {
        currentHotkey = hotkey;
        updateHudPlaceholder();
      }
    });
  }

  // 监听打字框获得焦点事件
  if (window.cs2api.onFocusInput) {
    window.cs2api.onFocusInput(() => {
      window.cs2api.getConfig().then(cfg => {
        if (cfg) {
          if (cfg.hotkey) currentHotkey = cfg.hotkey;
          if (cfg.uiLang) updateHudPlaceholder(cfg.uiLang);
        }
      });
    });
  }

  // 初始加载配置
  if (window.cs2api.getConfig) {
    window.cs2api.getConfig().then(cfg => {
      if (cfg) {
        if (cfg.hotkey) currentHotkey = cfg.hotkey;
        if (cfg.toggleHotkey) currentToggleHotkey = cfg.toggleHotkey;
        if (cfg.uiLang) {
          updateHudPlaceholder(cfg.uiLang);
        } else {
          updateHudPlaceholder('zh-CN');
        }
      }
    });
  }

  if (window.cs2api.onSetToggleHotkey) {
    window.cs2api.onSetToggleHotkey((hotkey) => {
      currentToggleHotkey = hotkey;
    });
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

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
