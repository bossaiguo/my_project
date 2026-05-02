# CODING-RULES.md — 编码规则与约束

> 通用规则。前端使用 Taro 4.x。weapp 目标 + RN 未来兼容。

## 基本约束

跨平台铁律（详细解释见 PLATFORM-STRATEGY.md）：

1. **优先复用组件。** 打开已有组件清单查看是否可用，绝对不先写新组件。
2. **样式优先通过 token 和组件 API 表达。** 不在页面中创造新样式值。
3. **禁止页面级复制粘贴。** 同一布局模式出现在两个页面 → 提取为 section/composite。
4. **组件 props 保持收敛。** 每个原始 props 都有语义含义，不出现 pass-through。
5. **禁止 CSS/SCSS 文件。** 所有样式通过 token 变量 + inline style prop 表达。
6. **禁止 HTML 元素。** 使用 `@tarojs/components`（View / Text / Image 等）。
7. **禁止裸调平台 API。** `wx.*` 等平台 API 必须通过 `src/platforms/` 适配器调用。

---

## Claude Code 每次修改页面前必须做的事

（这些规则必须在 CLAUDE.md 中强制执行，这里是规则定义）

### 修改前的强制步骤

```
1. 阅读 docs/01-product/PAGES.md 中目标页面的 spec
2. 阅读 docs/02-design/TOKENS.md 确认相关 token
3. 阅读 docs/02-design/UI-RULES.md 中相关规则部分
4. 阅读 docs/03-frontend/COMPONENTS.md 中页面用到的组件
5. 阅读 docs/03-frontend/PLATFORM-STRATEGY.md 确认跨平台合规
6. 阅读 docs/03-frontend/STORY-RULES.md 中相关组件的 story 覆盖要求
7. 规划修改计划，确认影响面（哪些 token、哪几个组件、哪几个页面）
8. 等待确认（或按授权），再开始写代码
9. 修改完成后，执行完整自检清单
```

### 修改后必须执行的检查

```
[ ] 搜索页面文件中的所有颜色值 — 确认零硬编码
[ ] 搜索页面文件中的所有数字间距 — 确认来自 token
[ ] 搜索页面文件中的 .scss/.css import — 确认零引用
[ ] 搜索页面文件中的 HTML 元素（div, span, img）— 确认全用 @tarojs/components
[ ] 检查改动的组件是否有 story 覆盖变更后的状态
[ ] 如果改动了 token — 检查所有使用该 token 的组件/页面
[ ] 如果改动了组件 — 检查使用该组件的所有页面
[ ] 运行现有 story 的视觉对比 — 确认无意外变化
```

---

## 样式约束

### 规则：所有样式值必须在三个地方之一定义

1. **Token 文件中**（primitive / semantic / component token）
2. **组件文件中**（仅引用 component token，不引用硬编码值）
3. **页面文件中**（仅做布局组合，不产生新视觉值）

### 具体约束

| 属性类别 | 允许的来源 | 禁止 |
|----------|-----------|------|
| 颜色 | token.color.* | `#xxx`, `rgb()`, `hsla()`, `Color()` |
| 间距 | token.spacing.* 或 component padding token | `16px`, `1rem`, `8pt` |
| 圆角 | token.radius.* 或 component radius token | `8px`, `.5rem` |
| 字号 | token.font.size.* | `14px`, `.875rem` |
| 字重 | token.font.weight.* | `bold`, `600` |
| 阴影 | token.shadow.* 或 component shadow token | `box-shadow: 0 4px ...` |
| 字体 | token.font.family.* | `'SF Pro Display'` |

### 跨平台样式约束

| 禁止 | 原因 |
|------|------|
| `import './xxx.scss'` / `import './xxx.css'` | CSS 文件无法编译到 React Native |
| `className="xxx"` 引用外部 CSS | 同上 |
| `import styles from './xxx.module.scss'` | 同上 |

**所有样式通过 token 变量 + inline style prop 表达。** 详见 `docs/03-frontend/PLATFORM-STRATEGY.md`。

### 特殊情况

只有一个例外可以临时绕过：**在实现新组件时，组件代码内部做 token 初始化**。这时组件文件中可能出现一次性的 token 引用，但必须：
- 从 token 文件中 import，不是硬编码
- 样式通过 inline style prop 表达（不是 CSS 文件）
- 在 PR 描述中标注"本组件引用了 X 个 token，定义在 TOKENS.md 的 Y 章节"

---

## 组件复用约束

### 新建组件前检查

```
[ ] 已查阅 COMPONENTS.md 的全部现有组件清单
[ ] 已检查是否有近似重复（编辑距离 ≤ 2 的组件名）
[ ] 已评估是否能通过 props / variant 扩展已有组件
[ ] 已确认该形态不会仅在 1 个页面中出现（两击法则）
```

### 组件删除约束

- 删除组件前必须确认：所有引用该组件的页面已有替代方案
- 删除组件时同步删除其 component token
- 删除组件时更新使用页面清单

---

## Props 约束

### 禁止的 props 设计

