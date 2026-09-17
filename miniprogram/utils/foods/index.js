/**
 * 菜品数据库 — 统一导出 + 推荐引擎
 */

const home   = require('./foods-home')
const couple = require('./foods-couple')
const { smartRecommend: aiRecommend } = require('../recommendEngine')

let _health = []; let _hotpot = []; let _night = []; let _quick = []
try { _health = require('./foods-health') } catch (_) {}
try { _hotpot = require('./foods-hotpot') } catch (_) {}
try { _night  = require('./foods-night')  } catch (_) {}
try { _quick  = require('./foods-quick')  } catch (_) {}

const pools = { home, couple, health: _health, hotpot: _hotpot, night: _night, quick: _quick }

/* ==========================================
   映射表: 决策页 English → 数据 Chinese
   ========================================== */

/** 场景 → 模块 */
const SCENE_TO_MODULE = {
  couple:   'couple',
  family:   'home',
  wellness: 'health',
  solo:     'home'       // 一人食用家常菜池
}

/** 心情映射 */
const MOOD_MAP = {
  tired:   '累了',
  reward:  '犒劳',
  casual:  '随便',
  warm:    '暖的',
  light:   '清爽'
}

/** 模块默认兜底（该模块不存在时使用） */
const MODULE_FALLBACK = 'home'

/* ==========================================
   推荐引擎
   ========================================== */

/**
 * 根据场景 + 心情 + 时间推荐菜品
 * 现已升级为智能推荐，支持用户偏好学习
 *
 * @param {Object} filters
 *   scene:      'solo' | 'couple' | 'family' | 'wellness' | ''
 *   mood:       'tired' | 'reward' | 'casual' | 'warm' | 'light' | ''
 *   timeMax:    number (分钟上限) | 0
 *   excludeIds: number[]
 *   timePeriod: string (时间段: 'morning' | 'noon' | 'afternoon' | 'evening' | 'night')
 *   useAI:      boolean (是否使用智能推荐，默认true)
 *
 * @returns {Object} 菜品对象
 */
function recommend(filters = {}) {
  const { scene, mood, timeMax, excludeIds = [], timePeriod = 'noon', useAI = true } = filters

  // 1. 确定数据池
  const moduleName = SCENE_TO_MODULE[scene] || null
  let pool = moduleName
    ? (pools[moduleName] && pools[moduleName].length > 0 ? pools[moduleName] : pools[MODULE_FALLBACK])
    : all()

  const targetMood = MOOD_MAP[mood] || null

  // 2. 优先使用智能推荐
  if (useAI) {
    try {
      const aiResult = aiRecommend(pool, timePeriod, {
        mood: targetMood,
        timeMax,
        excludeIds
      }, 1)
      if (aiResult) return aiResult
    } catch (e) {
      console.warn('智能推荐失败，降级到基础推荐:', e)
    }
  }

  // 3. 降级到基础推荐（原有逻辑）
  let candidates = filterPool(pool, targetMood, timeMax, excludeIds)

  // 放松 mood 约束
  if (candidates.length === 0 && targetMood) {
    candidates = filterPool(pool, null, timeMax, excludeIds)
  }

  // 放松全部约束，只排除已看
  if (candidates.length === 0) {
    candidates = pool.filter(d => !excludeIds.includes(d.id))
  }

  // 切到全量池重试
  if (candidates.length === 0) {
    candidates = all().filter(d => !excludeIds.includes(d.id))
  }

  // 全部看完了 → 重置
  if (candidates.length === 0) {
    candidates = [...pool]
  }

  const pick = candidates[Math.floor(Math.random() * candidates.length)]
  return pick || pool[0]
}

/** 池内筛选 */
function filterPool(pool, targetMood, timeMax, excludeIds) {
  return pool.filter(d => {
    if (excludeIds.includes(d.id)) return false
    if (targetMood && !d.mood.includes(targetMood)) return false
    if (timeMax && d.cookTime > timeMax) return false
    return true
  })
}

/* ==========================================
   查询 API
   ========================================== */

function all() {
  return [].concat(home, couple, _health, _hotpot, _night, _quick)
}

function getPool(name) {
  return pools[name] || []
}

/** Fisher-Yates 洗牌 — 均匀随机 */
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pick(module, n = 1, excludeIds = []) {
  const pool = getPool(module).filter(d => !excludeIds.includes(d.id))
  if (pool.length === 0) return null
  if (n === 1) return pool[Math.floor(Math.random() * pool.length)]
  return shuffle(pool).slice(0, n)
}

