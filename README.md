# 食遇记（Food Encounter）

 一款懂时间、懂食材的智能美食探索小程序。不仅仅是菜谱，更是你厨房里的灵感助手。

## 核心亮点

- **智能推荐** — 场景 × 心情 × 时间，三重筛选，从 60 道菜品中推荐
- **上一个 / 换一个 / 下一个** — 浏览推荐结果，回退不丢历史
- **餐桌日记** — 自动记录每天吃了什么，连续打卡天数统计
- **收藏菜单** — 喜欢的菜一键收藏
- **做法详情** — 食材清单、分步做法、烹饪小贴士
- **时段感知** — 清晨/正午/傍晚/深夜，页面氛围和文案随时刻变化

## 快速体验（Try it out）

我们强烈建议您先扫码体验最新版本，感受实际交互流程。

### 微信小程序体验版

请使用微信扫描下方二维码进入体验版：

<img width="165" height="165" alt="image" src="https://github.com/user-attachments/assets/252d994e-52b9-4615-b4da-1f7f507aaf90" />

注意：
该二维码有效期较短（通常随版本更新失效），若无法扫描请联系开发者获取最新码。

首次进入可能需要授权登录以获取个性化推荐。
## 本地开发指南 (For Developers)

如果你想参与贡献或在本地运行该项目，请参考以下步骤：

### 环境要求
- 微信开发者工具 (最新版)
- Node.js (v14+)

### 启动步骤
1. **克隆项目**
   ```bash
   git clone https://github.com/bxbx9371/today-eat-what.git
   cd food-encounter/miniprogram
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
