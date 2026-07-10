/**
 * 家庭营养套餐 — 荤素搭配 + 汤品
 */
const { recommend, formatForUI } = require('../../utils/foods/index')
const { add: addHistory } = require('../../utils/history')
const { toRecipe } = require('../../utils/navigate')

Page({
  data: {
    pageReady: false,
    mainDish: {},    // 主菜（荤）
    veggieDish: {},  // 素菜
    soupDish: {},    // 汤
    seenIds: []
  },

  onLoad() {
    this.refreshAll()
    setTimeout(() => this.setData({ pageReady: true }), 60)
  },

  /** 刷新三件套 */
  refreshAll() {
    const { seenIds } = this.data

    const main = recommend({ scene: 'family', mood: 'reward', timeMax: 60, excludeIds: seenIds })
    const newSeen = main ? [...seenIds, main.id] : [...seenIds]

    const veggie = recommend({ scene: 'family', mood: 'light', timeMax: 15, excludeIds: newSeen })
    if (veggie) newSeen.push(veggie.id)

    const soup = recommend({ scene: 'family', mood: 'warm', timeMax: 60, excludeIds: newSeen })
    if (soup) newSeen.push(soup.id)

    this.setData({
      mainDish: this.formatDish(main),
      veggieDish: this.formatPair(veggie),
      soupDish: this.formatPair(soup),
      seenIds: newSeen
    })
  },

  formatDish(d) {
    return d ? formatForUI(d) : { emoji: '🍽', name: '自由搭配', quote: '今天随心就好。', time: '灵活', taste: '随心', serving: '全家', illustrationBg: 'linear-gradient(158deg, #F5F0E8, #FAF5ED, #FFFCF7, #F7F2EA)' }
  },

  formatPair(d) {
    if (!d) return { emoji: '🥬', name: '随意搭配', tag: '看冰箱里有什么', time: '灵活', taste: '随心', serving: '2人份', ingredients: [], id: 0, illustrationBg: 'linear-gradient(158deg, #F0F5ED, #F6FAF3, #FFFCF7, #F2F7EF)' }
    const f = formatForUI(d)
    return {
      emoji: f.emoji, name: f.name,
      tag: f.taste + ' · ' + f.time,
      time: f.time, taste: f.taste, serving: f.serving,
      ingredients: f.ingredients, recipe: f.recipe,
      timeMinutes: f.timeMinutes, tags: f.tags,
      id: f.id, illustrationBg: f.illustrationBg,
      quote: f.quote
    }
  },

  onRefreshAll() {
    wx.vibrateShort({ type: 'medium' })
    this.refreshAll()
  },

  onConfirm() {
    wx.vibrateShort({ type: 'heavy' })
    const { mainDish, veggieDish, soupDish } = this.data
    if (mainDish && mainDish.id) addHistory(mainDish, 'family')
    if (veggieDish && veggieDish.id) addHistory(veggieDish, 'family')
    if (soupDish && soupDish.id) addHistory(soupDish, 'family')
    wx.showToast({ title: '全家今晚就吃这套！🍽', icon: 'none', duration: 1600 })
  },

  onTapDish(e) {
    wx.vibrateShort({ type: 'light' })
    const type = e.currentTarget.dataset.type
    let food
    if (type === 'main') food = this.data.mainDish
    else if (type === 'veggie') food = this.data.veggieDish
    else food = this.data.soupDish
    toRecipe(food)
  }
})
