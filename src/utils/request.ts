/**
 * Promise-based uni.request wrapper, works on both mini program and H5.
 *
 * Conventions (adjust to match the backend):
 *   - Response body: { code: number, data: T, message: string }
 *   - code === 0 means success
 *   - HTTP 401 means the token is invalid, local token is cleared
 */

import { config } from '@/config'
import { getItem, removeItem, StorageKeys } from './storage'

type Method = NonNullable<UniNamespace.RequestOptions['method']>
type RequestData = UniNamespace.RequestOptions['data']
type Header = Record<string, string>

export interface RequestOptions {
  /** Relative path (joined with baseURL) or absolute URL */
  url: string
  method?: Method
  data?: RequestData
  header?: Header
  /** Show a loading toast; pass a string to customize the title */
  showLoading?: boolean | string
  /** Show an error toast on failure, default true */
  showError?: boolean
  /** Attach Authorization header, default true */
  auth?: boolean
}

/** Standard backend response envelope */
export interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

/** Business code used for network / HTTP level failures */
export const NETWORK_ERROR_CODE = -1

export class RequestError extends Error {
  /** Business code from the backend, or NETWORK_ERROR_CODE */
  readonly code: number
  /** HTTP status code, 0 when the request never reached the server */
  readonly statusCode: number

  constructor(message: string, code: number, statusCode = 0) {
    super(message)
    this.name = 'RequestError'
    this.code = code
    this.statusCode = statusCode
    // Keep `instanceof RequestError` working after down-level transpilation
    Object.setPrototypeOf(this, RequestError.prototype)
  }
}

function buildUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : `${config.baseURL}${url}`
}

function buildHeader(header: Header, auth: boolean): Header {
  const result: Header = { 'Content-Type': 'application/json', ...header }
  if (auth) {
    const token = getItem<string>(StorageKeys.TOKEN)
    if (token) result.Authorization = `Bearer ${token}`
  }
  return result
}

/**
 * @brief Send an HTTP request.
 * @param options Request options
 * @return Resolves with `data` field of the response body, rejects with RequestError
 */
export function request<T = unknown>(options: RequestOptions): Promise<T> {
  const { url, method = 'GET', data, header = {}, showLoading = false, showError = true, auth = true } = options

  if (showLoading) {
    uni.showLoading({ title: typeof showLoading === 'string' ? showLoading : '加载中', mask: true })
  }

  // hideLoading must run before showToast, otherwise it also closes the toast on mini program
  const hideLoading = () => {
    if (showLoading) uni.hideLoading()
  }

  return new Promise<T>((resolve, reject) => {
    const fail = (error: RequestError) => {
      hideLoading()
      console.error(`[request] ${method} ${url} failed: code=${error.code} status=${error.statusCode} ${error.message}`)
      if (showError) uni.showToast({ title: error.message || '请求失败', icon: 'none' })
      reject(error)
    }

    uni.request({
      url: buildUrl(url),
      method,
      data,
      header: buildHeader(header, auth),
      timeout: config.timeout,
      success: (res) => {
        if (res.statusCode === 401) {
          removeItem(StorageKeys.TOKEN)
          fail(new RequestError('登录已失效，请重新登录', NETWORK_ERROR_CODE, res.statusCode))
          return
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          fail(new RequestError(`服务异常（${res.statusCode}）`, NETWORK_ERROR_CODE, res.statusCode))
          return
        }

        const body = res.data as ApiResponse<T> | undefined
        if (body && body.code === 0) {
          hideLoading()
          resolve(body.data)
        } else {
          fail(new RequestError(body?.message || '请求失败', body?.code ?? NETWORK_ERROR_CODE, res.statusCode))
        }
      },
      fail: (err) => {
        console.error(`[request] uni.request fail: ${err.errMsg}`)
        fail(new RequestError('网络异常，请稍后重试', NETWORK_ERROR_CODE, 0))
      },
    })
  })
}

type ShortcutOptions = Omit<RequestOptions, 'url' | 'method' | 'data'>

export const http = {
  get: <T = unknown>(url: string, data?: RequestData, options?: ShortcutOptions) =>
    request<T>({ ...options, url, data, method: 'GET' }),
  post: <T = unknown>(url: string, data?: RequestData, options?: ShortcutOptions) =>
    request<T>({ ...options, url, data, method: 'POST' }),
  put: <T = unknown>(url: string, data?: RequestData, options?: ShortcutOptions) =>
    request<T>({ ...options, url, data, method: 'PUT' }),
  delete: <T = unknown>(url: string, data?: RequestData, options?: ShortcutOptions) =>
    request<T>({ ...options, url, data, method: 'DELETE' }),
}
