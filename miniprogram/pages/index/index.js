/**
 * 首页 — "今天吃什么"
 *
 * 气质: 奶油色亚麻封面的食谱日记
 * 核心: 1 秒进入"被照顾"的情绪状态
 */

const { pickAny, couple, health, formatForUI, shuffle } = require('../../utils/foods/index')
const { getTimePeriod } = require('../../utils/timeGreeting')
const { toRecipe, toDecision, toCouple, toFamily, toHealth } = require('../../utils/navigate')
const { PAGE_FADE_IN_DELAY, INSPIRATION_LOAD_DELAY } = require('../../utils/constants')

Page({

  data: {

    // 页面淡入就绪
    pageReady: false,

    // 时段标识 → 驱动 CSS 色温
    timePeriod: 'morning',

    // 时间标签（显示在标记点旁）
    timeLabel: '清晨',

    // 双层欢迎文案
    greeting: {
      main: '今天，也要认真吃饭',
      sub: ''
    },

    // 今日推荐
    todayDish: {},

    // 横向灵感卡片
    inspirations: []
  },

  /* ==========================================
     生命周期
     ========================================== */

  onLoad() {
    this.initPage()
    setTimeout(() => this.setData({ pageReady: true }), PAGE_FADE_IN_DELAY)
    // 灵感卡片延迟加载，不阻塞首屏
    setTimeout(() => {
      this.setData({ inspirations: this.buildInspirationsData() })
    }, INSPIRATION_LOAD_DELAY)
  },

  onShow() {
    this.updateTimePeriod()
  },

  /* ==========================================
     核心交互
     ========================================== */

  onMainDecision() {
    wx.vibrateShort({ type: 'medium' })
    toDecision()
  },

  // 长按快速决策 - 直接跳转到结果页
  onQuickDecision() {
    wx.vibrateShort({ type: 'heavy' })
    const dish = pickAny()
    if (!dish) {
      wx.showToast({ title: '暂无菜品', icon: 'none' })
      return
    }
    // 直接跳转到结果页，跳过决策流程
    wx.navigateTo({
      url: `/pages/result/result?dishId=${dish.id}&quickMode=1`
    })
  },

  onTapRecommend() {
    wx.vibrateShort({ type: 'light' })
    const food = this.data.todayDish
    if (food && food.id) toRecipe(food)
  },

  onTapCouple() {
    wx.vibrateShort({ type: 'light' })
    toCouple()
  },

  onTapFamily() {
    wx.vibrateShort({ type: 'light' })
    toFamily()
  },

  onTapWellness() {
    wx.vibrateShort({ type: 'light' })
    toHealth()
  },

  onTapInspiration(e) {
    const { name } = e.currentTarget.dataset
    wx.vibrateShort({ type: 'light' })
    wx.showToast({ title: name, icon: 'none', duration: 1000 })
  },

  /* ==========================================
     内部方法
     ========================================== */

  initPage() {
    const timeData = getTimePeriod()
    const dish = formatForUI(pickAny())
    this.setData({
      timePeriod: timeData.timePeriod,
      timeLabel: timeData.timeLabel,
      greeting: { main: '今天，也要认真吃饭', sub: timeData.greetingSub },
      todayDish: dish
    })
  },

  updateTimePeriod() {
    const prev = this.data.timePeriod
    const data = getTimePeriod()
    if (data.timePeriod === prev) return // 时段未变，跳过 setData
    this.setData({
      timePeriod: data.timePeriod,
      timeLabel: data.timeLabel,
      greeting: { main: '今天，也要认真吃饭', sub: data.greetingSub }
    })
  },

  /** 灵感卡片数据 */
  buildInspirationsData() {
    const homePool = (couple && couple.length ? couple : []).concat(health || [])
    const randomPick = pickAny(12)
    const randomPool = randomPick ? (Array.isArray(randomPick) ? randomPick : [randomPick]) : []
    const pool = randomPool.length ? randomPool : (homePool.length ? homePool : [])
    const shuffled = shuffle(pool)
    const picks = shuffled.slice(0, 6)
    if (!picks.length) return []
    return picks.map(d => {
      const f = formatForUI(d)
      return {
        id: f.id, emoji: f.emoji, name: f.name,
        tag: f.taste + ' · ' + f.time, illustrationBg: f.illustrationBg
      }
    })
  }

})
