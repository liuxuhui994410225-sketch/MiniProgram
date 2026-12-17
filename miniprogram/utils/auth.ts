/**
 * Login state helpers based on wx.login + backend code exchange.
 */

import { loginByCode } from '../api/user'
import { getItem, removeItem, setItem, StorageKeys } from './storage'

/**
 * @brief Promisified wx.login.
 * @return Temporary login code
 */
function wxLogin(): Promise<string> {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (res.code) resolve(res.code)
        else reject(new Error(`wx.login returned empty code: ${res.errMsg}`))
      },
      fail: (err) => reject(new Error(`wx.login fail: ${err.errMsg}`)),
    })
  })
}

/**
 * @brief Run the full login flow and persist the token.
 * @return Session token
 */
export async function login(): Promise<string> {
  const code = await wxLogin()
  const { token } = await loginByCode(code)
  setItem(StorageKeys.TOKEN, token)
  getApp<IAppOption>().globalData.token = token
  return token
}

export function isLoggedIn(): boolean {
  return !!getItem<string>(StorageKeys.TOKEN)
}

export function logout(): void {
  removeItem(StorageKeys.TOKEN)
  getApp<IAppOption>().globalData.token = undefined
}
