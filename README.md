# MiniProgram

微信小程序项目，业务内容待定。当前仓库只包含基础框架：工程配置、网络请求封装、本地存储、登录流程、通用组件和两个示例页面。

## 技术栈

| 项 | 选型 |
| --- | --- |
| 框架 | 微信小程序原生框架 |
| 语言 | TypeScript（微信开发者工具内置编译插件编译，无额外构建链） |
| UI 组件库 | [TDesign 小程序版](https://tdesign.tencent.com/miniprogram/overview) |
| 类型声明 | `miniprogram-api-typings` |

## 环境要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) 稳定版
- Node.js >= 18（仅用于安装 npm 依赖和类型检查）

## 快速开始

1. 安装依赖

   ```bash
   npm install
   ```

2. 微信开发者工具 → 导入项目 → 目录选择**仓库根目录**（不是 `miniprogram/`）。
3. AppID：`project.config.json` 里默认是 `touristappid`（游客模式，无法真机预览和上传）。拿到正式 AppID 后替换该字段。
4. 菜单栏 **工具 → 构建 npm**，生成 `miniprogram/miniprogram_npm/`。每次增删 npm 依赖后都要重新构建。
5. 开发阶段后端未就绪时，在 **详情 → 本地设置** 勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」。

## 目录结构

```text
.
├── miniprogram/                 # 小程序源码根目录（miniprogramRoot）
│   ├── api/                     # 接口定义，按业务模块拆分
│   │   └── user.ts
│   ├── assets/images/           # 静态图片
│   ├── components/              # 自定义组件
│   │   └── section-card/        # 示例：带标题的卡片容器
│   ├── config/index.ts          # 多环境配置（baseURL 等）
│   ├── pages/                   # 页面
│   │   ├── index/               # 首页（tabBar）
│   │   └── mine/                # 我的（tabBar）
│   ├── utils/
│   │   ├── auth.ts              # 登录：wx.login → 后端换 token
│   │   ├── request.ts           # wx.request Promise 封装
│   │   ├── storage.ts           # 带过期时间的本地存储
│   │   └── util.ts              # 通用函数（formatTime / debounce / throttle）
│   ├── app.json                 # 全局配置：页面、窗口、tabBar
│   ├── app.ts                   # 应用入口：恢复登录态、版本更新检测
│   ├── app.wxss                 # 全局样式与 CSS 变量
│   └── sitemap.json
├── typings/index.d.ts           # 全局类型（IAppOption 等）
├── project.config.json          # 开发者工具项目配置（提交到仓库）
├── project.private.config.json  # 个人本地配置（已忽略，不提交）
├── package.json
└── tsconfig.json
```

## 开发约定

### 多环境配置

`miniprogram/config/index.ts` 根据 `wx.getAccountInfoSync().miniProgram.envVersion` 自动切换：

| envVersion | 场景 | 默认 baseURL |
| --- | --- | --- |
| `develop` | 开发者工具 / 预览 | `https://dev-api.example.com` |
| `trial` | 体验版 | `https://test-api.example.com` |
| `release` | 正式版 | `https://api.example.com` |

后端确定后替换为真实地址，并在小程序管理后台 **开发管理 → 开发设置 → 服务器域名** 中配置 request 合法域名。

### 网络请求

统一使用 `utils/request.ts`，接口函数写在 `api/` 下：

```ts
import { http } from '../utils/request'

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

所有 key 必须先在 `StorageKeys` 中声明，禁止直接调用 `wx.setStorageSync` 写散落的 key：

```ts
import { setItem, getItem, StorageKeys } from '../utils/storage'

setItem(StorageKeys.TOKEN, token, 7 * 24 * 3600 * 1000) // 第三个参数为过期时间（ms），省略表示永不过期
```

### 新增页面

1. 在 `miniprogram/pages/<name>/` 下创建 `<name>.ts / .wxml / .wxss / .json` 四个文件。
2. 在 `app.json` 的 `pages` 数组中注册路径（数组第一项为启动页）。
3. 使用的组件在页面 `.json` 的 `usingComponents` 中按需声明（已开启 `lazyCodeLoading` 按需注入）。

### 新增组件

- 自定义组件放 `miniprogram/components/<name>/`，引用路径写绝对路径 `/components/<name>/<name>`。
- TDesign 组件引用路径格式：`tdesign-miniprogram/<组件名>/<组件名>`，组件列表见 [TDesign 文档](https://tdesign.tencent.com/miniprogram/overview)。

### 样式

- 全局 CSS 变量定义在 `app.wxss` 的 `page {}` 中，组件和页面通过 `var(--xxx)` 引用。
- TDesign 主题色通过 `--td-brand-color` 等 `--td-*` 变量覆盖。
- 尺寸统一使用 `rpx`。

### 代码规范

- 文件命名：目录和文件使用 kebab-case（如 `section-card/section-card.ts`）。
- 日志：`console.*` 输出使用英文，并带 `[模块名]` 前缀；面向用户的文案使用中文。
- 类型检查：

  ```bash
  npm run typecheck
  ```

## 分支与提交

| 分支 | 用途 |
| --- | --- |
| `main` | 线上发布版本 |
| `develop` | 日常开发集成分支 |
| `feature/*` | 功能开发，完成后合并回 `develop` |

提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：`feat: xxx`、`fix: xxx`、`chore: xxx` 等。

## 发布流程

1. 开发者工具右上角 **上传**，填写版本号和备注。
2. 小程序管理后台 **版本管理** 中将该版本设为 **体验版**，内部测试（此时 `envVersion = trial`）。
3. 测试通过后 **提交审核**，审核通过后 **发布**（`envVersion = release`）。

发布前检查：

- [ ] `project.config.json` 中 `appid` 为正式 AppID
- [ ] `config/index.ts` 中 trial / release 的 baseURL 为真实地址，且已配置服务器合法域名
- [ ] 已在管理后台完善小程序名称、头像、服务类目和用户隐私保护指引
- [ ] 主包体积不超过 2MB（超出时使用分包 `subPackages`）

## 常见问题

**打开项目报「未找到 tdesign-miniprogram/... 组件」**
没有执行 `npm install` 或没有 **构建 npm**。按「快速开始」第 1、4 步操作。

**请求报「不在以下 request 合法域名列表中」**
开发阶段勾选「不校验合法域名」；体验版 / 正式版必须在管理后台配置域名，且域名必须是 HTTPS 并已备案。

**`.ts` 文件没有被编译**
确认 `project.config.json` → `setting.useCompilerPlugins` 中包含 `"typescript"`，并在开发者工具中重新编译。
