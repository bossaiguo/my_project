# PAGE-BUILDING.md — 页面开发规范

> 通用规则。前端使用 Taro 4.x。weapp 当前目标，RN 未来目标。

## 核心原则

**页面是装配，不是发明。**

页面的职责是用 Section 和 Component 构建出满足页面目标的布局。每个视觉和交互决策都已在 token / component / story 中预定义好了——页面只是把它们组合在一起。

## Taro 页面基础

### 每个页面的必要文件

```
src/pages/<page-name>/
  index.tsx           # 页面组件（默认导出）
  index.config.ts     # 页面配置（navigation bar 标题等，weapp 端生效）
```

### app.config.ts — 全局路由注册

```typescript
// src/app.config.ts
export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/user/user',
  ],
  window: {
    navigationBarTitleText: 'My App',
    navigationBarBackgroundColor: '@navigationBarBg',  // 引用 token
  },
})
```

规则：
- 每个页面必须在 `pages` 数组中注册，否则 Taro 不编译该页面
- `pages` 数组的第一项是首页
- 新页面创建后，必须手动添加到 `app.config.ts`

### index.config.ts — 页面配置

```typescript
// src/pages/user/index.config.ts
export default definePageConfig({
  navigationBarTitleText: '个人中心',
  enablePullDownRefresh: false,
})
```

注意：`index.config.ts` 仅 weapp 端生效，RN 端导航栏需用其他方式处理。保持 config 中的配置简洁，避免放 weapp 特有功能。

### Taro 导航 API

```typescript
import Taro from '@tarojs/taro'

// 跳转到其他页面
Taro.navigateTo({ url: '/pages/detail/detail?id=1' })

// 替换当前页面（无返回按钮）
Taro.redirectTo({ url: '/pages/login/login' })

// 切换到 tab 页
Taro.switchTab({ url: '/pages/index/index' })

// 返回上一页
Taro.navigateBack({ delta: 1 })
```

### Taro 页面生命周期

```typescript
import { useDidShow, useDidHide, useReady, usePullDownRefresh } from '@tarojs/taro'

export default function MyPage() {
  useReady(() => {
    // 页面首次渲染完成
  })

  useDidShow(() => {
    // 页面显示（从后台切回或首次进入）
  })

  useDidHide(() => {
    // 页面隐藏（切换到后台或跳走）
  })

  usePullDownRefresh(() => {
    // 下拉刷新
    Taro.stopPullDownRefresh()
  })
}
```

---

## 页面开发的固定顺序

必须严格按以下顺序执行。跳过任一步骤 = 不允许进入编码：

### Step 0：确认页面有 page spec

→ 打开 `docs/01-product/PAGES.md`，确认目标页面的 spec 存在且满足质量标准（见 PAGES.md 第五部分）

如果没有 page spec，先写 spec，再进入开发。

### Step 1：确认 token 已就绪

- [ ] 页面需要的 semantic token 已在 TOKENS.md 中定义
- [ ] 页面需要的 component token 已在 TOKENS.md 中定义
- [ ] 所有视觉值可通过 token 引用（颜色、间距、字号、圆角、阴影）

任何一项不满足 → 先补 token，再返回页面。

### Step 2：Pencil 布局原型

用 Pencil 工具画出页面布局原型，输出为 `changes/<change-id>/design.pen`。

这个步骤的目标**不是**设计高保真 UI，而是验证四件事：
1. **信息层级是否正确**：最重要的信息是否在最显眼的位置
2. **主区域分区是否合理**：主区域是否占 ≥ 60%、操作区是否分明
3. **间距节奏是否舒服**：使用已定义的 spacing token，检查节奏感
4. **CTA 位置是否正确**：主 CTA 是否在自然视线落点

原型规则：
- 只使用已在 TOKENS.md 中定义的 token 值
- 用矩形占位表示组件区域（不需要画完整组件）
- 标注每个区域将使用的 Section / Component 名称
- 一页一帧，多状态分别画（Default / Empty / Loading / Error）

核心原则：**布局原型必须调到满意，才能开始写组件代码。** 代码是实现，不是设计。不要在代码里摸索布局——在 Pencil 里把布局调对，代码只是翻译。

完成后：
- [ ] 对比 UI-RULES.md 的 L1-L4 布局规则
- [ ] 确认主区域占比 ≥ 60%
- [ ] 确认信息层级与视觉层级一致
- [ ] 确认没有遗漏状态
- [ ] 确认所有间距来自 spacing token
- [ ] 确认颜色来自 semantic token
- 如不满意 → 继续调原型，不跳过这个步骤。布局对了，组件编码才快。

### Step 3：确认组件清单

列出页面需要的所有 Section 和 Component。对每个部件：
- [ ] 该组件已在 COMPONENTS.md 中注册
- [ ] 该组件所需的 component token 已在 TOKENS.md 中定义
- [ ] 该组件的 story 覆盖所需状态

任何一项不满足 → 先补组件，再返回页面。

### Step 4：状态覆盖

检查页面所有可能的运行时状态是否都有处理方案：
- [ ] Loading / Initial Load
- [ ] Empty / 首次使用
- [ ] Error（网络失败 / 无效参数）
- [ ] Data Present（正常渲染）
- [ ] 权限受限（若适用）

每个状态对应的组件展示方式（什么显示、什么隐藏、什么呈现不同）。

### Step 5：编写页面代码

按照 Taro 4.x 规范编写页面代码。见下方"编码规则"。

### Step 6：自检

按照 CODING-RULES.md 的自检清单逐项检查。

### Step 7：创建页面 story

至少包含 Default 和 Empty 态的 page-level story。

---

## 编码规则

