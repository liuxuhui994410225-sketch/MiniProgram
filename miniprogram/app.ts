import { getItem, StorageKeys } from './utils/storage'

App<IAppOption>({
  globalData: {},

  onLaunch() {
    this.globalData.token = getItem<string>(StorageKeys.TOKEN)
    this.checkUpdate()
  },

  checkUpdate() {
    if (!wx.canIUse('getUpdateManager')) return

    const updateManager = wx.getUpdateManager()
    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已准备好，是否重启应用？',
        success: (res) => {
          if (res.confirm) updateManager.applyUpdate()
        },
      })
    })
    updateManager.onUpdateFailed(() => {
      console.warn('[app] new version download failed')
    })
  },
})
