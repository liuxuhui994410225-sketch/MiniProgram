import { config, envVersion } from '../../config/index'

Page({
  data: {
    envVersion,
    baseURL: config.baseURL,
  },

  onGoMine() {
    wx.switchTab({ url: '/pages/mine/mine' })
  },
})
