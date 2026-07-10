/**
 * 餐桌历史记录 — 本地存储
 */
const { STORAGE_KEY, MAX_HISTORY } = require('./constants')

function getAll() {
  try {
    return wx.getStorageSync(STORAGE_KEY.HISTORY) || []
  } catch (_) {
    return []
  }
}

function saveAll(list) {
  try {
    wx.setStorageSync(STORAGE_KEY.HISTORY, list.slice(0, MAX_HISTORY))
  } catch (_) { /* quota exceeded, silently drop */ }
}

/** 添加一条就餐记录 */
function add(dish, scene) {
  const list = getAll()
  const today = formatDate(new Date())
  const idx = list.findIndex(x => x.id === dish.id && x.date === today)
  if (idx >= 0) list.splice(idx, 1)

  list.unshift({
    id: dish.id,
    name: dish.name,
    emoji: dish.emoji || '🍽',
    time: dish.time || '',
    taste: dish.taste || '',
    serving: dish.serving || '',
    tags: dish.tags || [],
    ingredients: dish.ingredients || [],
    recipe: dish.recipe || [],
    scene: scene || '',
    date: today,
    timestamp: Date.now()
  })
  saveAll(list)
}

/** 获取收藏 */
function getFavorites() {
  try {
    return wx.getStorageSync(STORAGE_KEY.FAVORITES) || []
  } catch (_) {
    return []
  }
}

/** 切换收藏 */
function toggleFavorite(dish) {
  const favs = getFavorites()
  const idx = favs.findIndex(x => x.id === dish.id)
  if (idx >= 0) {
    favs.splice(idx, 1)
  } else {
    favs.unshift({
      id: dish.id,
      name: dish.name,
      emoji: dish.emoji || '🍽',
      time: dish.time || '',
      taste: dish.taste || '',
      serving: dish.serving || '',
      tags: dish.tags || [],
      ingredients: dish.ingredients || [],
      recipe: dish.recipe || [],
      date: formatDate(new Date()),
      timestamp: Date.now()
    })
  }
  try {
    wx.setStorageSync(STORAGE_KEY.FAVORITES, favs)
  } catch (_) { /* */ }
  return favs
}

function isFavorite(id) {
  return getFavorites().some(x => x.id === id)
}

/** 获取最近 N 天记录 */
function getRecent(days) {
  const list = getAll()
  if (!days) return list
  const threshold = new Date()
  threshold.setDate(threshold.getDate() - days)
  const cutoff = formatDate(threshold)
  return list.filter(x => x.date >= cutoff)
}

function formatDate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return y + '-' + m + '-' + day
}

/** 相对时间文案 */
function relativeDate(dateStr) {
  const today = formatDate(new Date())
  if (dateStr === today) return '今天'
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (dateStr === formatDate(yesterday)) return '昨天'
  const d = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24))
  if (diffDays < 7) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return weekdays[d.getDay()]
  }
  return dateStr.slice(5) // MM-DD
}

module.exports = { getAll, add, getFavorites, toggleFavorite, isFavorite, getRecent, relativeDate }