### 页面代码必须做的事

1. **只组合，不创造**：所有视觉样式 token 来自 component / semantic / primitive token
2. **所有状态通过组件状态传递**：当数据变化时，页面的视觉效果由组件响应 state 改变而改变
3. **无散落样式**：`style={{}}` 中不能出现硬编码数值
4. **无 CSS/SCSS 引用**：页面中不 import .scss/.css 文件，所有样式 inline + token
5. **布局使用 Section 和 spacing token**，不自由发明 margin
6. **API 调用放在 custom hooks 中**，页面组件只消费 hook 的返回值

### 页面代码的固定结构

```tsx
// 1. Taro 框架
import { View, Text } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'

// 2. Section 组件
import { TaskListSection } from '@/components/section'

// 3. Composite / Primitive 组件
import { Button, EmptyState } from '@/components'

// 4. Token
import { tokens } from '@/tokens'

// 5. API hooks
import { useTaskList } from './hooks'

// 6. Page config
import './index.config'

export default function TaskListPage() {
  const { tasks, loading, error, refresh } = useTaskList()

  useDidShow(() => {
    refresh()
  })

  return (
    <View style={s.container}>
      <Text style={s.title}>任务列表</Text>
      <TaskListSection
        tasks={tasks}
        loading={loading}
        error={error}
        onRefresh={refresh}
      />
    </View>
  )
}

const s = {
  container: {
    padding: tokens.spacing.page.margin,
    backgroundColor: tokens.color.surface.default,
  },
  title: {
    fontSize: tokens.font.size['20'],
    fontWeight: tokens.font.weight.semibold as any,
    color: tokens.color.text.primary,
  },
}
```

### 页面代码的 import 顺序

```
1. @tarojs/components — View, Text 等
2. @tarojs/taro — useDidShow, navigateTo 等
3. 项目内 Section 组件
4. 项目内 Composite / Primitive 组件
5. token 变量
6. API hooks（从 ./hooks 导入）
7. 类型（从 @/types/api 导入）
8. ./index.config（页面配置）
```

---

## 页面中的负面清单

以下内容**绝对不允许**出现在页面文件中（跨平台策略的详细说明见 PLATFORM-STRATEGY.md）：

### ❌ CSS/SCSS 引用

- [ ] `import './index.scss'`
- [ ] `import './index.module.scss'`
- [ ] `import './index.css'`
- [ ] `className` 引用外部 CSS class

**所有样式通过 token 变量 + style prop 表达。**

### ❌ HTML 元素

- [ ] `<div>` → 用 `<View>`
- [ ] `<span>` / `<p>` → 用 `<Text>`
- [ ] `<img>` → 用 `<Image>`
- [ ] `<button>` → 用 `<Button>`
- [ ] `<input>` → 用 `<Input>`

### ❌ 样式散落

- [ ] `style={{ color: '#3B82F6' }}`
- [ ] `style={{ marginTop: 16 }}`
- [ ] `style={{ borderRadius: 8 }}`
- [ ] `style={{ fontSize: 14 }}`
- [ ] `style={{ fontWeight: 'bold' }}`
- [ ] `style={{ boxShadow: '0 4px 6px ...' }}`

### ❌ 组件定义

- [ ] 在页面文件内用 `const MyButton = ...` 定义新组件
- [ ] 从某个库导入原始 UI 组件并传入硬编码样式

### ❌ 状态绕道

- [ ] 在页面内手动处理组件的 loading / empty / error 状态
- [ ] 在 `useEffect` 中改 CSS 属性

### ❌ 知识重复

- [ ] 复制粘贴另一个页面的 section 代码
- [ ] 在多个页面中重复定义同一段菜单或导航代码

### ❌ 平台裸调用

- [ ] 直接调用 `wx.login` / `wx.requestPayment` 等平台 API
- [ ] 页面中写 `process.env.TARO_ENV === 'weapp'` 分支判断
- [ ] 使用 `document` / `window`

---

## 页面就绪判定

页面视为"就绪"需要同时满足：

| 判定条件 | 检查方式 |
|----------|----------|
| 页面有 spec | 在 PAGES.md 中找到对应页面的完整条目 |
| 组件尽在清单内 | 页面使用的所有组件在 COMPONENTS.md 中已注册 |
| 所有状态有 UI | Loading / Empty / Error / Data / 权限 每个态都有可见的 UI |
| Story 存在 | page-level story 覆盖 Default + Empty |
| 零散落样式 | 搜索页面文件无硬编码颜色/间距/尺寸 |
| 零 CSS 引用 | 搜索页面文件无 .scss/.css import |
| 零 HTML 元素 | 搜索页面文件无 div/span/img 等 HTML 标签 |
| 主 CTA 唯一 | 页面只有一个主 CTA，使用 Primary variant |
| 响应式成立 | weapp 当前目标，布局正确 |
| 验收清单已通过 | ACCEPTANCE.md 的 UI 和前端验收项全部通过 |

---

## 页面开发检查单（开工前打印）

每缺一项 = 未准备好进入开发：

```
开工前检查：
  [ ] Page spec 存在于 PAGES.md 且质量合格
  [ ] 页面在 app.config.ts 的 pages 数组中已注册
  [ ] 页面有 index.config.ts（至少定义 navigationBarTitleText）
  [ ] 依赖组件全部存在（或在 change tasks 中明确标注"本 change 创建"）
  [ ] 组件的 token 依赖已定义
  [ ] 组件的 story 覆盖所需状态
  [ ] 页面状态矩阵有方案（Loading / Empty / Error / Data / 权限）
  [ ] API endpoint 已确定（在 PAGES.md 的"数据依赖"字段中）
```
