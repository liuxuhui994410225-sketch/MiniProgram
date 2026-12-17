/**
 * User related APIs. Endpoints are placeholders until the backend is defined.
 */

import { http } from '../utils/request'

export interface LoginResult {
  token: string
}

export interface UserProfile {
  id: string
  nickname: string
  avatarUrl: string
}

/**
 * @brief Exchange the wx.login code for a session token.
 * @param code Temporary code returned by wx.login
 */
export function loginByCode(code: string) {
  return http.post<LoginResult>('/auth/login', { code }, { auth: false })
}

/**
 * @brief Fetch the current user's profile.
 */
export function getUserProfile() {
  return http.get<UserProfile>('/user/profile')
}
