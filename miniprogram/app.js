App({
  globalData: {
    userInfo: null,
    systemInfo: null
  },

  onLaunch() {
    const systemInfo = wx.getSystemInfoSync()
    this.globalData.systemInfo = systemInfo
    this.globalData.statusBarHeight = systemInfo.statusBarHeight
  }
})
