/**
 * 今日养生推荐 — 低油低糖 / 清淡饮食
 */
const { recommend, health, formatForUI, shuffle } = require('../../utils/foods/index')
const { add: addHistory } = require('../../utils/history')
const { toRecipe } = require('../../utils/navigate')

Page({
  data: {
    pageReady: false,
    dish: {},
    suggestions: [],
    seenIds: [],
    wellnessTip: ''
  },

  onLoad() {
    this.refresh()
    setTimeout(() => this.setData({ pageReady: true }), 60)
  },

  refresh() {
    const raw = recommend({ scene: 'wellness', excludeIds: this.data.seenIds })
    const dish = formatForUI(raw)
    if (dish && dish.id) {
      this.setData({
        dish: { ...dish, healthTags: dish.tags ? dish.tags.slice(0, 3) : ['均衡营养', '适量', '健康'] },
        seenIds: [...this.data.seenIds, dish.id],
        wellnessTip: this.pickTip(dish)
      })
    }

    // 养生灵感
    const pool = (health && health.length ? health : [])
    const cards = shuffle(pool).slice(0, 6).map(d => {
      const f = formatForUI(d)
      return { id: f.id, emoji: f.emoji, name: f.name, tag: f.taste + ' · ' + f.time, illustrationBg: f.illustrationBg }
    })
    this.setData({ suggestions: cards })
  },

  /** 养生小语 */
  pickTip(dish) {
    const tags = dish.tags || []
    if (tags.some(t => t.includes('蒸'))) return '清蒸最能保留食材营养和本味，少油少盐，对身体最友好。'
    if (tags.some(t => t.includes('汤') || t.includes('暖胃'))) return '汤品温和养胃，饭前喝一碗汤有助消化，也能自然减少主食摄入。'
    if (tags.some(t => t.includes('凉拌') || t.includes('沙拉'))) return '凉拌少油清爽，保留食材原味和脆嫩口感。不过脾胃虚寒的人不宜多吃。'
    if (tags.some(t => t.includes('粥'))) return '粥品易消化养胃，早晚一碗，肠胃没负担。'
    if (tags.some(t => t.includes('炖'))) return '慢炖使蛋白质更易吸收，汤中的营养对身体和皮肤都有益。'
    if (tags.some(t => t.includes('低卡') || t.includes('纤维'))) return '高纤维低热量，营养密度高，吃饱也不怕。'
    if (tags.some(t => t.includes('蛋') || t.includes('蛋白'))) return '优质蛋白，低脂易吸收，是理想的健康食材。'
    return '细嚼慢咽，七分饱就好。好好对待身体，它会回报你的。'
  },

  onSwap() {
    wx.vibrateShort({ type: 'medium' })
    this.refresh()
  },

  onConfirm() {
    wx.vibrateShort({ type: 'heavy' })
    addHistory(this.data.dish, 'wellness')
    wx.showToast({ title: '好好照顾自己 🌿', icon: 'none', duration: 1600 })
  },

  onTapDish() {
    wx.vibrateShort({ type: 'light' })
    toRecipe(this.data.dish)
  },

  onTapSuggestion(e) {
    wx.vibrateShort({ type: 'light' })
    const id = e.currentTarget.dataset.id
    const raw = (health && health.length ? health : []).find(x => x.id === id)
    if (raw) toRecipe(formatForUI(raw))
  }
})
