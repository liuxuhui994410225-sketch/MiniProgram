# MiniProgram

微信小程序项目，业务内容待定。基于 uni-app 开发，同一套代码可编译为**微信小程序**和**网页（H5）**。当前仓库只包含基础框架：工程配置、多环境配置、网络请求封装、本地存储、登录流程、通用组件和两个示例页面。

## 技术栈

| 项 | 选型 |
| --- | --- |
| 框架 | [uni-app](https://uniapp.dcloud.net.cn/)（Vue 3 `<script setup>` + Vite） |
| 语言 | TypeScript |
| UI 组件库 | [Wot UI（wot-design-uni）](https://v1.wot-ui.cn/)，支持小程序和 H5 |
| 样式 | SCSS（`sass` 锁定 1.78.0，Wot UI 暂不兼容更高版本） |
| 目标平台 | 微信小程序（主）、H5 |

## 环境要求

- Node.js >= 18
- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)（运行和发布微信小程序）
- 编辑器推荐 VS Code + Vue - Official 插件

## 快速开始

```bash
npm install
```

### 在浏览器中开发（H5）

```bash
npm run dev:h5
```

终端会打印本地地址（默认 `http://localhost:5173`），浏览器打开即可，改代码自动刷新。适合调页面布局；微信专属能力（登录、支付等）在 H5 不可用。

### 在微信小程序中开发

```bash
npm run dev:mp-weixin
```

1. 命令会持续监听源码，编译产物输出到 `dist/dev/mp-weixin/`。
2. 微信开发者工具 → 导入项目 → 目录选择 **`dist/dev/mp-weixin`**（不是仓库根目录）。
3. 改源码后开发者工具自动刷新。

AppID：`src/manifest.json` → `mp-weixin.appid` 默认是 `touristappid`（游客模式，不能真机预览和上传）。到 [微信公众平台](https://mp.weixin.qq.com) 注册小程序拿到 AppID 后替换。

## 常用命令

| 命令 | 说明 | 产物目录 |
| --- | --- | --- |
| `npm run dev:h5` | H5 开发 | 内存（dev server） |
| `npm run dev:mp-weixin` | 微信小程序开发 | `dist/dev/mp-weixin` |
| `npm run build:mp-weixin:test` | 微信小程序体验版构建（使用 `.env.test`） | `dist/build/mp-weixin` |
| `npm run build:mp-weixin` | 微信小程序正式构建 | `dist/build/mp-weixin` |
| `npm run build:h5` | H5 正式构建 | `dist/build/h5` |
| `npm run type-check` | TypeScript 类型检查 | - |

## 目录结构

```text
.
├── src/
│   ├── api/                     # 接口定义，按业务模块拆分
│   │   └── user.ts
│   ├── components/              # 自定义组件（easycom 自动注册）
│   │   └── section-card/        # 示例：带标题的卡片容器
│   ├── config/index.ts          # 运行时配置：接口地址、平台、模式、版本
│   ├── pages/                   # 页面
│   │   ├── index/index.vue      # 首页（tabBar）
│   │   └── mine/mine.vue        # 我的（tabBar）
│   ├── static/                  # 静态资源，原样拷贝
│   ├── utils/
│   │   ├── auth.ts              # 登录：小程序 uni.login → 后端换 token
│   │   ├── request.ts           # uni.request Promise 封装
│   │   ├── storage.ts           # 带过期时间的本地存储
│   │   └── util.ts              # 通用函数（formatTime / debounce / throttle）
│   ├── App.vue                  # 应用入口：全局样式、小程序版本更新检测
│   ├── main.ts
│   ├── manifest.json            # 应用配置：名称、版本、各平台配置（含微信 AppID）
│   ├── pages.json               # 页面路由、窗口样式、tabBar、easycom 规则
│   ├── uni.scss                 # 全局 SCSS 变量（自动注入，无需 import）
│   ├── env.d.ts                 # 环境变量等全局类型
│   └── shims-uni.d.ts
├── .env.development             # 开发环境变量
├── .env.test                    # 体验版环境变量
├── .env.production              # 正式环境变量
├── index.html                   # H5 入口
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 开发约定

### 多环境配置

接口地址写在项目根目录的 `.env.*` 文件中，构建时按模式选择：

| 文件 | 模式 | 使用场景 |
| --- | --- | --- |
| `.env.development` | development | `npm run dev:*` |
| `.env.test` | test | `npm run build:mp-weixin:test`（体验版） |
| `.env.production` | production | `npm run build:*`（正式版） |

当前都是 `example.com` 占位地址，后端确定后替换。新增变量必须以 `VITE_` 开头，并在 `src/env.d.ts` 的 `ImportMetaEnv` 中声明类型。个人本地覆盖用 `.env.*.local`（已忽略，不提交）。

小程序体验版 / 正式版的接口域名必须在 **微信公众平台 → 开发管理 → 开发设置 → 服务器域名** 中配置为 request 合法域名。

### 网络请求

统一使用 `src/utils/request.ts`，接口函数写在 `src/api/` 下：

```ts
import { http } from '@/utils/request'

export function getList(page: number) {
  return http.get<Item[]>('/items', { page }, { showLoading: true })
}
```

默认约定（与后端对接时按实际协议修改 `request.ts`）：

- 响应体格式 `{ code: number, data: T, message: string }`，`code === 0` 为成功，Promise resolve 的是 `data`。
- 自动携带 `Authorization: Bearer <token>`，`auth: false` 关闭。
- HTTP 401 自动清除本地 token。
- 失败默认弹 toast，`showError: false` 关闭；失败统一 reject `RequestError`（含 `code`、`statusCode`）。

### 本地存储

所有 key 必须先在 `StorageKeys` 中声明，不直接调用 `uni.setStorageSync`：

```ts
import { setItem, StorageKeys } from '@/utils/storage'

setItem(StorageKeys.TOKEN, token, 7 * 24 * 3600 * 1000) // 第三个参数为过期时间（ms），省略表示永不过期
```

### 平台差异（条件编译）

微信专属能力必须用条件编译包起来，否则 H5 构建会报错或运行时报错：

```ts
// #ifdef MP-WEIXIN
uni.getUpdateManager()
// #endif
```

```html
<!-- #ifdef H5 -->
<view>仅网页版显示</view>
<!-- #endif -->
```

常用平台标识：`MP-WEIXIN`（微信小程序）、`H5`、`MP`（所有小程序）。完整说明见 [条件编译文档](https://uniapp.dcloud.net.cn/tutorial/platform.html)。

当前平台差异：

| 能力 | 微信小程序 | H5 |
| --- | --- | --- |
| 登录 | `uni.login` 获取 code，后端换 token | 未实现。微信内打开可接公众号网页授权，普通浏览器需手机号验证码等方式 |
| 版本更新提示 | 已实现（`App.vue`） | 不适用 |

### 新增页面

1. 在 `src/pages/<name>/<name>.vue` 创建页面。
2. 在 `src/pages.json` 的 `pages` 数组中注册（数组第一项为启动页）。

### 组件

- 自定义组件放 `src/components/<name>/<name>.vue`，符合 easycom 规则，页面中直接使用 `<name />`，无需 import。
- Wot UI 组件以 `wd-` 开头（如 `<wd-button>`），已通过 easycom 自动引入，组件列表见 [Wot UI 文档](https://v1.wot-ui.cn/component/button.html)。
- 修改 `pages.json` 的 easycom 配置后，需要改动任意页面触发重新编译才会生效。

### 样式

- 设计变量定义在 `src/uni.scss`（如 `$color-primary`），在任意 `<style lang="scss">` 中直接使用。
- 全局通用 class 写在 `App.vue` 的 `<style>` 中。注意：小程序中全局 class 对自定义组件内部不生效，组件样式写在组件自己的 `<style scoped>` 中。
- Wot UI 主题色通过 `App.vue` 中的 `--wot-color-theme` 覆盖。
- 尺寸统一使用 `rpx`。

### 代码规范

- 文件命名：目录和文件使用 kebab-case。
- 路径别名：`@/` 指向 `src/`。
- 日志：`console.*` 输出使用英文并带 `[模块名]` 前缀；面向用户的文案使用中文。

## 分支与提交

| 分支 | 用途 |
| --- | --- |
| `main` | 线上发布版本 |
| `develop` | 日常开发集成分支 |
| `feature/*` | 功能开发，完成后合并回 `develop` |

提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：`feat: xxx`、`fix: xxx`、`chore: xxx` 等。

## 发布流程

### 微信小程序

1. 体验版：`npm run build:mp-weixin:test`；正式版：`npm run build:mp-weixin`。
2. 微信开发者工具打开 `dist/build/mp-weixin`，右上角 **上传**，填写版本号和备注。
3. 微信公众平台 **版本管理** 中设为 **体验版** 测试，通过后 **提交审核**，审核通过后 **发布**。

发布前检查：

- [ ] `src/manifest.json` 中 `mp-weixin.appid` 为正式 AppID
- [ ] `.env.test` / `.env.production` 中的接口地址为真实地址，且已配置服务器合法域名
- [ ] 已在微信公众平台完善小程序名称、头像、服务类目和用户隐私保护指引
- [ ] 主包体积不超过 2MB（超出时在 `pages.json` 中配置分包 `subPackages`）

### H5

`npm run build:h5`，将 `dist/build/h5` 部署到任意静态服务器（Nginx、OSS 等）。

## 常见问题

**微信开发者工具里看不到页面 / 提示缺少 app.json**
导入的目录不对。应导入 `dist/dev/mp-weixin`（开发）或 `dist/build/mp-weixin`（发布），并确保对应的 npm 命令已执行。

**H5 请求报跨域（CORS）错误**
浏览器限制跨域，小程序没有这个限制。让后端开启 CORS，或在 `vite.config.ts` 中配置 `server.proxy` 代理。

**小程序请求报「不在以下 request 合法域名列表中」**
开发阶段在开发者工具 **详情 → 本地设置** 勾选「不校验合法域名」；体验版 / 正式版必须在微信公众平台配置 HTTPS 域名。

**sass 编译报大量 deprecation 警告或错误**
`sass` 版本高于 1.78.0。保持 `package.json` 中的锁定版本，不要升级。
