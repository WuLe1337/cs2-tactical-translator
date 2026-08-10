// ═══════════════════════════════════════════════════════════════
//  CS2 游戏俚语 · 战术词汇 · 原汁原味垃圾话对照表
//  Gamer Dictionary — 不屏蔽、不净化、原味翻译
// ═══════════════════════════════════════════════════════════════

const GAMER_DICTIONARY = {

  // ──────────── 战术指挥 (Tactics) ────────────
  tactics: {
    en: {
      'rush b': '冲B！',
      'rush a': '冲A！',
      'go b': '走B',
      'go a': '走A',
      'eco': '存钱局（不买）',
      'eco round': '存钱局',
      'force buy': '强买一波',
      'force': '强买',
      'full buy': '全买（满配）',
      'save': '保枪（别死）',
      'save round': '保枪局',
      'anti-eco': '反存钱局（对面穷）',
      'rotate': '转点',
      'rotate a': '转A',
      'rotate b': '转B',
      'retake': '回防打回来',
      'retake a': '回防A',
      'retake b': '回防B',
      'hold': '守住别动',
      'hold a': '守A',
      'hold b': '守B',
      'push': '压上',
      'push mid': '压中路',
      'fake': '做假动作',
      'fake a': 'A点假打',
      'fake b': 'B点假打',
      'split': '分两路夹击',
      'split a': '分路夹A',
      'default': '散开默认站位',
      'stack': '全堆一个点',
      'stack a': '全堆A',
      'stack b': '全堆B',
      'lurk': '绕后阴人',
      'clutch': '残局翻盘',
      'plant': '下包',
      'defuse': '拆包',
      'stick': '死守（别走）',
      'dont peek': '别探头',
      "don't peek": '别探头',
      'wait': '等一下',
      'go go go': '冲冲冲！',
      'lets go': '走起！',
      "let's go": '走起！',
      'follow me': '跟我走',
      'stay together': '抱团走',
      'spread out': '散开',
    },
    ru: {
      'раш б': '冲B！',
      'раш а': '冲A！',
      'раш b': '冲B！',
      'раш': '冲！',
      'эко': '存钱局',
      'форс': '强买',
      'форс бай': '强买',
      'сохраняйте': '保枪',
      'сейв': '保枪',
      'ротейт': '转点',
      'ретейк': '回防',
      'холд': '守住',
      'пуш': '压上',
      'фейк': '假打',
      'клатч': '残局翻盘',
      'иди за мной': '跟我走',
      'вместе': '一起走',
      'жди': '等一下',
      'не пикай': '别探头',
      'давай давай': '冲冲冲',
      'го': '走',
      'го б': '走B',
      'го а': '走A',
    },
  },

  // ──────────── 报点与信息 (Callouts & Info) ────────────
  callouts: {
    en: {
      'one mid': '中路1个',
      'two mid': '中路2个',
      'one a': 'A点1个',
      'two a': 'A点2个',
      'one b': 'B点1个',
      'two b': 'B点2个',
      'he is low': '他残血了',
      'low hp': '残血',
      'lit': '被打了/残血',
      'he is lit': '他残血了',
      'one hp': '就一滴血',
      'behind you': '你背后有人！',
      'watch flank': '注意侧翼/绕后',
      'rotate rotate': '快转点！',
      'bomb down': '包掉了',
      'bomb planted': '包已下',
      'ct spawn': 'CT出生点',
      't spawn': 'T出生点',
      'they are saving': '他们在保枪',
      'they are eco': '他们存钱局',
      'awp mid': '中路有AWP',
      'flash': '闪光弹',
      'smoke': '烟雾弹',
      'molly': '燃烧弹',
      'nade': '手雷',
      'flashed': '被闪了',
      'no kit': '没有拆弹器',
      'time': '注意时间',
      'last one': '最后一个',
      'i got bomb': '我有包',
    },
    ru: {
      'один мид': '中路1个',
      'два мида': '中路2个',
      'лоу хп': '残血',
      'он лоу': '他残血了',
      'за тобой': '你背后！',
      'сзади': '背后！',
      'бомба упала': '包掉了',
      'бомба': '炸弹/C4',
      'растяжка': '绊线/诡雷',
      'авп мид': '中路有AWP',
      'флешка': '闪光弹',
      'смок': '烟',
      'дым': '烟',
      'молик': '燃烧弹',
      'граната': '手雷',
      'последний': '最后一个',
      'время': '注意时间',
    },
  },

  // ──────────── 装备请求 (Weapons & Utility) ────────────
  weapons: {
    en: {
      'drop': '给我一把枪',
      'drop me': '给我发枪',
      'drop awp': '给我发AWP',
      'drop ak': '给我发AK',
      'drop m4': '给我发M4',
      'can i have awp': '能给我AWP吗',
      'buy me': '给我买',
      'no money': '我没钱',
      'i have money': '我有钱',
      'buy kevlar': '买甲',
      'buy helmet': '买头盔',
      'buy defuse kit': '买拆弹器',
    },
    ru: {
      'дай': '给我',
      'дай авп': '给我AWP',
      'дай ак': '给我AK',
      'дай м4': '给我M4',
      'дай оружие': '给我枪',
      'дропни': '给我扔枪',
      'нет денег': '我没钱',
      'купи': '给买一把',
    },
  },

  // ──────────── 鼓励与问候 (Positive & Greetings) ────────────
  positive: {
    en: {
      'nt': '打得不错 (Nice Try)',
      'nice try': '打得不错',
      'nice': '漂亮',
      'ns': '好枪 (Nice Shot)',
      'nice shot': '好枪法',
      'nice one': '牛逼',
      'wp': '打得好 (Well Played)',
      'well played': '打得好',
      'gj': '干得好 (Good Job)',
      'good job': '干得好',
      'gh': '半场打得好 (Good Half)',
      'good half': '半场GG',
      'gg': '好局 (Good Game)',
      'gg wp': '打得好GG',
      'glhf': '祝好运 (Good Luck Have Fun)',
      'gl': '祝好运',
      'hf': '玩得开心',
      'ty': '谢谢',
      'thx': '谢谢',
      'thanks': '谢谢',
      'np': '没事/不用谢',
      'no problem': '没问题',
      'sorry': '抱歉',
      'mb': '我的锅 (My Bad)',
      'my bad': '我的锅',
      'hi': '你好',
      'hello': '你好',
      'hey': '嘿',
    },
    ru: {
      'привет': '你好',
      'здарова': '嘿/你好',
      'спасибо': '谢谢',
      'хорош': '漂亮/打得好',
      'красава': '大佬/牛逼',
      'молодец': '干得好',
      'норм': '还行/不错',
      'извини': '对不起',
      'сорри': '抱歉',
      'пока': '再见',
      'gg': '好局',
    },
  },

  // ──────────── 原汁原味垃圾话与对骂 (Raw Trash-Talk) ────────────
  trashtalk: {
    en: {
      'noob': '菜鸡',
      'fucking noob': '真他妈菜',
      'you noob': '你个菜鸡',
      'bot': '人机/菜狗',
      'you are bot': '你是人机吧',
      'sit down': '坐下吧你',
      'sit': '坐下',
      'ez': '轻松/太简单了',
      'gg ez': '轻轻松松',
      'too ez': '太简单了哈哈',
      'trash': '垃圾',
      'you are trash': '你就是个垃圾',
      'garbage': '辣鸡',
      'wtf': '卧槽',
      'what the fuck': '搞毛啊',
      'idiot': '白痴',
      'stupid': '蠢货',
      'shut up': '闭嘴',
      'stfu': '你他妈闭嘴',
      'fuck you': '去你妈的',
      'fuck off': '滚',
      'go fuck yourself': '你自己玩去吧操',
      'get rekt': '被爆了吧',
      'rekt': '被秒了',
      'owned': '被教做人了',
      'cry': '哭吧',
      'cry is free': '哭是免费的哈哈',
      'mad?': '你急了？',
      'u mad?': '急了？急了？',
      'are you mad': '你气不气',
      'salty': '急了/破防了',
      'toxic': '有毒/喷子',
      'reported': '举报了',
      'report': '举报',
      'kick': '踢了',
      'kick him': '把他踢了',
      'cheater': '开挂的',
      'hacker': '外挂狗',
      'wh': '透视挂',
      'aimbot': '自瞄挂',
      'baiter': '蹲逼/苟狗',
      'you bait': '你就会卖队友',
      'stop baiting': '别他妈卖队友了',
      'feeder': '送死王',
      'stop feeding': '别送了',
      'uninstall': '卸载游戏吧',
      'delete game': '把游戏删了吧',
      'go play minecraft': '回去玩我的世界吧',
      'silver': '白银菜鸡',
      'boosted': '被带上来的',
      'carried': '被抱上来的',
      'dog': '狗',
      'son of a bitch': '狗娘养的',
      'bitch': '婊子',
      'pussy': '怂逼',
      'loser': '输逼',
      'clown': '小丑',
      'braindead': '脑死亡/脑残',
      'brainless': '没脑子',
      'are you blind': '你瞎了？',
      'blind': '瞎子',
      'deaf': '聋子',
      'whiff': '打空了/甩枪偏了',
      'nice whiff': '甩了个寂寞',
    },
    ru: {
      'сука': '妈的/草',
      'сука блять': '草他妈的',
      'блять': '操/妈的',
      'блядь': '操/妈的',
      'иди нахуй': '滚你妈的',
      'нахуй': '去你妈的',
      'пиздец': '卧槽/完犊子了',
      'ёбаный': '他妈的',
      'ебаный': '他妈的',
      'ёб твою мать': '操你妈',
      'ёбаный нуб': '他妈的菜鸡',
      'мудак': '混蛋/傻逼',
      'дебил': '白痴/傻逼',
      'дурак': '傻子',
      'идиот': '白痴',
      'лох': '菜鸡/屌丝',
      'лошара': '废物/菜狗',
      'нуб': '菜鸡 (Noob)',
      'бот': '人机/菜狗',
      'дно': '臭鱼烂虾/最菜的',
      'раки': '菜鸡们（螃蟹=菜）',
      'рак': '菜鸡（螃蟹=菜）',
      'уёбок': '杂种',
      'пошёл нахуй': '给老子滚',
      'заткнись': '闭嘴',
      'тупой': '蠢货',
      'читер': '开挂狗',
      'читы': '外挂',
      'вх': '透视挂',
      'аим': '自瞄',
      'репорт': '举报',
      'кик': '踢了',
      'удали игру': '把游戏删了吧',
      'калаш': 'AK-47',
      'izi': '轻松/太简单',
      'изи': '轻松',
      'хахаха': '哈哈哈',
      'лмао': '笑死了',
      'соси': '吸吧/你输了',
      'плачь': '哭吧',
      'школьник': '小学生',
    },
  },
};

