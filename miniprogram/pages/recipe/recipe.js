/**
 * 做法详情页 — 安静地展示怎么做
 *
 * 数据来源: 前一页通过 URL 参数传入完整的 food 对象
 * 本页不导入 foods 数据库，不随机推荐，仅展示传入的数据
 */

const { isFavorite, toggleFavorite } = require('../../utils/history')

Page({

  data: {
    pageReady: false,
    breathe: false,

    dish: {},

    // 步骤（从 dish.recipe 提取）
    steps: [],

    // 场景展示文字
    sceneText: '',

    // 标签 chips
    tags: [],

    // 烹饪小贴士
    tip: '',

    // 收藏
    isFavorited: false
  },

  onLoad(options) {
    let dish = this.parseDish(options)

    if (!dish || !dish.id) {
      this.setData({ dish: {}, steps: [], sceneText: '', tags: [], tip: '' })
      return
    }

    const steps = (dish.recipe && dish.recipe.length)
      ? dish.recipe
      : ['准备好所有食材。', '按照家常做法依次烹饪。', '调味后即可享用。']

    this.setData({
      dish,
      steps,
      sceneText: this.buildSceneText(dish),
      tags: this.buildTags(dish),
      tip: this.buildTip(dish),
      isFavorited: isFavorite(dish.id)
    })

    setTimeout(() => {
      this.setData({ pageReady: true, breathe: true })
    }, 80)
  },

  /* ==========================================
     数据解析
     ========================================== */

  parseDish(options) {
    const raw = options.food || options.dish
    if (!raw) return null
    try {
      return JSON.parse(decodeURIComponent(raw))
    } catch (e) {
      return null
    }
  },

  /* ==========================================
     内部 — 纯展示逻辑
     ========================================== */

  buildSceneText(dish) {
    const scenes = dish.scenes || []
    if (scenes.includes('couple')) return '适合两个人慢慢吃'
    if (scenes.includes('family')) return '一家人的温馨餐桌'
    if (scenes.includes('solo')) return '一个人的精致时光'
    if (scenes.includes('wellness')) return '善待身体的轻盈一餐'
    return '什么时候吃都刚刚好'
  },

  buildTags(dish) {
    const tags = []
    if (dish.tags && dish.tags.length) {
      tags.push(...dish.tags.slice(0, 2))
    }
    tags.push('约' + (dish.timeMinutes || 30) + '分钟')
    if (dish.taste) tags.push(dish.taste)
    return tags
  },

  buildTip(dish) {
    const raw = (dish.tags || []).map(t => (typeof t === 'string') ? t.toLowerCase() : '')

    if (raw.some(t => t.includes('炖'))) {
      return '慢炖时火候一定要小，保持汤面微沸冒小泡就好。中途尽量不开盖，香气才不跑掉。'
    }
    if (raw.some(t => t.includes('蒸'))) {
      return '蒸菜水要烧开了再下锅，锁住食材的第一口鲜。出锅前淋一勺热油，香气立刻翻倍。'
    }
    if (raw.some(t => t.includes('快炒') || t.includes('快手') || t.includes('下饭'))) {
      return '大火快炒是关键。所有食材提前备好，下锅要快，出锅要果断。犹豫的30秒，菜就老了。'
    }
    if (raw.some(t => t.includes('汤') || t.includes('暖胃') || t.includes('温热'))) {
      return '煲汤用冷水下锅，营养慢慢释放到汤里。中途水不够一定要加热水，冷水一激肉就柴了。'
    }
    if (raw.some(t => t.includes('面') || t.includes('粉'))) {
      return '煮面水要多、要滚。面下锅后用筷子轻轻拨散，煮到中间还有一丝白芯就捞出，余温会继续熟化。'
    }
    if (raw.some(t => t.includes('凉拌') || t.includes('沙拉'))) {
      return '凉拌菜的灵魂在酱汁。酱油和醋的比例大约 2:1，先调好酱汁再淋入食材，静置5分钟更入味。'
    }
    if (raw.some(t => t.includes('蛋') || t.includes('蛋白'))) {
      return '鸡蛋类的菜，火候最重要。蛋液八分熟就盛出，余温会让它刚刚好。全熟就老了。'
    }
    if (raw.some(t => t.includes('甜') || t.includes('糖'))) {
      return '糖色的火候是关键。小火慢炒，冰糖从融化到琥珀色只有十几秒，过了就发苦，早了就不上色。'
    }
    if (raw.some(t => t.includes('粥'))) {
      return '煮粥要一次加足水，中途加水粥就不黏糊了。大火烧开后转小火，时不时搅一搅防粘底。'
    }
    if (raw.some(t => t.includes('低卡') || t.includes('纤维') || t.includes('素'))) {
      return '绿叶菜一定要大火快炒，时间一长就出水变黄。焯水时水里加少许盐和油，能保持翠绿色。'
    }

    return '做菜最怕急。备好料再开火，一步一步来，享受下厨的过程。'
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
  }

})
