/**
 * 情侣双人餐 — 两个人的餐桌
 */
const { couple, pick, formatForUI, shuffle } = require('../../utils/foods/index')
const { add: addHistory } = require('../../utils/history')
const { toRecipe } = require('../../utils/navigate')

Page({
  data: {
    pageReady: false,
    dish: {},
    suggestions: [],
    seenIds: []
  },

  onLoad() {
    this.refresh()
    setTimeout(() => this.setData({ pageReady: true }), 60)
  },

  /** 刷新主推荐 + 灵感卡片 */
  refresh() {
    const raw = pick('couple', 1, this.data.seenIds)
    const dish = formatForUI(raw)
    if (dish && dish.id) {
      this.setData({
        dish,
        seenIds: [...this.data.seenIds, dish.id]
      })
    }

    // 更多双人灵感
    const pool = (couple && couple.length ? couple : [])
    const cards = shuffle(pool).slice(0, 6).map(d => {
      const f = formatForUI(d)
      return { id: f.id, emoji: f.emoji, name: f.name, tag: f.taste + ' · ' + f.time, illustrationBg: f.illustrationBg }
    })
    this.setData({ suggestions: cards })
  },

  onSwap() {
    wx.vibrateShort({ type: 'medium' })
    this.refresh()
  },

  onConfirm() {
    wx.vibrateShort({ type: 'heavy' })
    addHistory(this.data.dish, 'couple')
    wx.showToast({ title: '你俩今晚就吃这个！🍽', icon: 'none', duration: 1600 })
  },

  onTapDish() {
    wx.vibrateShort({ type: 'light' })
    toRecipe(this.data.dish)
  },

  onTapSuggestion(e) {
    wx.vibrateShort({ type: 'light' })
    const id = e.currentTarget.dataset.id
    const raw = (couple && couple.length ? couple : []).find(x => x.id === id)
    if (raw) toRecipe(formatForUI(raw))
  }
})