// ──────────── 中文 → 外语 快捷战术短语 (预设喊话) ────────────
const QUICK_PHRASES = [
  // 战术指挥
  { id: 'rush_b', category: 'tactics', icon: '⚔️', zh: '冲B！跟我走',        en: 'Rush B! Follow me',                      ru: 'Раш Б! За мной' },
  { id: 'rush_a', category: 'tactics', icon: '⚔️', zh: '冲A',               en: 'Rush A',                                  ru: 'Раш А' },
  { id: 'eco',    category: 'tactics', icon: '💰', zh: '这局存钱，别买',      en: 'Eco round, dont buy',                    ru: 'Эко раунд, не покупайте' },
  { id: 'force',  category: 'tactics', icon: '💰', zh: '强买一波',            en: 'Force buy this round',                    ru: 'Форс бай' },
  { id: 'save',   category: 'tactics', icon: '🛡️', zh: '保枪别送',           en: 'Save your guns, dont die',               ru: 'Сейв, не умирайте' },
  { id: 'rot_a',  category: 'tactics', icon: '🔄', zh: '快转A！',             en: 'Rotate A now!',                           ru: 'Ротейт на А!' },
  { id: 'rot_b',  category: 'tactics', icon: '🔄', zh: '快转B！',             en: 'Rotate B now!',                           ru: 'Ротейт на Б!' },
  { id: 'hold',   category: 'tactics', icon: '🛡️', zh: '守住别动',           en: 'Hold your position',                      ru: 'Холд, не двигайтесь' },
  { id: 'push',   category: 'tactics', icon: '⚔️', zh: '压上！',             en: 'Push push push!',                         ru: 'Пуш пуш пуш!' },
  { id: 'wait',   category: 'tactics', icon: '✋', zh: '等一下，别急',         en: 'Wait, dont rush',                        ru: 'Жди, не торопись' },
  { id: 'split',  category: 'tactics', icon: '↔️', zh: '分两路夹击',          en: 'Split push, lets go from both sides',    ru: 'Сплит, идём с двух сторон' },
  { id: 'gogg',   category: 'tactics', icon: '🚀', zh: '走走走！冲！',        en: 'Go go go!',                               ru: 'Го го го!' },

  // 装备请求
  { id: 'drop_awp',category: 'weapon', icon: '🔫', zh: '大哥给发把AWP',       en: 'Can you drop me AWP please',             ru: 'Дай АВП пожалуйста' },
  { id: 'drop_ak', category: 'weapon', icon: '🔫', zh: '给我发把AK',          en: 'Drop me AK please',                      ru: 'Дропни АК' },
  { id: 'drop_m4', category: 'weapon', icon: '🔫', zh: '给我发把M4',          en: 'Drop me M4 please',                      ru: 'Дропни М4' },
  { id: 'no_money',category: 'weapon', icon: '😢', zh: '我没钱了',            en: 'I have no money',                         ru: 'Нет денег' },

  // 报点信息
  { id: 'low_hp', category: 'info',    icon: '❤️', zh: '他残血了',            en: 'He is low HP',                            ru: 'Он лоу ХП' },
  { id: 'behind', category: 'info',    icon: '⚠️', zh: '你背后有人！',        en: 'Behind you!',                             ru: 'Сзади!' },
  { id: 'bomb',   category: 'info',    icon: '💣', zh: '包掉了',              en: 'Bomb is down',                            ru: 'Бомба упала' },
  { id: 'last',   category: 'info',    icon: '☝️', zh: '最后一个了',           en: 'Last one alive',                          ru: 'Последний' },
  { id: 'saving', category: 'info',    icon: '📢', zh: '他们在保枪',           en: 'They are saving',                         ru: 'Они сейвят' },
  { id: 'awp_mid',category: 'info',    icon: '⚠️', zh: '中路有AWP小心',       en: 'AWP mid, be careful',                     ru: 'АВП мид, осторожно' },

  // 鼓励与社交
  { id: 'nt',     category: 'social',  icon: '👍', zh: '打得不错',             en: 'Nice try',                                ru: 'Хорош' },
  { id: 'ns',     category: 'social',  icon: '🎯', zh: '好枪法',              en: 'Nice shot!',                              ru: 'Красава!' },
  { id: 'gg',     category: 'social',  icon: '🤝', zh: 'GG 打得好',           en: 'GG well played',                          ru: 'ГГ хорош' },
  { id: 'gh',     category: 'social',  icon: '🤝', zh: '半场不错',             en: 'Good half',                               ru: 'Хорошая половина' },
  { id: 'glhf',   category: 'social',  icon: '🍀', zh: '祝好运',              en: 'GL HF',                                   ru: 'ГЛ ХФ' },
  { id: 'sorry',  category: 'social',  icon: '😅', zh: '我的锅 抱歉',         en: 'Sorry my bad',                            ru: 'Сорри, мой косяк' },

  // 原汁原味垃圾话 🤬
  { id: 'noob',   category: 'banter',  icon: '🤬', zh: '菜鸡',                en: 'Noob',                                    ru: 'Нуб' },
  { id: 'ez',     category: 'banter',  icon: '😏', zh: '太简单了',             en: 'EZ',                                      ru: 'Изи' },
  { id: 'sit',    category: 'banter',  icon: '💺', zh: '坐下吧你',             en: 'Sit down',                                ru: 'Сядь' },
  { id: 'cry',    category: 'banter',  icon: '😭', zh: '哭吧 免费的',          en: 'Cry is free',                             ru: 'Плачь, это бесплатно' },
  { id: 'trash',  category: 'banter',  icon: '🗑️', zh: '你就是个垃圾',        en: 'You are trash',                           ru: 'Ты дно' },
  { id: 'delete', category: 'banter',  icon: '🗑️', zh: '把游戏删了吧',        en: 'Uninstall the game',                      ru: 'Удали игру' },
  { id: 'bot2',   category: 'banter',  icon: '🤖', zh: '你是人机吧',           en: 'Are you a bot?',                          ru: 'Ты бот что ли?' },
  { id: 'mad',    category: 'banter',  icon: '😡', zh: '你急了？急了？',        en: 'U mad? U mad bro?',                       ru: 'Ты бомбишь?' },
  { id: 'hack',   category: 'banter',  icon: '🚫', zh: '开挂狗 举报了',        en: 'Cheater, reported',                       ru: 'Читер, репорт' },
];

