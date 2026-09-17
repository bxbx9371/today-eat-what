/**
 * 结果页 — 沉浸式"今天吃这个"
 *
 * 核心交互:
 *   - 展示推荐菜品（情绪化表达）
 *   - 上一个 / 下一个（浏览看过的快照）
 *   - 换一个（调推荐引擎出新菜，限 MAX_SWAPS 次）
 *   - 就吃这个（确认）
 */

const { recommend, formatForUI } = require('../../utils/foods/index')
const { add: addHistory, isFavorite, toggleFavorite } = require('../../utils/history')
const { getMealReason } = require('../../utils/timeGreeting')
const { toRecipe } = require('../../utils/navigate')
const { SWAP_ANIMATION_MS, MAX_SWAPS } = require('../../utils/constants')

Page({

  data: {
    pageReady: false,
    isSwapping: false,
    breathe: false,

    dish: {},
    filters: {},

    // 看过快照: [{ dish, reason, tags, recipeText }, ...]
    // cursor 指向当前展示的索引
    seenSnapshots: [],
    cursor: 0,
    canGoPrev: false,
    canGoNext: false,

    // 推荐理由
    reason: '',

    // 展示标签（从 dish.tags 派生）
    tags: [],

    // 剩余可换次数
    swapLeft: MAX_SWAPS,

    // 做法展开
    showRecipe: false,
    recipeText: '',

    // 确认
    heartBurst: false,

    // 收藏
    isFavorited: false
  },

  /* ==========================================
     生命周期
     ========================================== */

  onLoad(options) {
    let dish = {}
    let filters = {}

    try {
      dish = JSON.parse(decodeURIComponent(options.dish || '{}'))
      filters = JSON.parse(decodeURIComponent(options.filters || '{}'))
    } catch (e) {
      dish = formatForUI(recommend({}))
    }

    if (!dish || !dish.id) {
      dish = formatForUI(recommend({}))
    }

    const snapshot = this.makeSnapshot(dish, filters)

    this.setData({
      dish,
      filters,
      seenSnapshots: [snapshot],
      cursor: 0,
      canGoPrev: false,
      canGoNext: false,
      recipeText: snapshot.recipeText,
      reason: snapshot.reason,
      tags: snapshot.tags,
      isFavorited: isFavorite(dish.id)
    })

    setTimeout(() => {
      this.setData({ pageReady: true, breathe: true })
    }, 120)
  },

  /* ==========================================
     换一个（调推荐引擎出新菜）
     ========================================== */

  onSwap() {
    if (this.data.swapLeft <= 0) {
      wx.showToast({ title: '今天就这些啦，选一个吧～', icon: 'none', duration: 1500 })
      return
    }

    wx.vibrateShort({ type: 'medium' })
    this.setData({ isSwapping: true, breathe: false })

    // 截断 cursor 之后的历史（用户回退过），再推新
    let snapshots = this.data.seenSnapshots
    if (this.data.cursor < snapshots.length - 1) {
      snapshots = snapshots.slice(0, this.data.cursor + 1)
    }

    const seenIds = snapshots.map(s => s.dish.id)
    const { timePeriod } = getTimePeriod()
    const filters = {
      ...this.data.filters,
      excludeIds: seenIds,
      timePeriod,
      useAI: true
    }
    let newDish = recommend(filters)

    if (!newDish || seenIds.includes(newDish.id)) {
      newDish = recommend({ excludeIds: [], timePeriod, useAI: true })
    }

    const dish = formatForUI(newDish || recommend({ excludeIds: [], useAI: false }))
    const snapshot = this.makeSnapshot(dish, this.data.filters)

    setTimeout(() => {
      const newSnapshots = [...snapshots, snapshot]
      this.setData({
        dish,
        seenSnapshots: newSnapshots,
        cursor: newSnapshots.length - 1,
        canGoPrev: newSnapshots.length > 1,
        canGoNext: false,
        swapLeft: this.data.swapLeft - 1,
        showRecipe: false,
        recipeText: snapshot.recipeText,
        reason: snapshot.reason,
        tags: snapshot.tags,
        isFavorited: isFavorite(dish.id),
        isSwapping: false,
        breathe: true
      })
    }, SWAP_ANIMATION_MS)
  },

  /* ==========================================
     上一个 / 下一个（纯浏览快照，不调引擎）
     ========================================== */

  onPrev() {
    if (this.data.cursor <= 0) return
    wx.vibrateShort({ type: 'light' })
    this.goTo(this.data.cursor - 1)
  },

  onNext() {
    if (this.data.cursor >= this.data.seenSnapshots.length - 1) return
    wx.vibrateShort({ type: 'light' })
    this.goTo(this.data.cursor + 1)
  },

  /** 切到指定索引的快照 */
  goTo(index) {
    const snap = this.data.seenSnapshots[index]
    const last = this.data.seenSnapshots.length - 1
    this.setData({
      dish: snap.dish,
      cursor: index,
      canGoPrev: index > 0,
      canGoNext: index < last,
      reason: snap.reason,
      tags: snap.tags,
      recipeText: snap.recipeText,
      showRecipe: false,
      isFavorited: isFavorite(snap.dish.id),
      isSwapping: false,
      breathe: true
    })
  },

  /* ==========================================
     就吃这个
     ========================================== */

  onConfirm() {
    wx.vibrateShort({ type: 'heavy' })
    this.setData({ heartBurst: true })
    setTimeout(() => this.setData({ heartBurst: false }), 600)

    const scene = this.data.filters.scene || ''
    addHistory(this.data.dish, scene)

    wx.showToast({
      title: '今晚就吃这个！🍽',
      icon: 'none',
      duration: 1800
    })
  },

  /* ==========================================
     收藏
     ========================================== */

  onToggleFav() {
    wx.vibrateShort({ type: 'light' })
    const dish = this.data.dish
    if (!dish || !dish.id) return
    toggleFavorite(dish)
    const nowFav = isFavorite(dish.id)
    this.setData({ isFavorited: nowFav })
    wx.showToast({
      title: nowFav ? '已收藏到我的菜单 ✨' : '已取消收藏',
      icon: 'none',
      duration: 1200
    })
  },

  /* ==========================================
     做法
     ========================================== */

  onToggleRecipe() {
    wx.vibrateShort({ type: 'light' })
    toRecipe(this.data.dish)
  },

  /* ==========================================
     分享
     ========================================== */

  onShare() {
    wx.vibrateShort({ type: 'light' })
    wx.showToast({ title: '分享功能即将上线', icon: 'none', duration: 1200 })
  },

  onShareAppMessage() {
    return {
      title: `今晚吃 ${this.data.dish.name} —— ${this.data.dish.quote}`,
      path: '/pages/index/index'
    }
  },

  /* ==========================================
     内部
     ========================================== */

  makeSnapshot(dish, filters) {
    return {
      dish,
      reason: getMealReason(dish),
      tags: this.buildTags(dish, filters),
      recipeText: this.getRecipeText(dish)
    }
  },

  buildTags(dish, filters) {
    const tags = []
    if (dish.tags && dish.tags.length) {
      tags.push(...dish.tags.slice(0, 2))
    }
    tags.push('约' + dish.timeMinutes + '分钟')
    const scene = filters.scene || ''
    if (scene === 'couple') tags.push('两人食')
    else if (scene === 'family') tags.push('全家共享')
    else if (scene === 'solo') tags.push('一人食')
    else tags.push('家常味')
    return tags
  },

  getRecipeText(dish) {
    if (dish.recipe && dish.recipe.length) {
      return dish.recipe.map((step, i) => (i + 1) + '. ' + step).join('\n')
    }
    return '准备好食材，按照家常做法烹饪即可。祝你今晚好胃口。'
  }

})
