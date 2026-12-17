/**
 * Global type declarations for the mini program.
 */

/** App instance shape, used by `App<IAppOption>()` and `getApp<IAppOption>()` */
interface IAppOption {
  globalData: {
    /** Session token, mirrored from storage after login */
    token?: string
  }
  /** Check and apply new versions released on the WeChat platform */
  checkUpdate(): void
}