// ──────────── 俄语谐音助记卡片 ────────────
const RUSSIAN_GUIDE = [
  { ru: 'Привет',          pinyin: 'Privet',           zh: '你好',               scene: '开局打招呼' },
  { ru: 'Здарова',         pinyin: 'Zdarova',          zh: '嘿/哈喽',            scene: '随意打招呼' },
  { ru: 'Спасибо',         pinyin: 'Spasibo',          zh: '谢谢',               scene: '队友给你发枪' },
  { ru: 'Пожалуйста',     pinyin: 'Pozhaluysta',      zh: '不客气/请',          scene: '回应谢谢' },
  { ru: 'Давай',           pinyin: 'Davai',            zh: '走/上/来吧',          scene: '催促行动' },
  { ru: 'Го',              pinyin: 'Go',               zh: '走 (英语Go)',         scene: '催促走位' },
  { ru: 'Раш Б',           pinyin: 'Rush B',           zh: '冲B！',              scene: '经典战术' },
  { ru: 'Дай AWP',         pinyin: 'Dai AWP',          zh: '给我AWP',            scene: '要求发狙击枪' },
  { ru: 'Дропни',          pinyin: 'Dropni',           zh: '扔（枪）给我',        scene: '请求发枪' },
  { ru: 'Нет денег',       pinyin: 'Nyet deneg',       zh: '没钱了',              scene: '表示没钱买枪' },
  { ru: 'Хорош',           pinyin: 'Khorosh',          zh: '漂亮/打得好',         scene: '夸队友' },
  { ru: 'Красава',         pinyin: 'Krasava',          zh: '牛逼/大佬',           scene: '大力夸奖' },
  { ru: 'Молодец',         pinyin: 'Molodets',         zh: '干得好/好样的',       scene: '夸队友表现' },
  { ru: 'Сзади',           pinyin: 'Szadi',            zh: '背后！',              scene: '提醒背后有人' },
  { ru: 'Сука',            pinyin: 'Suka',             zh: '妈的/骂人',           scene: '⚠️ 脏话-生气时' },
  { ru: 'Блять',           pinyin: 'Blyat',            zh: '操/卧槽',             scene: '⚠️ 脏话-万能语气词' },
  { ru: 'Сука блять',      pinyin: 'Suka Blyat',       zh: '他妈的/草',           scene: '⚠️ 经典组合脏话' },
  { ru: 'Иди нахуй',      pinyin: 'Idi Nahui',        zh: '滚你妈的',            scene: '⚠️ 脏话-让人滚' },
  { ru: 'Пиздец',          pinyin: 'Pizdets',          zh: '完犊子了/卧槽',       scene: '⚠️ 脏话-表示震惊' },
  { ru: 'Дебил',           pinyin: 'Debil',            zh: '白痴/傻逼',           scene: '⚠️ 脏话-骂蠢' },
  { ru: 'Нуб',             pinyin: 'Nub',              zh: '菜鸡 (Noob)',         scene: '⚠️ 骂菜' },
  { ru: 'Рак',             pinyin: 'Rak',              zh: '菜鸡（俄语梗：螃蟹=菜）', scene: '⚠️ 俄服专属骂人' },
  { ru: 'Заткнись',        pinyin: 'Zatknis',          zh: '闭嘴',                scene: '⚠️ 让人闭嘴' },
  { ru: 'Читер',           pinyin: 'Chiter',           zh: '开挂的',              scene: '举报外挂' },
];