| 禁止 | 说明 |
|------|------|
| `className` prop | 不允许外部改内部样式 |
| `style` prop | 同上 |
| `customColor` | 应通过 variant 或 theme token 控制颜色 |
| `isXxx`（负义） | 如 `isHidden` / `isDisabled`，用 `visible` / `enabled` 方便默认 true |
| 无类型 | 所有 props 必须有类型注解（TypeScript） |

### 推荐的 props 优先级

1. **variant / size / weight** 优先 — 有限的枚举选择
2. **data** props — 具体的数据结构
3. **behavior** props — `onClick`、`onSubmit` 等
4. **state** props — `loading`、`disabled`、`error`

---

## Self-Review 自检清单

每次修改后，逐项对照以下清单。任何一项不通过 = 修改未完成。

### 页面级自检

```
[ ] 无散落颜色值（搜索 # 和 rgb）
[ ] 无散落间距值（搜索 margin: 和 padding: 后的 px 值）
[ ] 无散落圆角值（搜索 border-radius 后的 px 值）
[ ] 无散落字号（搜索 font-size 后的 px 值）
[ ] 无 .scss/.css import（搜索 import.*\\.scss 和 import.*\\.css）
[ ] 无 HTML 元素（搜索 <div, <span, <img, <button, <input）
[ ] 页面头部有 page spec ID 的注释（注明来源 PAGES.md）
[ ] 页面所有组件都在 COMPONENTS.md 中有注册
[ ] 页面组件调用未使用未定义的 variant
[ ] 页面有 loading / empty / error 的状态映射
[ ] weapp 布局正确（小程序端无断裂）
[ ] 页面状态在组件层面（不是页面层面手动条件渲染 loading 等）
[ ] 平台 API 通过适配器调用（搜索 wx. / my. 等平台前缀）
```

### 组件级自检

```
[ ] 组件的所有 variant 都已在 COMPONENTS.md 中有注册
[ ] 组件的 component token 已在 TOKENS.md 中定义
[ ] 组件的所有状态都有 story 覆盖
[ ] 组件的 props 不超过上限
[ ] 组件不直接引用 primitive token
[ ] 组件不包含散落样式值
[ ] 组件有 TypeScript 类型导出
[ ] 组件不包含未被定义的 props（如 ...rest 透传应只有 a11y 属性）
```

### Token 变更自检

```
[ ] Token 变更类型已确定（patch / minor / major）
[ ] 如果 major，已检查所有受影响页面/组件并列出迁移清单
[ ] 如果新增 token，已在对应层级的 token 文件中注册
[ ] Token 命名符合命名规范（检查格式：<类别>.<属性>.<层级/变体>）
[ ] Token 变更已记录在 CHANGELOG.md
```

### 页面 Story 自检

```
[ ] 页面 story 覆盖 Default（数据正常）
[ ] 页面 story 覆盖 Empty（无数据或首次使用）
[ ] Story 中没有硬编码数据（使用真实用例）
[ ] Story 中没有 overflow: hidden 伪装完整渲染
```

---

## 代码组织规范

### 页面文件结构

```
src/pages/<page-name>/
  index.tsx        # 页面主页（装配 Section + Component）
  index.config.ts  # 页面配置（Taro 等框架的页面级配置，如 navigation）
```

### 组件文件结构

```
src/components/<component-type>/<component-name>/
  index.tsx           # 组件实现
  types.ts            # Props/State 类型定义
  stories.ts          # Story 定义（或 stories/index.ts）
  tokens.ts           # 本组件使用的 component token
```

---

## Taro 约束

### Taro 特有禁令

| 禁止 | 原因 | 替代 |
|------|------|------|
| HTML 元素（`<div>`, `<span>` 等） | 小程序/RN 无 DOM | `@tarojs/components` |
| `document.*` / `window.*` | 小程序/RN 无 DOM | Taro API |
| `process.env.TARO_ENV` 分支在页面中 | 平台差异应封装 | `src/platforms/` 适配器 |
| 裸调 `wx.*` / `my.*` 平台 API | 迁移 RN 时需全部重写 | `src/platforms/` 适配器 |
| `useEffect` 中改视觉属性 | 不可靠 | conditional render |

### API 调用约定

```typescript
// ✅ API 调用封装在 custom hooks 中
// frontend/src/pages/user/hooks.ts
import { useState, useEffect } from 'react'
import type { GetUserResp } from '@/types/api'

export function useUser(id: number) {
  const [data, setData] = useState<GetUserResp['data'] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await Taro.request({ url: `/api/v1/user/${id}` })
      setData(res.data.data)
    } catch (e) {
      setError(e as Error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [id])

  return { data, loading, error, refresh: fetch }
}
```

规则：
1. 每个页面的 API 调用封装在该页面的 `hooks.ts` 中
2. Hook 返回 `{ data, loading, error, refresh }` 四元组
3. 页面组件只消费 hook 返回值，不直接写 fetch 逻辑

### 平台适配（已封装在 PLATFORM-STRATEGY.md 中，此处仅列规则）

1. 移动端优先。所有页面先设计移动端布局
2. 页面代码中不引用平台特定的 API，封装在 `src/platforms/` 中
3. 不依赖 global CSS 重置实现组件内局部效果
