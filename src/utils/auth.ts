/**
 * Login state helpers.
 *
 * Mini program: uni.login -> backend exchanges the code for a token.
 * H5: not implemented yet (needs WeChat OAuth in WeChat browser, or phone/SMS login elsewhere).
 */

import { loginByCode } from '@/api/user'
import { getItem, removeItem, setItem, StorageKeys } from './storage'

/**
 * @brief Whether login is available on the current platform.
 */
export function isLoginSupported(): boolean {
  let supported = false
  // #ifdef MP-WEIXIN
  supported = true
  // #endif
  return supported
}

/**
 * @brief Promisified uni.login for WeChat.
 * @return Temporary login code
 */
function getWeixinLoginCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) => {
        if (res.code) resolve(res.code)
        else reject(new Error(`uni.login returned empty code: ${res.errMsg}`))
      },
      fail: (err) => reject(new Error(`uni.login fail: ${err.errMsg}`)),
    })
  })
}

/**
 * @brief Run the full login flow and persist the token.
 * @return Session token
 */
export async function login(): Promise<string> {
  if (!isLoginSupported()) {
    throw new Error('login is not supported on this platform yet')
  }
  const code = await getWeixinLoginCode()
  const { token } = await loginByCode(code)
  setItem(StorageKeys.TOKEN, token)
  return token
}

export function isLoggedIn(): boolean {
  return !!getItem<string>(StorageKeys.TOKEN)
}

export function logout(): void {
  removeItem(StorageKeys.TOKEN)
}