// ──────────── 工具函数 ────────────

// ──────────── 中文 → 多语言 本地 0ms 极速对照表 (全覆盖，含原汁原味脏话) ────────────
const CHINESE_TO_TARGET_MAP = {
  // 经典脏话与对骂 🤬 (不屏蔽，原汁原味)
  '操你妈的': { en: 'Fuck your mother', ru: 'Ёб твою мать', pt: 'Vai tomar no cu', es: 'Tu madre', ja: 'くたばれ', ko: '씨발' },
  '操你妈':   { en: 'Fuck you', ru: 'Ёб твою мать', pt: 'Vai se fuder', es: 'Vete al diablo', ja: 'くたばれ', ko: '씨발' },
  '去你妈的': { en: 'Fuck off', ru: 'Иди нахуй', pt: 'Vai se fuder', es: 'Vete a la mierda', ja: '失せろ', ko: '꺼져' },
  '滚你妈的': { en: 'Fuck off', ru: 'Иди нахуй', pt: 'Cai fora', es: 'Vete a la mierda', ja: '消えろ', ko: '꺼져라' },
  '滚':       { en: 'Get out / Fuck off', ru: 'Иди нахуй', pt: 'Cai fora', es: 'Fuera', ja: '消えろ', ko: '꺼져' },
  '操':       { en: 'Fuck!', ru: 'Блять!', pt: 'Porra!', es: 'Mierda!', ja: 'くそ！', ko: '씨발!' },
  '草':       { en: 'Fuck!', ru: 'Блять!', pt: 'Caralho!', es: 'Mierda!', ja: 'くそ！', ko: '씨발!' },
  '卧槽':     { en: 'WTF!', ru: 'Пиздец!', pt: 'Nossa!', es: 'Ostia!', ja: 'マジかよ！', ko: '대박!' },
  '菜狗':     { en: 'Fucking noob', ru: 'Сука нуб', pt: 'Noob do caralho', es: 'Manco de mierda', ja: '下手くそ', ko: '초보자' },
  '菜鸡':     { en: 'Noob bot', ru: 'Лошара', pt: 'Noob', es: 'Manco', ja: 'ザコ', ko: '노답' },
  '菜逼':     { en: 'Trash noob', ru: 'Рак', pt: 'Lixo', es: 'Basura', ja: '雑魚', ko: '양민' },
  '菜':       { en: 'Noob', ru: 'Нуб', pt: 'Noob', es: 'Manco', ja: 'ヘタ', ko: '노답' },
  '急了':     { en: 'U mad bro? Cry is free', ru: 'Плачь', pt: 'Tá chorando?', es: 'Llora pues', ja: '悔しいの？', ko: '빡쳤냐?' },
  '你急了':   { en: 'Are you mad? Cry!', ru: 'Плачь, это бесплатно', pt: 'Chora mais', es: 'Llora', ja: '効いてるw', ko: '빡쳤냐?' },
  '坐下':     { en: 'Sit down bot', ru: 'Сядь', pt: 'Senta lá', es: 'Siéntate', ja: '座れ', ko: '앉아牌' },
  '给老子坐下':{ en: 'Sit down trash', ru: 'Сядь, бот', pt: 'Senta quietinho', es: 'Siéntate basurita', ja: '座ってろザコ', ko: '앉아라' },
  '开挂':     { en: 'Cheater reported', ru: 'Читер, репорт', pt: 'Xiter reportado', es: 'Hacker reportado', ja: 'チーター通報', ko: '핵쟁이 신고' },
  '挂狗':     { en: 'Hacker trash', ru: 'Читер', pt: 'Xitadinho', es: 'Hacker de mierda', ja: 'チーター', ko: '핵쟁이' },
  '白给':     { en: 'Choked / My bad', ru: 'Сорри мой косяк', pt: 'Foi mal', es: 'Mi cague', ja: 'ミスった', ko: '자멸' },
  '老子白给': { en: 'I choked, sorry', ru: 'Я сфейлил, сорри', pt: 'Mobei total', es: 'La laqué', ja: 'やらかした', ko: '망했다' },
  '闭嘴':     { en: 'STFU shut up', ru: 'Заткнись', pt: 'Cala a boca', es: 'Cállate', ja: '黙れ', ko: '닥쳐' },

  // 基础战术与问候
  '你好':     { en: 'Hello', ru: 'Привет', pt: 'Olá', es: 'Hola', ja: 'こんにちは', ko: '안녕하세요' },
  '哈喽':     { en: 'Hello', ru: 'Здарова', pt: 'Oi', es: 'Hola', ja: 'ハロー', ko: '안녕' },
  '冲b':     { en: 'Rush B!', ru: 'Раш Б!', pt: 'Rush B!', es: 'Rush B!', ja: 'Bラッシュ！', ko: 'B돌격!' },
  '冲a':     { en: 'Rush A!', ru: 'Раш А!', pt: 'Rush A!', es: 'Rush A!', ja: 'Aラッシュ！', ko: 'A돌격!' },
  '下局存钱': { en: 'Eco round, dont buy', ru: 'Эко раунд, не покупайте', pt: 'Eco no próximo', es: 'Eco la que viene', ja: '次エコ', ko: '다음 라운드 세이브' },
  '存钱':     { en: 'Eco', ru: 'Эко', pt: 'Eco', es: 'Eco', ja: 'エコ', ko: '세이브' },
  '强买':     { en: 'Force buy', ru: 'Форс бай', pt: 'Forçado', es: 'Forzado', ja: '強制買い', ko: '강제구매' },
  '保枪':     { en: 'Save guns', ru: 'Сейв', pt: 'Guardar', es: 'Guardar', ja: 'セーブ', ko: '총 세이브' },
  '发枪':     { en: 'Drop me weapon', ru: 'Дропни', pt: 'Me da arma', es: 'Daca arma', ja: '武器くれ', ko: '총 드랍' },
  '发把awp':  { en: 'Drop me AWP please', ru: 'Дай АВП пожалуйста', pt: 'Me da AWP por favor', es: 'Dame AWP porfa', ja: 'AWPちょうだい', ko: 'AWP 드랍좀' },
};

