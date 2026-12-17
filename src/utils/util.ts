/**
 * General purpose helpers.
 */

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)

/**
 * @brief Format a date as `YYYY-MM-DD HH:mm:ss`.
 */
export function formatTime(date: Date): string {
  const ymd = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(pad).join('-')
  const hms = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join(':')
  return `${ymd} ${hms}`
}

/**
 * @brief Create a debounced function that runs after `wait` ms of inactivity.
 */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait = 300): (...args: A) => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  return (...args: A) => {
    if (timer !== undefined) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), wait)
  }
}

/**
 * @brief Create a throttled function that runs at most once per `wait` ms.
 */
export function throttle<A extends unknown[]>(fn: (...args: A) => void, wait = 300): (...args: A) => void {
  let last = 0
  return (...args: A) => {
    const now = Date.now()
    if (now - last >= wait) {
      last = now
      fn(...args)
    }
  }
}
