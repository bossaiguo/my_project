# PLATFORM-STRATEGY.md — 跨平台兼容策略

> 通用规则。不绑定任何具体项目。前端使用 Taro 4.x。

## 战略定位

- **当前**：微信小程序（WeChat Mini Program）
- **未来**：通过 Taro 编译为 React Native（Android + iOS）
- **核心约束**：当前所有代码和规范必须兼容 weapp → RN 这条编译路径

---

## 样式方案：Token-Based Inline Style

### 为什么不能用 CSS/SCSS

CSS 文件和 SCSS 文件无法编译到 React Native。如果现在依赖 `.scss` 文件，未来迁移到 RN 时所有样式文件需要推倒重来。

### 方案

**所有样式通过 token 变量 + inline `style` prop 表达。**

```tsx
// ✅ 正确：token-based inline style
import { tokens } from '@/tokens'

<View style={{
  color: tokens.color.text.primary,
  padding: tokens.spacing.card.padding,
  borderRadius: tokens.radius.card,
  backgroundColor: tokens.color.surface.card,
}}>

// ❌ 错误：CSS 文件引用（RN 不可用）
import './page.module.scss'
<View className="card" />

// ❌ 错误：硬编码值（且 RN 不可用 CSS）
<View style={{ color: '#3B82F6' }} />
```

### Taro 的样式编译路径差异

| 平台 | 样式处理 | CSS 支持 |
|------|---------|---------|
| weapp | Taro 将 inline style 转为 wxss | 支持部分 CSS |
| RN | Taro 将 inline style 转为 RN StyleSheet | **不支持** CSS/SCSS 文件 |

inline style 是两条路径的**唯一交集**。

### StyleSheet.create 模式

```tsx
// 页面级样式用 useMemo + StyleSheet.create（RN 兼容）
import { useMemo } from 'react'
import { StyleSheet } from '@tarojs/taro'
import { tokens } from '@/tokens'

function MyPage() {
  const styles = useMemo(() => StyleSheet.create({
    container: {
      padding: tokens.spacing.page.margin,
      backgroundColor: tokens.color.surface.default,
    },
    title: {
      fontSize: tokens.font.size['20'],
      fontWeight: tokens.font.weight.semibold as any,  // RN 需要 as any
      color: tokens.color.text.primary,
    },
  }), [])

  return <View style={styles.container}>
    <Text style={styles.title}>标题</Text>
  </View>
}
```

**注意**：Taro 4.x 对 `StyleSheet.create` 的支持程度取决于 Taro 版本和 RN 端配置。如果不可用，直接用普通 style 对象。

### 简化做法（推荐，不依赖 StyleSheet.create）

```tsx
// 直接使用 token 变量 + style prop
// 在所有平台上均可用
function MyPage() {
  return (
    <View style={s.container}>
      <Text style={s.title}>标题</Text>
    </View>
  )
}

const s = {
  container: {
    padding: tokens.spacing.page.margin,
    backgroundColor: tokens.color.surface.default,
  } as React.CSSProperties,
  title: {
    fontSize: tokens.font.size['20'],
    fontWeight: tokens.font.weight.semibold as any,
    color: tokens.color.text.primary,
  } as React.CSSProperties,
}
```

---

## 组件兼容矩阵

### @tarojs/components 跨平台支持

