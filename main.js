const { app, BrowserWindow, ipcMain, clipboard, screen, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');

// Chromium 级别忽略 SSL 证书错误
app.commandLine.appendSwitch('ignore-certificate-errors');

let mainWindow = null; // 大主控面板
let hudWindow = null;  // 小常驻悬浮框
let logWatcher = null;
let lastLogSize = 0;
let logPath = '';
let currentTypingHotkey = 'Alt+T';
let currentToggleHotkey = 'Insert';
let tempVbsPath = '';
let isQuitting = false;
let togglePanel = null;

// 单例锁检测：确保只有一个实例运行，防止后台多实例导致全局快捷键注册失败
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      if (!mainWindow.isVisible()) {
        mainWindow.show();
        if (hudWindow && !hudWindow.isDestroyed()) {
          hudWindow.setIgnoreMouseEvents(false);
          hudWindow.webContents.send('hud:state-change', 'settings');
        }
      }
      mainWindow.focus();
    } else {
      createMainWindowInstance();
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
      if (hudWindow && !hudWindow.isDestroyed()) {
        hudWindow.setIgnoreMouseEvents(false);
        hudWindow.webContents.send('hud:state-change', 'settings');
      }
    }
  });
}

// ═══════════════════════════════════════════════
//  配置记忆与持久化存储 (config.json)
// ═══════════════════════════════════════════════

const getConfigPath = () => path.join(app.getPath('userData'), 'cs2_translator_config.json');

const DEFAULT_CONFIG = {
  hotkey: 'F7',
  toggleHotkey: 'Insert',
  targetLang: 'en',
  uiLang: '', // 留空触发首次启动 UI 界面语言选择
  opacity: 0.9,
  scale: 100,
  logPath: '',
};

function loadConfig() {
  try {
    const p = getConfigPath();
    if (fs.existsSync(p)) {
      const data = fs.readFileSync(p, 'utf8');
      return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    }
  } catch (e) {
    console.log('Load config failed:', e.message);
  }
  return { ...DEFAULT_CONFIG };
}

function saveConfig(cfg) {
  try {
    const p = getConfigPath();
    const current = loadConfig();
    const updated = { ...current, ...cfg };
    fs.writeFileSync(p, JSON.stringify(updated, null, 2), 'utf8');
    return updated;
  } catch (e) {
    console.log('Save config failed:', e.message);
    return null;
  }
}

// ═══════════════════════════════════════════════
//  窗口创建 (双窗口架构: 主控面板 + 常驻小悬浮框)
// ═══════════════════════════════════════════════

function createMainWindowInstance() {
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  mainWindow = new BrowserWindow({
    width: 480,
    height: 540,
    x: width - 880,
    y: 40,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: true,
    minimizable: true,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.setAlwaysOnTop(true, 'screen-saver');

  // 阻止 mainWindow 被销毁，只进行隐藏，除非应用正在退出
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      // 大面板隐藏 -> 小悬浮框开启 100% 鼠标穿透 (进入游戏战场对局模式)
      if (hudWindow && !hudWindow.isDestroyed()) {
        hudWindow.setIgnoreMouseEvents(true, { forward: true });
        hudWindow.webContents.send('hud:state-change', 'game');
      }
    }
  });
}

function createWindows() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const cfg = loadConfig();

  // 1. 常驻小悬浮框 (HUD Widget — 电竞无缝切焦层级)
  hudWindow = new BrowserWindow({
    width: 360,
    height: 230,
    x: width - 380,
    y: 40,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true, // 不占用任务栏，避免焦点冲突
    resizable: true,
    minimizable: false,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  hudWindow.loadFile(path.join(__dirname, 'renderer', 'hud.html'));
  hudWindow.setAlwaysOnTop(true, 'screen-saver', 1);
  hudWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // 默认启动时大面板开启：小悬浮框允许鼠标点击（调参/拖拽模式）
  hudWindow.setIgnoreMouseEvents(false);
  hudWindow.webContents.on('did-finish-load', () => {
    const freshCfg = loadConfig();
    hudWindow.webContents.send('hud:state-change', 'settings');
    if (freshCfg.opacity) hudWindow.setOpacity(freshCfg.opacity);
    if (freshCfg.targetLang) hudWindow.webContents.send('hud:set-target-lang', freshCfg.targetLang);
    hudWindow.webContents.send('hud:set-hotkey', freshCfg.hotkey || '7');
    hudWindow.webContents.send('hud:set-ui-lang', freshCfg.uiLang || 'zh-CN');
  });

  // 2. 设置主控制面板 (大窗口 — 按 Insert 键唤醒/隐藏)
  createMainWindowInstance();

  // 默认启动时尝试自动查找日志路径
  const defaultLog = findDefaultLogPath();
  if (defaultLog) {
    startLogWatcher(defaultLog);
  }
}

// ═══════════════════════════════════════════════
//  console.log 日志监听与敌我解析
// ═══════════════════════════════════════════════

function findDefaultLogPath() {
  // 1. 优先尝试从 Windows 注册表精确读取 Steam 安装路径
  try {
    const { execSync } = require('child_process');
    const stdout = execSync('reg query HKCU\\Software\\Valve\\Steam /v SteamPath', { encoding: 'utf8' });
    const match = stdout.match(/SteamPath\s+REG_SZ\s+(.+)/i);
    if (match && match[1]) {
      const steamPath = match[1].trim();
      const cs2LogPath = path.join(steamPath, 'steamapps', 'common', 'Counter-Strike Global Offensive', 'game', 'csgo', 'console.log');
      if (fs.existsSync(cs2LogPath)) {
        return cs2LogPath;
      }
    }
  } catch (e) {}

  // 2. 备用常见的盘符目录
  const possiblePaths = [
    'F:\\steam\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'D:\\Steam\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'D:\\SteamLibrary\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'E:\\Steam\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'E:\\SteamLibrary\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'F:\\Steam\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
    'F:\\SteamLibrary\\steamapps\\common\\Counter-Strike Global Offensive\\game\\csgo\\console.log',
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) return p;
  }
  return '';
}