/**
 * 在词典中查找匹配（支持 中文➔目标语言 及 英文/俄语➔中文 0ms 本地秒出）
 * @param {string} text - 原始文本
 * @param {string} targetLang - 目标语言 (en, ru, pt, es, ja, ko)
 * @returns {{ found: boolean, translation: string }} 匹配结果
 */
function lookupDictionary(text, targetLang = 'en') {
  if (!text) return { found: false };
  const lower = text.toLowerCase().trim();

  // 1. 优先查“中文➔目标语言”词典 (处理玩家输入的中文/脏话/战术)
  for (const [cnKey, langMap] of Object.entries(CHINESE_TO_TARGET_MAP)) {
    if (lower === cnKey || lower.includes(cnKey)) {
      const trans = langMap[targetLang] || langMap.en;
      if (trans) {
        return { found: true, translation: trans, source: 'cn-map' };
      }
    }
  }

  // 2. 查 QUICK_PHRASES (预设喊话表)
  if (typeof QUICK_PHRASES !== 'undefined') {
    for (const phrase of QUICK_PHRASES) {
      if (phrase.zh === text || lower.includes(phrase.zh.toLowerCase())) {
        const trans = phrase[targetLang] || phrase.en;
        if (trans) return { found: true, translation: trans, source: 'quick' };
      }
    }
  }

  // 3. 查队友外语发言 (英文/俄语 ➔ 中文)
  for (const category of Object.values(GAMER_DICTIONARY)) {
    for (const [lang, entries] of Object.entries(category)) {
      for (const [key, value] of Object.entries(entries)) {
        if (lower === key.toLowerCase()) {
          return { found: true, translation: value, source: lang };
        }
      }
    }
  }

  return { found: false };
}