| 组件 | weapp | RN | 说明 |
|------|-------|----|------|
| `View` | ✓ | ✓ | 基础容器，等同于 `<div>` / `<View>` |
| `Text` | ✓ | ✓ | 文本节点 |
| `Image` | ✓ | ✓ | 图片 |
| `Button` | ✓ | ✓ | 按钮（表单提交/重置在 RN 端行为不同） |
| `Input` | ✓ | ✓ | 输入框 |
| `Textarea` | ✓ | ✓ | 多行输入 |
| `ScrollView` | ✓ | ✓ | 可滚动容器 |
| `Swiper` | ✓ | ✓ | 轮播 |
| `SwiperItem` | ✓ | ✓ | 轮播项 |
| `Icon` | ✓ | ⚠️ | RN 端需用自定义 icon 组件替代 |
| `Picker` | ✓ | ⚠️ | RN 端行为差异大，建议封装 |
| `Navigator` | ✓ | ✗ | 用 `Taro.navigateTo` 替代 |
| `Canvas` | ✓ | ⚠️ | RN 端 Canvas API 不同 |
| `Map` | ✓ | ⚠️ | RN 端需原生模块 |
| `Video` | ✓ | ⚠️ | RN 端需原生模块 |
| `Form` | ✓ | ✗ | RN 端无 Form 组件概念 |
| `RichText` | ✓ | ✗ | RN 端不支持 |

**标记为 ⚠️ 或 ✗ 的组件**：当前阶段仅在 weapp 使用，未来 RN 迁移时需封装或替换。不允许在页面中直接使用这些组件——必须封装在 `src/components/primitive/` 下。

---

## 平台适配器模式

### 架构

```
src/platforms/
├── index.ts                # 按 TARO_ENV 导出对应平台的实现
├── weapp/                  # 微信小程序实现（当前）
│   ├── auth.ts             # wx.login, wx.getUserInfo
│   ├── payment.ts          # wx.requestPayment
│   └── storage.ts          # wx.setStorageSync
└── rn/                     # React Native 实现（未来）
    ├── auth.ts             # 对应 RN 的登录实现
    ├── payment.ts          # 对应 IAP / 支付
    └── storage.ts          # AsyncStorage
```

### 适配器接口

每个平台功能先定义接口：

```typescript
// src/platforms/types.ts
export interface AuthAdapter {
  login(): Promise<LoginResult>
  getUserInfo(): Promise<UserInfo>
  checkSession(): Promise<boolean>
}

export interface StorageAdapter {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}
```

### weapp 实现

```typescript
// src/platforms/weapp/auth.ts
import Taro from '@tarojs/taro'
import type { AuthAdapter, LoginResult } from '../types'

export const auth: AuthAdapter = {
  async login() {
    const { code } = await Taro.login()
    // 将 code 发送到自己的后端换取 token
    return { code }
  },
  async getUserInfo() {
    // ...
  },
  async checkSession() {
    // ...
  },
}
```

### 统一导出

```typescript
// src/platforms/index.ts
import { auth as weappAuth } from './weapp/auth'
import { auth as rnAuth } from './rn/auth'
import type { AuthAdapter } from './types'

export const auth: AuthAdapter =
  process.env.TARO_ENV === 'rn' ? rnAuth : weappAuth
```

### 页面中的使用

```typescript
// 页面代码只调用适配器接口，不直接调用 wx.*
import { auth } from '@/platforms'

async function handleLogin() {
  const result = await auth.login()
  // ...
}
```

---

## 禁止事项

| 禁止 | 原因 |
|------|------|
| 在页面/组件中 `import './xxx.scss'` | RN 不支持 CSS 文件 |
| 直接调用 `wx.login` / `wx.requestPayment` 等 | 必须通过 platforms 适配器 |
| 使用 `@tarojs/components` 中标记为 ✗ 的组件 | RN 不可用，迁移时要重写 |
| 在页面中写平台判断 `if (process.env.TARO_ENV === 'weapp')` | 平台差异应该在适配器层处理，页面不感知 |
| 使用 `document` / `window` / `navigator` | weapp 和 RN 都没有 DOM |

---

## 检查清单

```
[ ] 页面和组件中没有 .scss/.css import
[ ] 所有样式通过 token 变量 + style prop 表达
[ ] 平台特定 API 已封装在 src/platforms/ 下
[ ] @tarojs/components 的 ⚠️/✗ 组件已封装在 primitive 组件层
[ ] 页面代码不直接包含 process.env.TARO_ENV 分支
```