function parseChatLine(line) {
  if (!line || typeof line !== 'string') return null;

  // 1. 剥离 CS2 时间戳与 Unicode 控制字符 (\u200E, \u200F 等)
  const cleanLine = line.replace(/^\d{2}\/\d{2}\s+\d{2}:\d{2}:\d{2}\s+/, '').replace(/[\u200E\u200F]/g, '').trim();

  // 2. 彻底过滤 CS2 引擎提示日志 (ChangeGameUIState, [Networking], [Server], [Client] 等)
  if (!cleanLine || 
      cleanLine.startsWith('ChangeGameUIState') ||
      cleanLine.startsWith('[Networking]') ||
      cleanLine.startsWith('[Server]') ||
      cleanLine.startsWith('[Client]') ||
      cleanLine.startsWith('[SignonState]') ||
      cleanLine.startsWith('[NetSteamConn]') ||
      cleanLine.startsWith('[SteamNetSockets]') ||
      cleanLine.startsWith('[RenderPipelineCsgo]') ||
      cleanLine.startsWith('[Prediction]') ||
      cleanLine.startsWith('ClientPutInServer') ||
      cleanLine.startsWith('WriteSteamRemoteStorageFileAsync') ||
      cleanLine.includes('---')) {
    return null;
  }

  // 3. CS2 真实玩家聊天正则 (兼容 [ALL], [TEAM], [T], [CT]，兼容全角冒号 ： 与半角冒号 :, 兼容地图报点 @/﹫)
  const chatRegex = /^\*?(?:DEAD|死亡)?\*?\s*\[(ALL|TEAM|T|CT)\]\s*(.+?)(?:[\@\﹫].+?)?\s*[:：]\s*(.+)$/i;

  const m = cleanLine.match(chatRegex);
  if (m && m[3]) {
    const channelRaw = m[1].toUpperCase();
    const isAll = (channelRaw === 'ALL');
    const player = m[2].trim();
    const message = m[3].trim();

    return {
      isAll: isAll,
      channelTag: isAll ? '[全员·公屏]' : '[队伍·队友]',
      player: player,
      message: message
    };
  }

  return null;
}

function startLogWatcher(filePath) {
  if (logWatcher) {
    clearInterval(logWatcher);
    logWatcher = null;
  }

  logPath = filePath;
  if (!filePath || !fs.existsSync(filePath)) return;

  try {
    const stats = fs.statSync(filePath);
    lastLogSize = stats.size;
  } catch (e) {
    lastLogSize = 0;
  }

  logWatcher = setInterval(() => {
    try {
      const stats = fs.statSync(filePath);
      if (stats.size > lastLogSize) {
        const fd = fs.openSync(filePath, 'r');
        const buffer = Buffer.alloc(stats.size - lastLogSize);
        fs.readSync(fd, buffer, 0, buffer.length, lastLogSize);
        fs.closeSync(fd);
        lastLogSize = stats.size;

        const newText = buffer.toString('utf-8');
        const lines = newText.split('\n').filter(l => l.trim());

        for (const line of lines) {
          const parsed = parseChatLine(line);
          if (parsed) {
            // 双窗口广播战场聊天消息
            if (hudWindow && !hudWindow.isDestroyed()) {
              hudWindow.webContents.send('log:new-chat', parsed);
            }
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('log:new-chat', parsed);
            }
          }
        }
      } else if (stats.size < lastLogSize) {
        lastLogSize = 0;
      }
    } catch (e) {
      // 正在写入跳过
    }
  }, 500);
}

// ═══════════════════════════════════════════════
//  Node.js https 直连 100% 动态 AI 翻译引擎
// ═══════════════════════════════════════════════

// ═══════════════════════════════════════════════
//  CS2 专属电竞缩写与黑话词典 (避免 AI 通用硬翻译)
// ═══════════════════════════════════════════════

// ═══════════════════════════════════════════════
//  CS2 全维度电竞缩写与地道战术黑话全表
// ═══════════════════════════════════════════════

// ═══════════════════════════════════════════════
//  CS2 超级百级电竞战术俚语 · 武器 · 地图报点大词典
// ═══════════════════════════════════════════════

