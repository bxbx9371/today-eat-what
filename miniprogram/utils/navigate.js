/**
 * 导航工具 — 消除重复的 wx.navigateTo 调用
 */

/** 跳转做法详情页 */
function toRecipe(food) {
  if (!food || !food.id) return
  wx.navigateTo({
    url: `/pages/recipe/recipe?food=${encodeURIComponent(JSON.stringify(food))}`
  })
}

/** 跳转决策页 */
function toDecision() {
  wx.navigateTo({ url: '/pages/decision/decision' })
}

/** 跳转场景页 */
function toCouple() {
  wx.navigateTo({ url: '/pages/couple/couple' })
}

function toFamily() {
  wx.navigateTo({ url: '/pages/family/family' })
}

function toHealth() {
  wx.navigateTo({ url: '/pages/health/health' })
}

/** 切换到餐桌 Tab */
function switchToTable() {
  wx.switchTab({ url: '/pages/table/table' })
}

module.exports = {
  toRecipe,
  toDecision,
  toCouple,
  toFamily,
  toHealth,
  switchToTable
}
