/**
 * 全局常量
 */

/** 时间预算 — "不限时间" */
const TIME_UNLIMITED = 999

/** 结果页最多可换次数 */
const MAX_SWAPS = 5

/** 页面淡入延迟 (ms) */
const PAGE_FADE_IN_DELAY = 80

/** 灵感卡片延迟加载 (ms) */
const INSPIRATION_LOAD_DELAY = 200

/** 换菜动画时长 (ms) */
const SWAP_ANIMATION_MS = 240

/** 决策模拟思考时长 (ms) */
const THINK_DELAY_MS = 1200

/** 快选跳过思考时长 (ms) */
const SKIP_THINK_DELAY_MS = 800

/** 历史记录上限 */
const MAX_HISTORY = 50

/** 存储 Key */
const STORAGE_KEY = {
  HISTORY: 'dining_history',
  FAVORITES: 'dining_favorites'
}

module.exports = {
  TIME_UNLIMITED,
  MAX_SWAPS,
  PAGE_FADE_IN_DELAY,
  INSPIRATION_LOAD_DELAY,
  SWAP_ANIMATION_MS,
  THINK_DELAY_MS,
  SKIP_THINK_DELAY_MS,
  MAX_HISTORY,
  STORAGE_KEY
}
