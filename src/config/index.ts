/**
 * Runtime config.
 *
 * API base URL comes from `.env.[mode]` files in the project root:
 *   development -> npm run dev:*
 *   test        -> npm run build:mp-weixin:test (trial build)
 *   production  -> npm run build:*
 */

export type Platform = 'mp-weixin' | 'h5' | 'other'

/**
 * @brief Resolve the current platform at compile time via conditional compilation.
 */
function resolvePlatform(): Platform {
  let platform: Platform = 'other'
  // #ifdef MP-WEIXIN
  platform = 'mp-weixin'
  // #endif
  // #ifdef H5
  platform = 'h5'
  // #endif
  return platform
}

/** Current platform */
export const platform: Platform = resolvePlatform()

/** Vite mode: development / test / production */
export const mode: string = import.meta.env.MODE

/** App version, from package.json */
export const appVersion: string = __APP_VERSION__

export const config = {
  /** API base URL; for mini program trial/release it must be whitelisted in the admin console */
  baseURL: import.meta.env.VITE_API_BASE_URL,
  /** Request timeout in milliseconds */
  timeout: 15000,
}
