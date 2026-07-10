# 今天吃什么

一个帮你决定今天吃什么的微信小程序。没有广告，没有社交，没有外卖——只是轻轻地陪在你身边。

## 功能

- **智能推荐** — 场景 × 心情 × 时间，三重筛选，从 60 道菜品中推荐
- **上一个 / 换一个 / 下一个** — 浏览推荐结果，回退不丢历史
- **餐桌日记** — 自动记录每天吃了什么，连续打卡天数统计
- **收藏菜单** — 喜欢的菜一键收藏
- **做法详情** — 食材清单、分步做法、烹饪小贴士
- **时段感知** — 清晨/正午/傍晚/深夜，页面氛围和文案随时刻变化

## 本地开发

1. 下载[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 导入项目，选择 `miniprogram/` 目录
3. 在 `project.private.config.json` 中填入你的 AppID

## 目录

```
miniprogram/
├── app.js / .json / .wxss     # 全局配置、设计令牌
├── pages/
│   ├── index/                 # 首页
│   ├── decision/              # 决策页
│   ├── result/                # 结果页
│   ├── couple/                # 情侣双人餐
│   ├── family/                # 家庭套餐
│   ├── health/                # 养生推荐
│   ├── recipe/                # 做法详情
│   ├── table/                 # 餐桌日记
│   └── mine/                  # 我的
└── utils/
    ├── foods/                 # 菜品数据 + 推荐引擎
    ├── history.js             # 本地存储
    ├── timeGreeting.js        # 时段文案
    ├── navigate.js            # 导航封装
    └── constants.js           # 全局常量
```

## License

MIT
