/**
 * Typed wrapper around uni storage with optional expiration.
 */

/** All storage keys must be declared here to avoid collisions */
export const StorageKeys = {
  TOKEN: 'token',
} as const

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys]

interface StorageEntry<T> {
  value: T
  /** Expiration timestamp in ms, 0 means never expire */
  expireAt: number
}

/**
 * @brief Write a value to storage.
 * @param key     Storage key
 * @param value   Any JSON-serializable value
 * @param ttlMs   Time to live in ms, 0 means never expire
 */
export function setItem<T>(key: StorageKey, value: T, ttlMs = 0): void {
  const entry: StorageEntry<T> = {
    value,
    expireAt: ttlMs > 0 ? Date.now() + ttlMs : 0,
  }
  try {
    uni.setStorageSync(key, entry)
  } catch (err) {
    console.error(`[storage] setItem failed, key=${key}`, err)
  }
}

/**
 * @brief Read a value from storage.
 * @return The stored value, or undefined when missing / expired / unreadable
 */
export function getItem<T>(key: StorageKey): T | undefined {
  try {
    const entry = uni.getStorageSync(key) as StorageEntry<T> | ''
    if (!entry) return undefined
    if (entry.expireAt > 0 && Date.now() > entry.expireAt) {
      uni.removeStorageSync(key)
      return undefined
    }
    return entry.value
  } catch (err) {
    console.error(`[storage] getItem failed, key=${key}`, err)
    return undefined
  }
}

/**
 * @brief Remove a value from storage.
 */
export function removeItem(key: StorageKey): void {
  try {
    uni.removeStorageSync(key)
  } catch (err) {
    console.error(`[storage] removeItem failed, key=${key}`, err)
  }
}