function pickAny(n = 1, excludeIds = []) {
  const full = all().filter(d => !excludeIds.includes(d.id))
  if (full.length === 0) return null
  if (n === 1) return full[Math.floor(Math.random() * full.length)]
  return shuffle(full).slice(0, n)
}

function getById(id) {
  return all().find(d => d.id === id) || null
}

function filterByScene(scene) {
  return all().filter(d => d.scene.includes(scene))
}

function filterByMood(mood) {
  return all().filter(d => d.mood.includes(mood))
}

/* ==========================================
   UI 格式化 — 将 foods 字段映射到 UI 期望字段
   ========================================== */

const QUOTES = {
  '酸甜': '酸酸甜甜，像生活的两面。',
  '咸香': '一碟家常味，最抚凡人心。',
  '酱香': '酱汁浓稠，裹住一天的满足。',
  '酸辣': '酸辣开胃，把疲惫一口吃掉。',
  '麻辣': '麻麻辣辣，像生活该有的热闹。',
  '咸鲜': '简单调味，吃的是食材本味。',
  '鲜美': '鲜到眉毛掉下来。',
  '清甜': '淡淡的甜，是食材自己的味道。',
  '甜香': '甜甜的，是今天的小确幸。',
  '甜咸': '甜中带咸，生活就该有滋有味。',
  '咸辣': '一口下去，食欲全开了。',
  '微辣': '微微的辣，刚刚好的温度。',
  '蒜香': '蒜香四溢，最简单的幸福感。',
  '蒜香清爽': '蒜香过后，满口清爽。',
  '蒜香鲜美': '蒜蓉和海鲜，天生一对。',
  '蒜香微辣': '蒜香里藏着一点小脾气。',
  '清淡': '清清淡淡，让身体喘口气。',
  '酸咸': '酸得恰到好处，咸得不争不抢。',
  '浓郁': '浓稠的汤汁，把幸福炖进碗里。',
  '奶香': '奶香扑鼻，像被温柔拥抱。',
  '孜然': '孜然一撒，就有了烟火气。',
  '甘甜': '慢慢煮，把甜都煮进汤里。',
  '酸爽': '酸得抖一抖，爽得停不下。',
  '甜糯': '软软糯糯，甜到心里去。',
  '咖喱浓郁': '咖喱咕嘟咕嘟，烦恼统统煮掉。',
  '酸甜浓郁': '浓稠酸甜，像被番茄拥抱。',
  '咸甜': '咸中一缕甜，日式锅物的温柔。',
  '清爽': '干干净净，吃得很轻盈。',
  '香脆': '咔嚓一声，脆到心里。',
  '嫩滑': '滑进嘴里，嫩到不用嚼。',
  '香酥': '外酥里嫩，一口满足。',
  '软糯': '软软糯糯，像躺在云朵上。',
  '甜蜜': '甜丝丝的，是今天的好心情。'
}

const QUOTE_DEFAULT = '好好吃饭，好好生活。'

const GRADIENT_MAP = {
  _quick:    'linear-gradient(158deg, #FEF3E0 0%, #FFF8EE 30%, #FFFCF7 62%, #FDF4E2 100%)',
  _soup:     'linear-gradient(158deg, #F3ECE2 0%, #F9F4EB 30%, #FFFCF7 62%, #F5EEE3 100%)',
  _green:    'linear-gradient(158deg, #EEF3EA 0%, #F4F9F1 30%, #FFFCF7 62%, #F0F6EC 100%)',
  _meat:     'linear-gradient(158deg, #F7E4D0 0%, #FCEDDC 30%, #FFFCF7 62%, #F8E6D3 100%)',
  _noodle:   'linear-gradient(158deg, #FAF1E2 0%, #FDF7EE 30%, #FFFCF7 62%, #FBF3E6 100%)',
  _cold:     'linear-gradient(158deg, #F0F5ED 0%, #F6FAF3 30%, #FFFCF7 62%, #F2F7EF 100%)',
  _spicy:    'linear-gradient(158deg, #F7E7D8 0%, #FCEFE2 30%, #FFFCF7 62%, #F8E9DA 100%)',
  _rice:     'linear-gradient(158deg, #FBF0DE 0%, #FEF6EA 30%, #FFFCF7 62%, #FCF2E2 100%)',
  _stew:     'linear-gradient(158deg, #FDEAD6 0%, #FFF1E3 30%, #FFFCF7 62%, #FEECD9 100%)',
  _seafood:  'linear-gradient(158deg, #EDF0F4 0%, #F4F6F9 30%, #FFFCF7 62%, #EFF2F6 100%)',
  _steam:    'linear-gradient(158deg, #F5F0E8 0%, #FAF5ED 30%, #FFFCF7 62%, #F7F2EA 100%)',
  _porridge: 'linear-gradient(158deg, #F4EFE6 0%, #F9F5ED 30%, #FFFCF7 62%, #F6F1E8 100%)',
  _sweet:    'linear-gradient(158deg, #FBF1E8 0%, #FEF7F0 30%, #FFFCF7 62%, #FCF3EA 100%)',
  _egg:      'linear-gradient(158deg, #FFF6E8 0%, #FFFAF2 30%, #FFFCF7 62%, #FEF7EA 100%)'
}

