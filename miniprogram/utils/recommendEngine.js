/**
 * 智能推荐引擎
 * 基于用户偏好、时间段、历史记录的加权推荐
 */

const STORAGE_KEY = {
  HISTORY: 'user_food_history',      // 用户历史记录
  PREFERENCES: 'user_preferences'    // 用户偏好权重
}

// 时间段推荐权重
const TIME_WEIGHTS = {
  morning: {
    tags: { '粥': 2.0, '清淡': 1.8, '蒸': 1.5, '暖胃': 1.8, '蛋': 1.6 },
    cookTime: { max: 25, weight: 1.5 }  // 早上偏好快手菜
  },
  noon: {
    tags: { '下饭': 1.8, '硬菜': 1.5, '主食': 1.6, '饭': 1.5 },
    cookTime: { max: 40, weight: 1.2 }
  },
  afternoon: {
    tags: { '轻食': 2.0, '低卡': 1.8, '清爽': 1.6, '凉拌': 1.5 },
    cookTime: { max: 20, weight: 1.8 }
  },
  evening: {
    tags: { '汤': 1.8, '炖': 1.6, '暖胃': 1.5, '温热': 1.5 },
    cookTime: { max: 50, weight: 1.0 }
  },
  night: {
    tags: { '夜宵': 2.5, '轻食': 2.0, '低卡': 1.8, '清淡': 1.6 },
    cookTime: { max: 20, weight: 2.0 }
  }
}

/**
 * 获取用户历史记录
 */
function getUserHistory() {
  try {
    const history = wx.getStorageSync(STORAGE_KEY.HISTORY) || []
    return Array.isArray(history) ? history : []
  } catch (e) {
    console.error('读取历史记录失败:', e)
    return []
  }
}

/**
 * 记录用户选择
 * @param {Object} dish - 菜品对象
 * @param {string} action - 'confirm' | 'skip' | 'favorite'
 */
function recordUserAction(dish, action = 'confirm') {
  if (!dish || !dish.id) return

  try {
    const history = getUserHistory()
    const record = {
      dishId: dish.id,
      name: dish.name,
      action: action,
      flavor: dish.flavor,
      tags: dish.tags || [],
      mood: dish.mood || [],
      timestamp: Date.now()
    }

    // 保留最近200条记录
    history.unshift(record)
    if (history.length > 200) history.splice(200)

    wx.setStorageSync(STORAGE_KEY.HISTORY, history)

    // 更新用户偏好权重
    updatePreferences(record, action)
  } catch (e) {
    console.error('记录用户行为失败:', e)
  }
}

/**
 * 更新用户偏好权重
 */
function updatePreferences(record, action) {
  try {
    const prefs = wx.getStorageSync(STORAGE_KEY.PREFERENCES) || {
      flavors: {},
      tags: {},
      moods: {}
    }

    const weight = action === 'confirm' ? 1 : (action === 'favorite' ? 2 : -0.5)

    // 更新口味偏好
    if (record.flavor) {
      prefs.flavors[record.flavor] = (prefs.flavors[record.flavor] || 0) + weight
    }

    // 更新标签偏好
    (record.tags || []).forEach(tag => {
      prefs.tags[tag] = (prefs.tags[tag] || 0) + weight * 0.5
    })

    // 更新心情偏好
    (record.mood || []).forEach(mood => {
      prefs.moods[mood] = (prefs.moods[mood] || 0) + weight * 0.3
    })

    wx.setStorageSync(STORAGE_KEY.PREFERENCES, prefs)
  } catch (e) {
    console.error('更新偏好失败:', e)
  }
}

/**
 * 获取用户偏好
 */
function getUserPreferences() {
  try {
    return wx.getStorageSync(STORAGE_KEY.PREFERENCES) || {
      flavors: {},
      tags: {},
      moods: {}
    }
  } catch (e) {
    return { flavors: {}, tags: {}, moods: {} }
  }
}

/**
 * 计算菜品推荐分数
 * @param {Object} dish - 菜品对象
 * @param {string} timePeriod - 时间段
 * @param {Array} recentIds - 最近推荐过的菜品ID
 */
