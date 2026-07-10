/**
 * 餐桌页 — 用户的饮食生活空间
 *
 * 不是订单页，不是外卖页。
 * 是用户自己的"餐桌日记"。
 */

const { getAll, getFavorites, toggleFavorite, isFavorite, relativeDate } = require('../../utils/history')
const { toRecipe, toDecision } = require('../../utils/navigate')

Page({
  data: {
    pageReady: false,

    // 今日餐桌
    todayDish: null,
    todayMood: '',

    // 最近吃过（时间流）
    recentList: [],

    // 收藏
    favorites: [],
    favCount: 0,

    // 统计
    totalCount: 0,
    streakDays: 0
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

    const today = this.formatToday()
    const fullToday = history.find(x => x.date === today) || null
    const todayDish = fullToday ? {
      id: fullToday.id, name: fullToday.name, emoji: fullToday.emoji,
      time: fullToday.time, taste: fullToday.taste, serving: fullToday.serving,
      date: fullToday.date
    } : null
    const todayMood = this.pickMood(todayDish)

    // 只取显示所需字段，避免 setData 序列化 ingredients/recipe 等大数组
    const recent = history.slice(0, 20).map(x => ({
      id: x.id, name: x.name, emoji: x.emoji,
      time: x.time, taste: x.taste, scene: x.scene,
      date: x.date, dateLabel: relativeDate(x.date),
      timestamp: x.timestamp
    }))

    const slimFavs = favs.slice(0, 8).map(x => ({
      id: x.id, name: x.name, emoji: x.emoji,
      time: x.time, taste: x.taste
    }))

    this.setData({
      todayDish,
      todayMood,
      recentList: recent,
      favorites: slimFavs,
      favCount: favs.length,
      totalCount: history.length,
      streakDays: this.calcStreak(history)
    })
  },

  /** 随机温暖文案 */
  pickMood(dish) {
    if (dish) {
      const phrases = [
        '认真吃饭的一天 ✨',
        '今天也好好对待自己了',
        '胃暖了，心就暖了',
        '一桌子的满足感',
        '好好吃饭，是爱自己的开始'
      ]
      return phrases[Math.floor(Math.random() * phrases.length)]
    }
    return '今天还没记录，想吃点什么？'
  },

  /** 计算连续记录天数 */
  calcStreak(history) {
    if (!history.length) return 0
    const dateSet = new Set(history.map(x => x.date))
    let streak = 0
    const d = new Date()
    if (!dateSet.has(this.formatDate(d))) return 0
    streak = 1
    d.setDate(d.getDate() - 1)
    while (dateSet.has(this.formatDate(d))) {
      streak++
      d.setDate(d.getDate() - 1)
    }
    return streak
  },

  /** 点击收藏 */
  onToggleFav(e) {
    wx.vibrateShort({ type: 'light' })
    const dish = e.currentTarget.dataset.dish
    if (!dish || !dish.id) return
    const favs = toggleFavorite(dish)
    this._fullFavs = favs
    this.setData({
      favorites: favs.slice(0, 8).map(x => ({
        id: x.id, name: x.name, emoji: x.emoji, time: x.time, taste: x.taste
      })),
      favCount: favs.length
    })
    wx.showToast({
      title: isFavorite(dish.id) ? '已收藏 ♡' : '已取消收藏',
      icon: 'none',
      duration: 1000
    })
  },

  /** 点击菜品跳转做法 */
  onTapDish(e) {
    wx.vibrateShort({ type: 'light' })
    const dish = e.currentTarget.dataset.dish
    if (!dish || !dish.id) return
    const full = (this._fullHistory || []).find(x => x.id === dish.id)
      || (this._fullFavs || []).find(x => x.id === dish.id)
      || dish
    toRecipe(full)
  },

  /** 前往决策页 */
  onGoDecide() {
    wx.vibrateShort({ type: 'medium' })
    toDecision()
  },

  formatToday() {
    return this.formatDate(new Date())
  },

  formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return y + '-' + m + '-' + day
  }
})
