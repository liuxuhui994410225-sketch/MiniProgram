import { envVersion } from '../../config/index'
import { isLoggedIn, login, logout } from '../../utils/auth'
import { RequestError } from '../../utils/request'

Page({
  data: {
    loggedIn: false,
    loading: false,
    version: '',
  },

  onLoad() {
    // version is empty in develop builds, fallback to envVersion
    const { version } = wx.getAccountInfoSync().miniProgram
    this.setData({ version: version || envVersion })
  },

  onShow() {
    this.setData({ loggedIn: isLoggedIn() })
  },

  async onLogin() {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      await login()
      this.setData({ loggedIn: true })
      wx.showToast({ title: '登录成功', icon: 'success' })
    } catch (err) {
      console.error('[mine] login failed', err)
      // RequestError has already been toasted by the request layer
      if (!(err instanceof RequestError)) {
        wx.showToast({ title: '登录失败', icon: 'none' })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  onLogout() {
    logout()
    this.setData({ loggedIn: false })
  },
})
