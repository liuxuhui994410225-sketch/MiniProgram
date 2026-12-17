/**
 * Environment config.
 *
 * The active environment is derived from the mini program envVersion:
 *   develop -> DevTools / preview build
 *   trial   -> trial (体验版) build
 *   release -> production build
 */

export type EnvVersion = 'develop' | 'trial' | 'release'

export interface EnvConfig {
  /** API base URL, must be whitelisted in the mini program admin console for trial/release */
  baseURL: string
}

const ENV_CONFIG: Record<EnvVersion, EnvConfig> = {
  develop: { baseURL: 'https://dev-api.example.com' },
  trial: { baseURL: 'https://test-api.example.com' },
  release: { baseURL: 'https://api.example.com' },
}

/**
 * @brief Read the current envVersion, fallback to `develop` on failure.
 */
function resolveEnvVersion(): EnvVersion {
  try {
    const version = wx.getAccountInfoSync().miniProgram.envVersion
    return version in ENV_CONFIG ? (version as EnvVersion) : 'develop'
  } catch (err) {
    console.warn('[config] getAccountInfoSync failed, fallback to develop', err)
    return 'develop'
  }
}

export const envVersion: EnvVersion = resolveEnvVersion()

export const config = {
  ...ENV_CONFIG[envVersion],
  /** Request timeout in milliseconds */
  timeout: 15000,
}
