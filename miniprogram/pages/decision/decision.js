/**
 * 决策页 — 选择场景 / 心情 / 时间
 * 核心流程: 用户选择 → 点击决策 → 动画过渡 → 跳转结果页
 */

const { recommend, formatForUI } = require('../../utils/foods/index')
const { getTimePeriod } = require('../../utils/timeGreeting')
const { PAGE_FADE_IN_DELAY, TIME_UNLIMITED, THINK_DELAY_MS, SKIP_THINK_DELAY_MS } = require('../../utils/constants')

Page({

  data: {
    pageReady: false,

    // 选择项
    selectedScene: '',    // solo / couple / family / wellness
    selectedMood: '',     // tired / reward / casual / warm / light
    selectedTime: 0,      // 15 / 30 / 60 / TIME_UNLIMITED

    // 决策状态
    isThinking: false,
    thinkingText: '正在帮你挑选...',

    // 顶部欢迎文案（时段感知）
    greetingText: '今天想怎么吃？'
  },

  /* ==========================================
     生命周期
     ========================================== */

  onLoad() {
    this.setGreeting()
    setTimeout(() => this.setData({ pageReady: true }), PAGE_FADE_IN_DELAY)
  },

  onShow() {
    this.setData({ isThinking: false })
  },

  /* ==========================================
     选择交互
     ========================================== */

  /**
   * 场景选择 - 单选
   */
  onSceneTap(e) {
    const scene = e.currentTarget.dataset.scene
    wx.vibrateShort({ type: 'light' })
    this.setData({
      selectedScene: this.data.selectedScene === scene ? '' : scene,
      isThinking: false
    })
  },

  /**
   * 心情选择 - 单选
   */
  onMoodTap(e) {
    const mood = e.currentTarget.dataset.mood
    wx.vibrateShort({ type: 'light' })
    this.setData({
      selectedMood: this.data.selectedMood === mood ? '' : mood,
      isThinking: false
    })
  },

  /**
   * 时间选择 - 单选
   */
  onTimeTap(e) {
    const time = parseInt(e.currentTarget.dataset.time)
    wx.vibrateShort({ type: 'light' })
    this.setData({
      selectedTime: this.data.selectedTime === time ? 0 : time,
      isThinking: false
    })
  },

  /* ==========================================
     核心决策流程
     ========================================== */

  /**
   * 点击「帮我决定」
   */
  onDecide() {
    wx.vibrateShort({ type: 'medium' })

    // 构建筛选条件
    const filters = {
      scene: this.data.selectedScene || null,
      mood: this.data.selectedMood || null,
      timeMax: this.data.selectedTime > 0 && this.data.selectedTime < TIME_UNLIMITED
        ? this.data.selectedTime
        : null,
      excludeIds: []
    }

    // 推荐
    const { timePeriod } = getTimePeriod()
    let dish = recommend({
      ...filters,
      timePeriod,
      useAI: true
    })
    if (!dish) return
    dish = formatForUI(dish)

    // 进入思考动画
    this.startThinking()

    // 将结果数据序列化后通过 URL 参数传递
    const dishData = encodeURIComponent(JSON.stringify(dish))
    const filterData = encodeURIComponent(JSON.stringify(filters))

    setTimeout(() => {
      wx.navigateTo({
        url: `/pages/result/result?dish=${dishData}&filters=${filterData}`
      })
    }, THINK_DELAY_MS)
  },

  /**
   * 跳过筛选，直接推荐
   */
  onSkip() {
    wx.vibrateShort({ type: 'light' })
    const { timePeriod } = getTimePeriod()
    let dish = recommend({ timePeriod, useAI: true })
    if (!dish) return
    dish = formatForUI(dish)

    this.startThinking()

    const dishData = encodeURIComponent(JSON.stringify(dish))
    const filterData = encodeURIComponent(JSON.stringify({}))

    setTimeout(() => {
      wx.navigateTo({
        url: `/pages/result/result?dish=${dishData}&filters=${filterData}`
      })
    }, SKIP_THINK_DELAY_MS)
  },

  /* ==========================================
     内部方法
     ========================================== */

  startThinking() {
    const phrases = [
      '正在帮你挑选...',
      '看看今天适合什么...',
      '翻一翻食谱本...',
      '马上就好...'
    ]
    const text = phrases[Math.floor(Math.random() * phrases.length)]

    this.setData({
      isThinking: true,
      thinkingText: text
    })
  },

  setGreeting() {
    this.setData({ greetingText: getTimePeriod().greetingMain })
  }

})
