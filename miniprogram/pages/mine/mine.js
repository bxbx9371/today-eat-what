/**
 * 我的页 — 饮食生活空间
 *
 * 不是传统个人中心。是用户自己的"饮食日记本"。
 */

const { getAll, getFavorites, relativeDate } = require('../../utils/history')
const { getMineGreeting } = require('../../utils/timeGreeting')
const { toRecipe, switchToTable } = require('../../utils/navigate')

Page({
  data: {
    pageReady: false,

    greeting: '',
    moodQuote: '',

    totalDecisions: 0,
    totalFavorites: 0,

    favorites: [],
    recentList: [],

    preferences: [],

    showClearConfirm: false
  },

  onLoad() {
    this._initial = true
    this.loadAll()
    setTimeout(() => this.setData({ pageReady: true }), 60)
  },

  onShow() {
    if (this._initial) {
      this._initial = false
      return
    }
    this.loadAll()
  },

  loadAll() {
    const history = getAll()
    const favs = getFavorites()

    this._fullHistory = history
    this._fullFavs = favs

    const recent = history.slice(0, 5).map(x => ({
      id: x.id, name: x.name, emoji: x.emoji,
      time: x.time, taste: x.taste,
      date: x.date, dateLabel: relativeDate(x.date),
      timestamp: x.timestamp
    }))

    const slimFavs = favs.slice(0, 6).map(x => ({
      id: x.id, name: x.name, emoji: x.emoji,
      time: x.time, taste: x.taste
    }))

    this.setData({
      greeting: getMineGreeting(),
      moodQuote: this.pickQuote(),
      totalDecisions: history.length,
      totalFavorites: favs.length,
      favorites: slimFavs,
      recentList: recent,
      preferences: this.analyzePreferences(history)
    })
  },

  /** 随机情绪文案 */
  pickQuote() {
    const quotes = [
      '认真吃饭，也是认真生活。',
      '胃暖了，心就不会冷。',
      '每一顿饭，都是对自己的温柔。',
      '好好吃饭，是爱自己的开始。',
      '食物是生活里最踏实的幸福。',
      '不慌不忙，一口一口来。'
    ]
    return quotes[Math.floor(Math.random() * quotes.length)]
  },

  /** 从历史记录中分析饮食偏好标签 */
  analyzePreferences(history) {
    if (!history.length) return []
    const tagCounts = {}
    history.forEach(dish => {
      (dish.tags || []).forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1
      })
    })
    return Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }))
  },

  /** 点击收藏菜品 → 跳转做法 */
  onTapFav(e) {
    wx.vibrateShort({ type: 'light' })
    const dish = e.currentTarget.dataset.dish
    if (!dish || !dish.id) return
    const full = (this._fullFavs || []).find(x => x.id === dish.id) || dish
    toRecipe(full)
  },

  /** 点击最近吃过 → 跳转做法 */
  onTapRecent(e) {
    wx.vibrateShort({ type: 'light' })
    const dish = e.currentTarget.dataset.dish
    if (!dish || !dish.id) return
    const full = (this._fullHistory || []).find(x => x.id === dish.id && x.date === dish.date) || dish
    toRecipe(full)
  },

  /** 查看全部收藏 → 切到餐桌页 */
  onViewAllFavs() {
    switchToTable()
  },

  /** 关于产品 */
  onAbout() {
    wx.showModal({
      title: '关于 今天吃什么',
      content: '一个帮你决定今天吃什么的温暖小工具。\n\n没有广告，没有社交，没有外卖。\n只是轻轻地陪在你身边，\n帮你把每一顿饭，都变得认真一点。\n\n愿你好好吃饭，好好生活。',
      showCancel: false,
      confirmText: '好的'
    })
  },

  /** 确认清空记录 */
  onShowClear() {
    this.setData({ showClearConfirm: true })
  },

  onCancelClear() {
    this.setData({ showClearConfirm: false })
  },

  onConfirmClear() {
    wx.vibrateShort({ type: 'heavy' })
    try {
      wx.removeStorageSync('dining_history')
      wx.removeStorageSync('dining_favorites')
    } catch (_) { /* */ }
    this.setData({ showClearConfirm: false })
    this.loadAll()
    wx.showToast({ title: '记录已清空', icon: 'none', duration: 1200 })
  }
})