const CS2_INCOMING_SLANG = {
  // ────── 打招呼 / 夸奖 / 礼貌 ──────
  'nc': '漂亮！(Nice)',
  'nt': '打得好/差一点 (Nice Try)',
  'nt nt': '尽力了兄弟 (Nice Try)',
  'ns': '好枪！(Nice Shot)',
  'ns bro': '好枪啊兄弟！',
  'gj': '干得漂亮 (Good Job)',
  'gh': '半场打得不错 (Good Half)',
  'glhf': '祝好运玩的开心 (GLHF)',
  'gl hf': '祝好运玩的开心 (GLHF)',
  'gg': '好局 (Good Game)',
  'ggs': '好局好局 (Good Games)',
  'ggwp': '打得好/好局 (GGWP)',
  'gg wp': '打得好/好局 (GGWP)',
  'wp': '打得好 (Well Played)',
  'wp wp': '打得真好！',
  'ez': '轻轻松松 (Easy Game)',
  'ggez': '轻松拿下 (GG EZ)',
  'ez game': '轻轻松松',
  'mb': '我的锅 (My Bad)',
  'my bad': '我的锅 (My Bad)',
  'sry': '不好意思/抱歉',
  'srry': '不好意思/抱歉',
  'sorry': '不好意思/抱歉',
  'ty': '谢谢',
  'thx': '谢谢',
  'thanks': '谢谢',
  'np': '没问题/不用谢',
  'np bro': '没事兄弟',
  'yw': '不用谢',
  'brb': '马上回来 (BRB)',
  'afk': '挂机中 (AFK)',
  'dc': '掉线了',
  're': '重新连接',
  'insane': '太神了/秀傻了',
  'crazy': '疯了吧/神级发挥',
  'nasty': '太狠了/太秀了',
  'clean': '干净利落的击杀',
  'crispy': '枪法极清脆定位精准',
  'unlucky': '运气太差了',
  'bad luck': '太倒霉了',
  'bad timing': '抓空当Timing太背',
  'nice timing': 'Timing抓得太准了',

  // ────── 战术指令与经济 ──────
  'eco': 'ECO纯省钱局',
  'eco round': 'ECO纯省钱局',
  'nice eco': 'ECO局翻盘漂亮',
  'force': '强买局',
  'force buy': '强买局',
  'nice force': '强买局打得好',
  'full buy': '全买满配局',
  'save': '保枪',
  'save gun': '保枪',
  'save round': '保枪局',
  'drop': '发枪',
  'drop me': '给我发枪',
  'drop awp': '给我发AWP',
  'drop ak': '给我发AK',
  'drop m4': '给我发M4',
  'buy me': '帮我买一把',
  'i buy you': '我给你买枪',
  'hero awp': '英雄AWP',
  'glass cannon': '裸躯AWP(无甲狙)',
  'full armor': '满头甲',
  'kevlar': '买护甲',
  'rush b': '冲B！',
  'rushb': '冲B！',
  'rush a': '冲A！',
  'rusha': '冲A！',
  'go b': '走B',
  'go a': '走A',
  'go mid': '走中路',
  'rotate': '转点',
  'rotate a': '转A',
  'rotate b': '转B',
  'retake': '回防打回来',
  'retake a': '回防A',
  'retake b': '回防B',
  'fake': '假打/做假动作',
  'fake a': '假打A',
  'fake b': '假打B',
  'hold': '架枪守住',
  'hold a': '守A',
  'hold b': '守B',
  'hold mid': '守中路',
  'push': '压上/前压',
  'push mid': '前压中路',
  'push b': '前压B',
  'push a': '前压A',
  'stack': '重防/全赌一个点',
  'stack a': '重防A',
  'stack b': '重防B',
  'default': '默认站位/慢打',
  'lurk': '断后/阴人',
  'plant': '下包',
  'defuse': '拆包',
  'kit': '钳子/拆弹器',
  'defuser': '拆弹器',
  'dont peek': '别探头/别送',
  "don't peek": '别探头/别送',
  'wait': '等一下',
  'follow me': '跟我走',
  'stick': '强拆包/死守',

  // ────── 战斗技巧与配合 ──────
  'bait': '卖队友',
  'baiter': '卖队友的人',
  'stop baiting': '别卖队友了',
  'why bait': '干嘛卖我',
  'trade': '补枪',
  'trade me': '帮我补枪',
  'trade him': '快补掉他',
  'peek': '探头/拉出来',
  'wide peek': '大拉探头',
  'crouch peek': '蹲拉',
  'jiggle': '晃身引诱',
  'prefire': '提前枪',
  'wallbang': '穿墙杀',
  'wb': '穿墙杀',
  '1tap': '单点秒头',
  'one tap': '单点秒头',
  'spray': '压枪扫射',
  'flick': '定位甩枪',
  'tracking': '跟枪',
  'headshot': '爆头',
  'hs': '爆头',
  'ace': '五杀团灭 (ACE)',
  '4k': '四杀',
  '3k': '三杀',
  'noscope': '盲狙',
  'no scope': '盲狙',
  'quickscope': '瞬镜',
  'knife': '刀杀/被刀了',
  'ninja defuse': '偷包/偷偷拆包',

  // ────── 战场状态与报点 ──────
  'low': '大残/残血',
  'low hp': '大残/残血',
  'lit': '残血/被打大残',
  'he is low': '他大残了',
  'he is lit': '他大残了',
  'one hp': '一滴血/大残',
  '1 hp': '一滴血/大残',
  'behind': '背后有人！',
  'behind you': '你背后有人！',
  'flank': '侧翼/背后有人',
  'watch flank': '注意侧翼/看后背',
  'mid': '中路',
  'ct': 'CT警/CT家',
  't': 'T匪/T家',
  'cat': '小道',
  'catwalk': '小道',
  'long': 'A大',
  'long a': 'A大',
  'a long': 'A大',
  'along': 'A大',
  'short': 'A小',
  'short a': 'A小',
  'apps': '公寓/二楼',
  'apartments': '公寓/二楼',
  'palace': 'A楼/宫殿',
  'ramp': '斜坡',
  'pit': '坑下/大坑',
  'market': '超市',
  'kitchen': '厨房',
  'connector': '连接',
  'window': 'VIP/窗户',
  'jungle': '拱门',
  'bench': '长椅/B小',
  'banana': '香蕉道',
  'sandbags': '沙包',
  'coffins': '棺材',
  'construction': '工地',
  'boiler': '锅炉房',
  'library': '图书馆',
  'balcony': '二楼阳台',
  'xbox': '中路Xbox箱子',
  'suicide': '中路死斗斜坡',
  'tunnel': 'B洞',
  'secret': '外场K1通道',
  'heaven': '天堂(上层)',
  'hell': '地狱(下层)',
  'smoke': '烟雾弹',
  'flash': '闪光弹',
  'flashed': '被闪了/白了',
  'molly': '火/燃烧弹',
  'nade': '手雷',

  // ────── 武器名称 ──────
  'awp': '大狙 (AWP)',
  'ak': 'AK47',
  'ak47': 'AK47',
  'm4': 'M4步枪',
  'deagle': '沙鹰 (Deagle)',
  'scout': '鸟狙 (Scout)',
  'p90': 'P90冲锋枪',
  'mp9': 'MP9冲锋枪',
  'mac10': '吹雪 (Mac-10)',
  'galil': '咖喱步枪',
  'famas': '法玛斯',
  'aug': 'AUG带镜步枪',
  'zeus': '电击枪',

  // ────── 表现与外挂俚语 ──────
  'clutch': '1vN残局翻盘',
  'smurf': '炸鱼小号',
  'bot': '菜狗/人机',
  'noob': '菜逼/菜鸟',
  'nub': '菜逼',
  'cheat': '外挂',
  'cheater': '挂逼/透视',
  'hacker': '挂逼',
  'vac': 'VAC/挂逼',
  'spinbot': '陀螺挂',
  'wh': '透视挂',
  'aimbot': '自瞄挂',
  'diff': '对位差距',
  'choke': '马枪/窒息失误',
  'tilt': '心态崩了',
  'tilted': '心态崩了',
  'toxic': '压力怪/阴阳人',
  'mute': '闭麦/屏蔽',
  'report': '举报外挂',
  'kick': '投票踢人',
  'kick me': '把我踢了吧',
  'cyka': '俄语骂人',
  'blyat': '俄语骂人',
  'сука': '俄语骂人',
  'блять': '俄语骂人',
  'kurwa': '波兰语骂人',
};