function calculateScore(dish, timePeriod = 'noon', recentIds = []) {
  let score = 1.0

  // 1. 避免短期重复 - 强惩罚
  if (recentIds.includes(dish.id)) {
    const index = recentIds.indexOf(dish.id)
    // 越近的重复惩罚越重
    score *= Math.max(0.1, 1 - (10 - index) * 0.1)
  }

  // 2. 时间段权重
  const timeWeight = TIME_WEIGHTS[timePeriod] || TIME_WEIGHTS.noon

  // 时间段标签匹配
  if (dish.tags && timeWeight.tags) {
    dish.tags.forEach(tag => {
      if (timeWeight.tags[tag]) {
        score *= timeWeight.tags[tag]
      }
    })
  }

  // 烹饪时间匹配
  if (timeWeight.cookTime && dish.cookTime) {
    if (dish.cookTime <= timeWeight.cookTime.max) {
      score *= timeWeight.cookTime.weight
    }
  }

  // 3. 用户偏好权重
  const prefs = getUserPreferences()

  // 口味偏好
  if (dish.flavor && prefs.flavors[dish.flavor]) {
    score *= (1 + prefs.flavors[dish.flavor] * 0.2)
  }

  // 标签偏好
  if (dish.tags) {
    dish.tags.forEach(tag => {
      if (prefs.tags[tag] && prefs.tags[tag] > 0) {
        score *= (1 + prefs.tags[tag] * 0.1)
      }
    })
  }

  // 心情偏好
  if (dish.mood) {
    dish.mood.forEach(mood => {
      if (prefs.moods[mood] && prefs.moods[mood] > 0) {
        score *= (1 + prefs.moods[mood] * 0.15)
      }
    })
  }

  // 4. 随机扰动 (20%) - 保持探索性
  score *= (0.9 + Math.random() * 0.2)

  return score
}

/**
 * 智能推荐 - 带加权和协同过滤
 * @param {Array} pool - 候选菜品池
 * @param {string} timePeriod - 时间段
 * @param {Object} filters - 额外过滤条件 { mood, timeMax, excludeIds }
 * @param {number} count - 推荐数量
 */
function smartRecommend(pool, timePeriod = 'noon', filters = {}, count = 1) {
  if (!pool || pool.length === 0) return null

  const { mood, timeMax, excludeIds = [] } = filters

  // 1. 基础过滤
  let candidates = pool.filter(dish => {
    if (excludeIds.includes(dish.id)) return false
    if (mood && dish.mood && !dish.mood.includes(mood)) return false
    if (timeMax && dish.cookTime > timeMax) return false
    return true
  })

  // 如果过滤太严格，放松约束
  if (candidates.length === 0) {
    candidates = pool.filter(d => !excludeIds.includes(d.id))
  }

  if (candidates.length === 0) {
    candidates = [...pool]
  }

  // 2. 获取最近10次推荐的ID（避免短期重复）
  const history = getUserHistory()
  const recentIds = history.slice(0, 10).map(h => h.dishId)

  // 3. 计算每个候选的分数
  const scored = candidates.map(dish => ({
    dish,
    score: calculateScore(dish, timePeriod, recentIds)
  }))

  // 4. 按分数排序
  scored.sort((a, b) => b.score - a.score)

  // 5. 采用加权随机 - 从top 30%中随机选择，保持惊喜感
  const topPercent = Math.max(3, Math.floor(scored.length * 0.3))
  const topCandidates = scored.slice(0, topPercent)

  if (count === 1) {
    // 单个推荐：加权随机
    const totalScore = topCandidates.reduce((sum, item) => sum + item.score, 0)
    let random = Math.random() * totalScore
    for (const item of topCandidates) {
      random -= item.score
      if (random <= 0) return item.dish
    }
    return topCandidates[0].dish
  } else {
    // 多个推荐：返回top N
    return topCandidates.slice(0, count).map(item => item.dish)
  }
}

/**
 * 获取最近N天没推荐过的菜品
 */
function getRecentExcludeIds(days = 3) {
  const history = getUserHistory()
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  return history
    .filter(h => h.timestamp > cutoff && h.action === 'confirm')
    .map(h => h.dishId)
}

/**
 * 清除用户数据（用于测试或重置）
 */
function clearUserData() {
  try {
    wx.removeStorageSync(STORAGE_KEY.HISTORY)
    wx.removeStorageSync(STORAGE_KEY.PREFERENCES)
    return true
  } catch (e) {
    console.error('清除数据失败:', e)
    return false
  }
}

module.exports = {
  recordUserAction,
  smartRecommend,
  getUserHistory,
  getUserPreferences,
  getRecentExcludeIds,
  clearUserData,
  calculateScore
}