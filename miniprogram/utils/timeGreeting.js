/**
 * 时段感知工具 — 统一的时段判定和文案
 *
 * 消除 index.js / decision.js / mine.js 中重复的时段逻辑
 */

/**
 * 时段分组枚举
 */
const PERIOD = {
  MORNING: 'morning',
  NOON: 'noon',
  AFTERNOON: 'afternoon',
  EVENING: 'evening',
  NIGHT: 'night',
  LATENIGHT: 'latenight'
}

/**
 * 根据当前小时返回时段数据
 *
 * @returns {{
 *   timePeriod: string       // CSS class 后缀
 *   timeLabel: string        // 短标签
 *   greetingSub: string      // 首页副问候语
 *   greetingMain: string     // 决策/我的页问候语
 * }}
 */
function getTimePeriod() {
  const h = new Date().getHours()

  if (h >= 6 && h < 9) {
    return {
      timePeriod: PERIOD.MORNING,
      timeLabel: '清晨',
      greetingSub: '早安。今天想吃点什么暖暖的一天？',
      greetingMain: '早上好。今天想怎么吃？'
    }
  }
  if (h >= 9 && h < 11) {
    return {
      timePeriod: PERIOD.MORNING,
      timeLabel: '上午',
      greetingSub: '上午好。不着急，慢慢想。',
      greetingMain: '上午好。今天想怎么吃？'
    }
  }
  if (h >= 11 && h < 14) {
    return {
      timePeriod: PERIOD.NOON,
      timeLabel: '正午',
      greetingSub: '中午了。别将就，好好吃一顿。',
      greetingMain: '中午了。今天想怎么吃？'
    }
  }
  if (h >= 14 && h < 17) {
    return {
      timePeriod: PERIOD.AFTERNOON,
      timeLabel: '下午',
      greetingSub: '下午了。喝杯茶，顺便想想晚上吃什么。',
      greetingMain: '下午好。今天想怎么吃？'
    }
  }
  if (h >= 17 && h < 20) {
    return {
      timePeriod: PERIOD.EVENING,
      timeLabel: '傍晚',
      greetingSub: '辛苦了。今晚好好吃一顿。',
      greetingMain: '辛苦了。今晚想怎么吃？'
    }
  }
  if (h >= 20 && h < 23) {
    return {
      timePeriod: PERIOD.NIGHT,
      timeLabel: '夜晚',
      greetingSub: '夜深了。煮碗面也好。',
      greetingMain: '夜深了。想吃点什么？'
    }
  }
  return {
    timePeriod: PERIOD.LATENIGHT,
    timeLabel: '深夜',
    greetingSub: '太晚了。明天再想吧。晚安。',
    greetingMain: '这么晚了。想吃点什么？'
  }
}

/**
 * 「我的」页欢迎语 — 更完整的情绪文案
 */
function getMineGreeting() {
  const h = new Date().getHours()
  if (h >= 6 && h < 9)  return '早安。今天也要好好吃饭 ✨'
  if (h >= 9 && h < 11) return '上午好。不着急，慢慢来。'
  if (h >= 11 && h < 14) return '中午了。别将就，好好吃一顿。'
  if (h >= 14 && h < 17) return '下午好。喝杯茶，歇一歇。'
  if (h >= 17 && h < 20) return '辛苦了。今晚想吃点什么？'
  if (h >= 20 && h < 23) return '夜深了。暖暖的，简简单单就好。'
  return '这么晚了。明天再好好吃吧。晚安。'
}

/**
 * 根据小时获取推荐理由（结果页用）
 */
function getMealReason(dish) {
  const h = new Date().getHours()
  const tags = dish.tags || []

  // 时段理由
  if (h >= 6 && h < 9)  return '清晨来一份，轻盈地开启新的一天。'
  if (h >= 9 && h < 11) return '上午的阳光正好，这份刚好配你的心情。'
  if (h >= 11 && h < 14) return '中午了，别将就。这顿值得好好吃。'
  if (h >= 14 && h < 17) return '下午的倦意，用这口温柔来化解。'
  if (h >= 17 && h < 20) return '辛苦了一天，今晚就用这顿犒劳自己。'
  if (h >= 20 && h < 23) return '夜深了，简简单单的暖意最治愈。'
  if (h >= 23 || h < 6)  return '深夜了。吃完这个就好好睡吧。'

  // 标签理由
  if (tags.includes('暖胃') || tags.includes('温热')) return '一口暖到胃里，像被轻轻抱了一下。'
  if (tags.includes('低卡') || tags.includes('高纤维')) return '轻盈无负担，身体会感谢你的选择。'
  if (tags.includes('下饭') || tags.includes('下饭菜')) return '配一碗热米饭，就是最踏实的幸福感。'
  if (tags.includes('快手')) return '不费时不费力，但味道一点不打折。'
  if (tags.includes('炖菜') || tags.includes('汤品')) return '慢慢炖出来的味道，像今天的节奏，不急不躁。'
  if (tags.includes('清蒸')) return '蒸汽带出食材最本真的味道。干干净净。'

  return '就是它了。胃和心都说好。'
}

module.exports = {
  PERIOD,
  getTimePeriod,
  getMineGreeting,
  getMealReason
}