const GRADIENT_DEFAULT = 'linear-gradient(158deg, #F5F0E8 0%, #FAF5ED 30%, #FFFCF7 62%, #F7F2EA 100%)'

/** 根据标签/风味推导渐变色 */
function pickGradient(tags, flavor) {
  if (!tags || !tags.length) return GRADIENT_DEFAULT
  const t = tags.map(x => x.toLowerCase())
  if (t.some(x => x.includes('炖')))  return GRADIENT_MAP._stew
  if (t.some(x => x.includes('汤') || x.includes('暖胃') || x.includes('温热'))) return GRADIENT_MAP._soup
  if (t.some(x => x.includes('粥')))  return GRADIENT_MAP._porridge
  if (t.some(x => x.includes('蒸')))  return GRADIENT_MAP._steam
  if (t.some(x => x.includes('凉拌') || x.includes('沙拉'))) return GRADIENT_MAP._cold
  if (t.some(x => x.includes('面') || x.includes('粉'))) return GRADIENT_MAP._noodle
  if (t.some(x => x.includes('饭') || x.includes('主食'))) return GRADIENT_MAP._rice
  if (t.some(x => x.includes('辣')))  return GRADIENT_MAP._spicy
  if (t.some(x => x.includes('海鲜') || x.includes('鱼') || x.includes('虾'))) return GRADIENT_MAP._seafood
  if (t.some(x => x.includes('素') || x.includes('低卡') || x.includes('菜') || x.includes('纤维') || x.includes('清淡'))) return GRADIENT_MAP._green
  if (t.some(x => x.includes('蛋')))  return GRADIENT_MAP._egg
  if (t.some(x => x.includes('甜') || x.includes('糖'))) return GRADIENT_MAP._sweet
  if (t.some(x => x.includes('肉') || x.includes('硬菜') || x.includes('浓郁') || x.includes('酱香') || x.includes('蛋白'))) return GRADIENT_MAP._meat
  if (t.some(x => x.includes('快手') || x.includes('下饭'))) return GRADIENT_MAP._quick
  return GRADIENT_DEFAULT
}

/**
 * 将 foods 数据转为 UI 渲染所需格式
 */
function formatForUI(dish) {
  if (!dish) return {}
  return {
    id: dish.id,
    name: dish.name,
    emoji: dish.image || '🍽',
    quote: QUOTES[dish.flavor] || QUOTE_DEFAULT,
    time: '约' + dish.cookTime + '分钟',
    timeMinutes: dish.cookTime,
    taste: dish.flavor,
    serving: '2人份',
    servingNumber: 2,
    ingredients: dish.ingredients || [],
    recipe: dish.recipe || [],
    illustrationBg: pickGradient(dish.tags, dish.flavor),
    category: (dish.tags && dish.tags[0]) || '',
    moods: dish.mood || [],
    scenes: dish.scene || [],
    tags: dish.tags || [],
    flavor: dish.flavor
  }
}

module.exports = {
  home,
  couple,
  get health() { return _health },
  get hotpot() { return _hotpot },
  get night()  { return _night },
  get quick()  { return _quick },
  recommend,
  all,
  getPool,
  pick,
  pickAny,
  getById,
  filterByScene,
  filterByMood,
  formatForUI,
  shuffle,
  // 导出智能推荐引擎
  smartRecommend: aiRecommend
}