const CS2_OUTGOING_SLANG = {
  en: {
    // 经济与发枪
    '发枪': 'drop',
    '发把枪': 'drop me',
    '发把awp': 'drop awp',
    '发把ak': 'drop ak',
    '发把m4': 'drop m4',
    '帮我买': 'buy for me',
    '我给你买': 'i buy you',
    '起枪': 'buy',
    '穷': 'eco',
    '半起': 'force buy',
    '全起': 'full buy',
    '存钱': 'save',
    '保枪': 'save weapon',
    '强买': 'force buy',

    // 核心报点与地图位置
    'a大': 'long a',
    'a大路': 'long a',
    'a大有人': 'one long a',
    'a小': 'short a',
    'a小有人': 'one short a',
    'b大': 'long b',
    'b小': 'short b',
    'b洞': 'tunnel',
    'b洞有人': 'one tunnel',
    '香蕉道': 'banana',
    '香蕉道有人': 'one banana',
    '中路': 'mid',
    '中路有人': 'one mid',
    '中厅': 'mid',
    '连接': 'connector',
    '过点': 'crossing',
    '匪家': 't spawn',
    't家': 't spawn',
    '警家': 'ct spawn',
    'ct家': 'ct spawn',
    '包点': 'site',
    'a点': 'a site',
    'b点': 'b site',
    '下包': 'plant bomb',
    '拆包': 'defuse',
    '拿包': 'get bomb',
    '丢包': 'drop bomb',
    '包掉了': 'bomb down',

    // 战术动作与指令
    '冲': 'rush',
    '冲a': 'rush a',
    '冲b': 'rush b',
    '走a': 'go a',
    '走b': 'go b',
    '走中路': 'go mid',
    '快打': 'fast execute',
    '慢打': 'slow',
    '转点': 'rotate',
    '回防': 'retake',
    '回防a': 'retake a',
    '回防b': 'retake b',
    '架枪': 'hold',
    '架点': 'hold angle',
    '蹲人': 'lurk',
    '偷人': 'sneak',
    '绕后': 'flank',
    '前压': 'push',
    '后退': 'fall back',
    '拉枪线': 'swing',
    '露头': 'peek',
    '混烟': 'spam smoke',
    '穿墙': 'wallbang',
    '补枪': 'trade me',
    '换人': 'trade kill',
    '白给': 'free kill',
    '秒了': 'instant kill',
    '看后背': 'watch flank',
    '看屁股': 'watch flank',
    '背后有人': 'behind you',
    '卖我': 'baiting me',
    '别卖我': 'stop baiting',
    '大拉': 'wide peek',
    '爆头': 'headshot',
    '单点': 'one tap',
    '别探头': 'dont peek',
    '别送': 'dont peek',
    '有钳子吗': 'got kit?',
    '把我踢了': 'kick me',

    // 道具类
    '烟': 'smoke',
    '火': 'molotov',
    '燃烧弹': 'incendiary',
    '雷': 'he grenade',
    '闪': 'flash',
    '全白': 'full blind',
    '半白': 'half blind',
    '封烟': 'smoke',
    '过烟': 'through smoke',
    '烟散': 'smoke fading',

    // 具体战术点位与地图点位 (D2, Mirage, Inferno, Overpass)
    '狗洞': 'vent',
    '窗': 'window',
    '黑屋': 'dark',
    '沙袋': 'sandbags',
    '棺材': 'coffin',
    '车位': 'car',
    '长箱': 'long box',
    '短箱': 'short box',
    '绿箱': 'green box',
    '叉车': 'forklift',
    '二楼': 'second floor',
    '楼上': 'upstairs',
    '楼下': 'downstairs',
    '门口': 'door',
    '入口': 'entrance',
    '后点': 'back site',
    '默认': 'default',
    'a坑': 'a pit',
    'a门': 'a doors',
    'a平台': 'a platform',
    '皇宫': 'palace',
    '小道': 'catwalk',
    '猫': 'cat',
    'vip': 'vip',
    '书房': 'window room',
    '下水道': 'underpass',
    '沙发': 'couch',
    '三箱': 'triple',
    '忍者': 'ninja',
    '香蕉': 'banana',
    '小黑屋': 'dark',
    '坑': 'pit',
    '墓地': 'graveyard',
    '长管': 'long',
    '短管': 'short',
    '厕所': 'toilets',
    '洗澡间': 'bathrooms',
    '怪兽洞': 'monster',
    'b水': 'b water',

    // 敌人与状态
    '敌人': 'enemy',
    '人': 'enemy',
    '残血': 'low hp',
    '大残': 'low hp',
    '一丝': 'one hp',
    '一滴血': '1 hp',
    '满血': 'full hp',
    '没甲': 'no armor',
    '有甲': 'armor',
    '狙': 'awp',
    '大狙': 'awp',
    '小狙': 'scout',

    // 原生社交
    '不好意思': 'sry',
    '抱歉': 'sry',
    '漂亮': 'nc',
    '牛逼': 'nc',
    '干得好': 'gj',
    '尽力了': 'nt',
    '好枪': 'ns',
  },
  ru: {
    // 经济与发枪
    '发枪': 'Дай',
    '发把枪': 'Дай оружие',
    '发把awp': 'Дай AWP',
    '发把ak': 'Дай AK',
    '帮我买': 'Купи мне',
    '我给你买': 'Я куплю тебе',
    '起枪': 'Бай',
    '穷': 'Эко',
    '半起': 'Форс',
    '全起': 'Фулл бай',
    '存钱': 'Эко',
    '保枪': 'Сейв',
    '强买': 'Форс бай',

    // 核心报点与地图位置
    'a大': 'Лонг',
    'a大路': 'Лонг',
    'a大有人': 'На лонге',
    'a小': 'Шорт',
    'a小有人': 'На шорте',
    'b大': 'Лонг Б',
    'b小': 'Шорт Б',
    'b洞': 'Тёмка',
    'b洞有人': 'В тёмке',
    '香蕉道': 'Банан',
    '香蕉道有人': 'На банане',
    '中路': 'Мид',
    '中路有人': 'На миду',
    '中厅': 'Мид',
    '连接': 'Коннектор',
    '过点': 'Кросс',
    '匪家': 'Т спавн',
    't家': 'Т спавн',
    '警家': 'КТ спавн',
    'ct家': 'КТ спавн',
    '包点': 'Плент',
    'a点': 'Плент А',
    'b点': 'Плент Б',
    '下包': 'Плент',
    '拆包': 'Дефьюз',
    '拿包': 'Взять бомбу',
    '丢包': 'Сбросить бомбу',
    '包掉了': 'Бомба упала',

    // 战术与动作
    '冲': 'Раш',
    '冲a': 'Раш А',
    '冲b': 'Раш Б',
    '走a': 'Го А',
    '走b': 'Го Б',
    '走中路': 'Го мид',
    '快打': 'Быстрый раш',
    '慢打': 'Медленно',
    '转点': 'Ротейт',
    '回防': 'Ретейк',
    '回防a': 'Ретейк А',
    '回防b': 'Ретейк Б',
    '架枪': 'Холд',
    '架点': 'Холд',
    '蹲人': 'Люрк',
    '偷人': 'Тихо',
    '绕后': 'Обход',
    '前压': 'Пуш',
    '后退': 'Назад',
    '拉枪线': 'Выход',
    '露头': 'Пикнуть',
    '混烟': 'Через смок',
    '穿墙': 'Прострел',
    '补枪': 'Размен',
    '换人': 'Размен',
    '白给': 'Слив',
    '秒了': 'Ваншот',
    '看后背': 'Спина',
    '看屁股': 'Спина',
    '背后有人': 'За тобой!',
    '别探头': 'Не пикай',
    '别送': 'Не пикай',
    '把我踢了': 'Кикни меня',

    // 道具
    '烟': 'Смок',
    '火': 'Молик',
    '燃烧弹': 'Зажигалка',
    '雷': 'Хаешка',
    '闪': 'Флешка',
    '全白': 'Слепой',
    '半白': 'Полуслепой',
    '封烟': 'Смок',
    '过烟': 'Через смок',
    '烟散': 'Смок рассеялся',

    // 战术具体点位与地图点位
    '狗洞': 'Вент',
    '窗': 'Окно',
    '黑屋': 'Темка',
    '沙袋': 'Мешки',
    '棺材': 'Гроб',
    '车位': 'Машина',
    '长箱': 'Длинный ящик',
    '短箱': 'Короткий ящик',
    '绿箱': 'Зеленый ящик',
    '叉车': 'Погрузчик',
    '二楼': 'Второй этаж',
    '楼上': 'Вверху',
    '楼下': 'Внизу',
    '门口': 'Дверь',
    '入口': 'Вход',
    '后点': 'Бэк плент',
    '默认': 'Дефолт',
    'a坑': 'Яма',
    'a门': 'Двери а',
    'a平台': 'Платформа а',
    '皇宫': 'Палас',
    '小道': 'Кэт',
    '猫': 'Кэт',
    'vip': 'Вип',
    '书房': 'Библиотека',
    '下水道': 'Подземка',
    '沙发': 'Диван',
    '三箱': 'Трипл',
    '忍者': 'Ниндзя',
    '香蕉': 'Банан',
    '小黑屋': 'Темка',
    '坑': 'Яма',
    '墓地': 'Кладбище',
    '长管': 'Лонг',
    '短管': 'Шорт',
    '厕所': 'Туалеты',
    '洗澡间': 'Душевые',
    '怪兽洞': 'Монстр',
    'b水': 'Вода',

    // 敌人与状态
    '敌人': 'Враг',
    '人': 'Враг',
    '一丝': '1 ХП',
    '一滴血': '1 ХП',
    '残血': 'Лоу ХП',
    '大残': 'Лоу ХП',
    '满血': 'Фулл ХП',
    '没甲': 'Без брони',
    '有甲': 'Броня',
    '狙': 'АВП',
    '大狙': 'АВП',
    '小狙': 'Муха',

    // 社交
    '不好意思': 'Сорри',
    '抱歉': 'Сорри',
    '漂亮': 'Красава',
    '牛逼': 'Красава',
    '干得好': 'Хорош',
    '尽力了': 'Хорошая попытка',
    '好枪': 'Отличный выстрел',
  }
};

