export {}

// Allow uni-app page / app lifecycle hooks in Options API component definitions
declare module 'vue' {
  type Hooks = App.AppInstance & Page.PageInstance
  interface ComponentCustomOptions extends Hooks {}
}