function httpsGet(urlStr) {
  return new Promise((resolve, reject) => {
    const req = https.get(urlStr, {
      rejectUnauthorized: false,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch(e) { reject(new Error('JSON parse error: ' + data.slice(0,100))); }
      });
    });
    req.setTimeout(3500, () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
  });
}

async function translateText(text, sourceLang = 'auto', targetLang = 'en') {
  if (!text || !text.trim()) return '';
  const cleanText = text.trim();
  const lowerText = cleanText.toLowerCase();
  const tl = targetLang || 'en';

  // 1. 接收到的电竞缩写 (如 nc, nt, ns, eco, save) 秒译为标准中文
  if (tl === 'zh' && CS2_INCOMING_SLANG[lowerText]) {
    return CS2_INCOMING_SLANG[lowerText];
  }

  // 2. 我方发送电竞口语 (如 发枪, 冲B, 保枪, 大残, 漂亮) 秒译为地道英文/俄语黑话
  if (CS2_OUTGOING_SLANG[tl] && CS2_OUTGOING_SLANG[tl][lowerText]) {
    return CS2_OUTGOING_SLANG[tl][lowerText];
  }

  // 3. 通用长句预处理：将句子中的“A大”、“A小”、“B洞”、“香蕉道”、“保枪”等战术词做规范预置换
  let queryText = cleanText;
  if (tl === 'ru') {
    queryText = queryText.replace(/A大|a大/gi, 'Лонг')
                         .replace(/A小|a小/gi, 'Шорт')
                         .replace(/B洞|b洞/gi, 'Тёмка')
                         .replace(/香蕉道/gi, 'Банан')
                         .replace(/保枪/gi, 'сейв')
                         .replace(/大残|残血/gi, 'лоу ХП');
  } else if (tl === 'zh') {
    queryText = queryText.replace(/\ba\s+long\b/gi, 'A大')
                         .replace(/\blong\s+a\b/gi, 'A大')
                         .replace(/\blong\b/gi, 'A大')
                         .replace(/\balong\b/gi, 'A大')
                         .replace(/\bshort\s+a\b/gi, 'A小')
                         .replace(/\ba\s+short\b/gi, 'A小')
                         .replace(/\bshort\b/gi, 'A小')
                         .replace(/\bbanana\b/gi, '香蕉道')
                         .replace(/\btunnels?\b/gi, 'B洞');
  } else if (tl !== 'zh') {
    // 针对西、葡、德、法、波、土、日、韩以及英语等所有外语，前置将中文战术黑话置换为国际通用英文黑话，避免机翻出糗
    queryText = queryText.replace(/A大|a大/gi, 'Long A')
                         .replace(/A小|a小/gi, 'Short A')
                         .replace(/B大|b大/gi, 'Long B')
                         .replace(/B小|b小/gi, 'Short B')
                         .replace(/B洞|b洞/gi, 'Tunnel')
                         .replace(/香蕉道|香蕉/gi, 'Banana')
                         .replace(/中路/gi, 'Mid')
                         .replace(/中厅/gi, 'Mid')
                         .replace(/连接/gi, 'Connector')
                         .replace(/过点/gi, 'Crossing')
                         .replace(/匪家|T家/gi, 'T Spawn')
                         .replace(/警家|CT家/gi, 'CT Spawn')
                         .replace(/包点/gi, 'Site')
                         .replace(/A点/gi, 'A Site')
                         .replace(/B点/gi, 'B Site')
                         .replace(/下包/gi, 'Plant')
                         .replace(/拆包/gi, 'Defuse')
                         .replace(/拿包/gi, 'Get bomb')
                         .replace(/丢包/gi, 'Drop bomb')
                         .replace(/包掉了/gi, 'Bomb down')
                         .replace(/快打/gi, 'Fast execute')
                         .replace(/慢打/gi, 'Slow')
                         .replace(/转点/gi, 'Rotate')
                         .replace(/回防/gi, 'Retake')
                         .replace(/架枪|架点/gi, 'Hold angle')
                         .replace(/蹲人/gi, 'Lurk')
                         .replace(/偷人/gi, 'Sneak')
                         .replace(/绕后/gi, 'Flank')
                         .replace(/前压/gi, 'Push')
                         .replace(/后退/gi, 'Fall back')
                         .replace(/拉枪线/gi, 'Swing')
                         .replace(/露头/gi, 'Peek')
                         .replace(/混烟/gi, 'Spam smoke')
                         .replace(/穿墙/gi, 'Wallbang')
                         .replace(/补枪/gi, 'Trade')
                         .replace(/换人/gi, 'Trade')
                         .replace(/白给/gi, 'Free kill')
                         .replace(/秒了/gi, 'Instant kill')
                         .replace(/封烟/gi, 'Smoke')
                         .replace(/过烟/gi, 'Through smoke')
                         .replace(/烟散/gi, 'Smoke fading')
                         .replace(/狗洞/gi, 'Vent')
                         .replace(/大狙/gi, 'AWP')
                         .replace(/小狙/gi, 'Scout')
                         .replace(/半起/gi, 'Force buy')
                         .replace(/全起/gi, 'Full buy')
                         .replace(/存钱/gi, 'Eco')
                         .replace(/保枪/gi, 'Save');
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(queryText)}`;
    const data = await httpsGet(url);
    if (data && data[0]) {
      const result = data[0].map(item => item[0]).filter(Boolean).join('').trim();
      if (result) return result;
    }
  } catch (err) {
    console.log('Google https failed:', err.message);
  }

  return cleanText;
}

// ═══════════════════════════════════════════════
//  IPC 通信处理
// ═══════════════════════════════════════════════

function setupIPC() {
  ipcMain.handle('window:toggle-main', () => {
    if (togglePanel) togglePanel();
  });

  ipcMain.handle('translate', async (event, { text, sourceLang, targetLang }) => {
    return await translateText(text, sourceLang, targetLang);
  });

  ipcMain.handle('clipboard:write', (event, text) => {
    clipboard.writeText(text);
    return true;
  });

  ipcMain.handle('window:minimize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) win.minimize();
  });

  ipcMain.handle('window:close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win === mainWindow) {
      mainWindow.hide(); // 大主控面板关闭时隐藏，可按 Ins 重新显示
    } else if (win) {
      win.close();
    }
  });

  ipcMain.handle('window:show-main', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
      // 大面板显示 -> 小悬浮框解开穿透 (允许鼠标点击切语言、拖动位置)
      if (hudWindow && !hudWindow.isDestroyed()) {
        hudWindow.setIgnoreMouseEvents(false);
        hudWindow.webContents.send('hud:state-change', 'settings');
      }
    }
  });

  ipcMain.handle('app:quit', () => {
    app.quit();
  });

  ipcMain.handle('window:restore-game-focus', () => {
    if (tempVbsPath) {
      const { exec } = require('child_process');
      exec(`wscript.exe "${tempVbsPath}"`);
    }
  });

  ipcMain.handle('window:set-ignore-mouse', (event, ignore) => {
    if (hudWindow && !hudWindow.isDestroyed()) {
      hudWindow.setIgnoreMouseEvents(ignore, { forward: true });
    }
  });

  ipcMain.handle('config:get', () => {
    return loadConfig();
  });

  ipcMain.handle('config:set', (event, cfg) => {
    const updated = saveConfig(cfg);
    if (updated && hudWindow && !hudWindow.isDestroyed()) {
      if (updated.targetLang) hudWindow.webContents.send('hud:set-target-lang', updated.targetLang);
      if (updated.uiLang) hudWindow.webContents.send('hud:set-ui-lang', updated.uiLang);
    }
    return updated;
  });

  ipcMain.handle('window:set-opacity', (event, opacity) => {
    const val = parseFloat(opacity);
    saveConfig({ opacity: val });
    if (hudWindow) hudWindow.setOpacity(val);
  });

  ipcMain.handle('window:set-scale', (event, scalePercent) => {
    const val = parseInt(scalePercent, 10);
    saveConfig({ scale: val });
    if (hudWindow) {
      const baseW = 360;
      const baseH = 230;
      const factor = val / 100;
      hudWindow.setSize(Math.round(baseW * factor), Math.round(baseH * factor));
    }
  });

  ipcMain.handle('setting:set-target-lang', (event, lang) => {
    saveConfig({ targetLang: lang });
    if (hudWindow && !hudWindow.isDestroyed()) {
      hudWindow.webContents.send('hud:set-target-lang', lang);
    }
    return true;
  });

  ipcMain.handle('setting:set-hotkey', (event, hotkey) => {
    if (!hotkey) return false;
    try {
      // 1. 先解绑原有的物理打字热键
      if (currentTypingHotkey) {
        globalShortcut.unregister(currentTypingHotkey);
      }
      
      // 2. 尝试注册新的快捷键
      const ok = globalShortcut.register(hotkey, triggerTypingFocus);
      if (ok) {
        currentTypingHotkey = hotkey;
        saveConfig({ hotkey: hotkey });
        if (hudWindow && !hudWindow.isDestroyed()) {
          hudWindow.webContents.send('hud:set-hotkey', hotkey);
        }
        return true;
      } else {
        // 如果新热键注册失败（如系统级强制占用），恢复原有热键
        if (currentTypingHotkey) {
          globalShortcut.register(currentTypingHotkey, triggerTypingFocus);
        }
        return false;
      }
    } catch (e) {
      console.log('Hotkey register error:', e.message);
      if (currentTypingHotkey) {
        try { globalShortcut.register(currentTypingHotkey, triggerTypingFocus); } catch (err) {}
      }
      return false;
    }
  });

  ipcMain.handle('setting:set-toggle-hotkey', (event, hotkey) => {
    if (!hotkey) return false;
    try {
      if (currentToggleHotkey) {
        globalShortcut.unregister(currentToggleHotkey);
      }
      const ok = globalShortcut.register(hotkey, togglePanel);
      if (ok) {
        currentToggleHotkey = hotkey;
        saveConfig({ toggleHotkey: hotkey });
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('main:set-toggle-hotkey', hotkey);
        }
        return true;
      } else {
        if (currentToggleHotkey) {
          globalShortcut.register(currentToggleHotkey, togglePanel);
        }
        return false;
      }
    } catch (e) {
      console.log('Toggle hotkey register error:', e.message);
      if (currentToggleHotkey) {
        try { globalShortcut.register(currentToggleHotkey, togglePanel); } catch (err) {}
      }
      return false;
    }
  });

  ipcMain.handle('log:auto-detect', () => {
    const p = findDefaultLogPath();
    if (p) {
      saveConfig({ logPath: p });
      startLogWatcher(p);
    }
    return p;
  });

  ipcMain.handle('log:set-path', (event, p) => {
    saveConfig({ logPath: p });
    startLogWatcher(p);
    return true;
  });

  ipcMain.handle('dialog:open-log-file', async () => {
    const { dialog } = require('electron');
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择 CS2 console.log 文件',
      filters: [
        { name: 'CS2 Console Log', extensions: ['log', 'txt'] },
        { name: '所有文件 (*.*)', extensions: ['*'] }
      ],
      properties: ['openFile']
    });
    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths[0];
    }
    return null;
  });
}

// ═══════════════════════════════════════════════
//  App 生命周期与全局快捷键 (Ins / Alt+T)
// ═══════════════════════════════════════════════

function triggerTypingFocus() {
  try {
    if (hudWindow && !hudWindow.isDestroyed()) {
      // 终极电竞体验：打字时保持 100% 鼠标穿透！
      // 即使在打字未按回车时，鼠标开火/转向依然 100% 直达 CS2 游戏，绝不挡鼠标！
      const freshCfg = loadConfig();
      hudWindow.setIgnoreMouseEvents(true, { forward: true });
      hudWindow.show();
      hudWindow.focus();
      hudWindow.webContents.send('hud:focus-input');
      if (freshCfg.uiLang) {
        hudWindow.webContents.send('hud:set-ui-lang', freshCfg.uiLang);
      }
    }
  } catch (err) {
    console.error('Error in triggerTypingFocus:', err.message);
  }
}

app.whenReady().then(() => {
  // 创建极速 VBS 激活脚本，绕过 PowerShell 的 1-2 秒冷启动延迟，达到 15ms 内秒级切换焦点
  try {
    tempVbsPath = path.join(app.getPath('temp'), 'cs2_focus.vbs');
    fs.writeFileSync(tempVbsPath, `
      Set ws = CreateObject("WScript.Shell")
      On Error Resume Next
      success = ws.AppActivate("Counter-Strike 2")
      If Not success Then
        ws.AppActivate("cs2")
      End If
    `.trim(), 'utf8');
  } catch (err) {
    console.log('Failed to create VBS helper:', err.message);
  }

  setupIPC();
  createWindows();

  // 1. 注册 Insert (Ins) 键：显示 / 隐藏主控制大面板，同步切换悬浮框穿透状态
  togglePanel = () => {
    console.log('togglePanel triggered. mainWindow exists:', !!mainWindow, 'isDestroyed:', mainWindow ? mainWindow.isDestroyed() : 'N/A');
    if (mainWindow && !mainWindow.isDestroyed()) {
      const isVis = mainWindow.isVisible();
      console.log('mainWindow visibility state:', isVis);
      if (isVis) {
        mainWindow.hide();
        // 大面板隐藏 -> 小悬浮框开启 100% 鼠标穿透 (进入游戏战场对局模式)
        if (hudWindow && !hudWindow.isDestroyed()) {
          hudWindow.setIgnoreMouseEvents(true, { forward: true });
          hudWindow.webContents.send('hud:state-change', 'game');
        }
      } else {
        mainWindow.show();
        mainWindow.focus();
        // 大面板显示 -> 小悬浮框解开穿透 (允许鼠标点击切语言、拖动位置)
        if (hudWindow && !hudWindow.isDestroyed()) {
          hudWindow.setIgnoreMouseEvents(false);
          hudWindow.webContents.send('hud:state-change', 'settings');
        }
      }
    } else {
      console.log('mainWindow is destroyed or null, recreating...');
      createMainWindowInstance();
      mainWindow.show();
      mainWindow.focus();
      if (hudWindow && !hudWindow.isDestroyed()) {
        hudWindow.setIgnoreMouseEvents(false);
        hudWindow.webContents.send('hud:state-change', 'settings');
      }
    }
  };

  // 延迟 500ms 注册面板显示/隐藏键，避免与系统窗口创建冲突，提高注册成功率
  setTimeout(() => {
    const freshCfg = loadConfig();
    const hotkey = freshCfg.toggleHotkey || 'Insert';
    let insOk = false;
    try {
      globalShortcut.unregister(hotkey);
      insOk = globalShortcut.register(hotkey, togglePanel);
      console.log(`Register global toggle panel hotkey ${hotkey} status (delayed 500ms):`, insOk);
      currentToggleHotkey = hotkey;
    } catch (e) {
      console.error('Error registering global toggle panel hotkey:', e.message);
    }
  }, 500);

  // 2. 注册保存的物理打字快捷键
  const cfg = loadConfig();
  const savedHotkey = cfg.hotkey || 'Alt+T';
  try {
    const ok = globalShortcut.register(savedHotkey, triggerTypingFocus);
    console.log(`Register typing hotkey ${savedHotkey} status:`, ok);
    if (ok) {
      currentTypingHotkey = savedHotkey;
    } else {
      const fallbackOk = globalShortcut.register('Alt+T', triggerTypingFocus);
      console.log('Register fallback typing hotkey Alt+T status:', fallbackOk);
      currentTypingHotkey = 'Alt+T';
    }
  } catch (e) {
    console.error('Error registering typing hotkey:', e.message);
    try { globalShortcut.register('Alt+T', triggerTypingFocus); } catch (e) {}
  }

  // 3. 注册 F8 备用快捷键：激活打字框
  try {
    const f8Ok = globalShortcut.register('F8', triggerTypingFocus);
    console.log('Register F8 hotkey status:', f8Ok);
  } catch (e) {}
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
