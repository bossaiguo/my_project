# COMPONENTS.md — 组件规范与方法

> 通用规则。前端使用 Taro 4.x（@tarojs/components）。组件跨平台目标：weapp（当前）+ RN（未来）。

## Taro 组件基础

### 原生元素

在 Taro 中，不能使用 HTML 元素。必须使用 `@tarojs/components` 提供的跨平台组件：

| Taro 组件 | HTML 等价 | weapp | RN |
|-----------|----------|-------|-----|
| `<View>` | `<div>` | ✓ | ✓ |
| `<Text>` | `<span>` / `<p>` | ✓ | ✓ |
| `<Image>` | `<img>` | ✓ | ✓ |
| `<Button>` | `<button>` | ✓ | ✓ |
| `<Input>` | `<input>` | ✓ | ✓ |
| `<ScrollView>` | `overflow:scroll` 的 div | ✓ | ✓ |
| `<Swiper>` / `<SwiperItem>` | 轮播组件 | ✓ | ✓ |

**核心禁令：** 页面和组件中禁止出现 `<div>`、`<span>`、`<img>`、`<button>` 等 HTML 标签。

### 组件 token 的消费方式

由于样式必须跨 weapp + RN（见 PLATFORM-STRATEGY.md），组件内部将 component token 映射为 inline style 对象：

```
Component 代码中：
  只引用 component token（从 token 集中 import）
  样式通过 style prop 传递（不能通过 className / CSS）
  
  ❌ 不能写：
    color: '#3B82F6'           // 硬编码
    import './button.scss'     // CSS 文件（RN 不可用）
    <View className="btn" />   // 依赖 CSS 文件
    <View style={{ color: '#333' }} />  // 硬编码 inline style
  
  ✓ 应该写：
    import { tokens } from '@/tokens'
    <View style={{ color: tokens.color.text.primary }} />
    <View style={s.container} />  // s 对象全由 token 组成
```

---

## 组件分层的判断逻辑

### Primitive（基础组件）

**判定标准（满足全部）：**

- [ ] 仅负责单一视觉和交互目的，与业务无关
- [ ] 不对数据做任何业务处理
- [ ] 不组合其他组件（叶子节点）
- [ ] 可在任何页面直接使用

**典型例子：** Button、Input、Text、Icon、Card、Badge、Divider、Spinner、Avatar

### Composite（复合组件）

**判定标准（满足任一）：**

- [ ] 由 2 个以上 primitive 组合而成
- [ ] 封装了特定的交互模式（搜索、选择、轮播）
- [ ] 组合了数据加载和显示逻辑
- [ ] 在 2 个以上页面复用

**典型例子：** SearchBar、FormField（label + input + error）、StatCard（icon + number + label）、ConfirmationDialog、EmptyState

### Section（页面区块）

**判定标准（满足任一）：**

- [ ] 由多个 composite 组件组合构成
- [ ] 在页面中形成独立的视觉和功能区域
- [ ] 可以在一页中独立于其他区块存在
- [ ] 有自己的状态（loading / empty / error）

**典型例子：** HeroSection、FeatureGrid、TaskListSection、StatsOverviewSection、SettingsGroup

---

## 组件层次决策流程

```
发现需求：某个 UI 模块

  是 → 现有组件是否存在近似功能？
  ├─ 是 → 是否能通过加 props / variant 覆盖？
  │   ├─ 是 → 扩展组件 ✓（不改组件层级）
  │   └─ 否 → 是否可组合成 Composite？
  │       ├─ 是 → 新建 Composite ✓
  │       └─ 否 → 重新评估需求边界
  └─ 否 → 这是单一视觉/交互单元？
      ├─ 是 → 新建 Primitive ✓（谨慎）
      └─ 否 → 是否会在 2 个以上页面使用？
           ├─ 是 → 新建 Composite 或 Section ✓
           └─ 否 → 先在页面内实现，等第二次需要时再提取（两击法则）
```

### 两击法则

同一个 UI 模式第一次出现时，允许页面级实现。第二次出现时，**必须**提取为组件。第三次出现时，**向后检查**是否有更多页面应该改用该组件。

---

## 新建组件的判定树

满足以下**全部**条件才允许新建组件：

1. **必要性检查：** 存在一个具体的 UI 或交互需求
2. **不可扩展检查：** 现有组件的 props / variants 无法覆盖
3. **边界可定义性：** 组件有独立的 props、状态和行为边界
4. **命名可用性：** 不存在同名或接近名（编辑距离 ≤ 2）的已有组件

---

## 组件 Props 收敛原则

### 收敛规则

| 规则 | 说明 |
|------|------|
| Props 数量上限 | Primitive ≤ 8，Composite ≤ 12，Section ≤ 10 |
| 禁止 props 矛盾 | 不允许 `loading` 和 `disabled` 同时为 true 的行为未被定义 |
| 禁止隐性状态 | 每个状态必须作为显式 prop，不依赖内部状态推断 |
| 禁止穿透 | 不允许 `<Button anyCSSProperty={...}>`，组件封装了样式 |
| Composable > Props | 当 props 增多到需要传 JSX 片段时，优先考虑 composability 模式 |

### 收敛信号（出现任一需要重构）

- Props 超过上限
- 3 个以上 props 只在特定 variant 下生效
- 出现 Boolean 开关对（`showHeader` / `hideFooter`），应考虑拆成子组件
- 组件内部有超过 50 行的条件渲染

---

## Component Token 消费规则

### 组件如何消费 token

```
Component 代码中：
  只引用 component token（从 token 集中 import）
  例：theme.button.primary.bg
  
  ❌ 不能写：
    color: '#3B82F6'           // 硬编码
    color: tokens.semantic.action.primary   // 跨层引用
    color: tokens.primitive.blue.500        // 跨层引用
  
  ✓ 应该写：
    color: theme.button.primary.bg
```

### Token 分配时机

1. 新建组件时一次性分配所有 token
2. 新增 variant 时追加 token
3. 不允许在页面中临时重新分配组件 token

### 组件 token 必须包含的内容

每个组件必须声明使用的 tokens：

```
组件名称：Button
层级：Primitive
Token 清单：
  - component: button.primary.bg → semantic: color.action.primary → primitive: color.blue.500
  - component: button.primary.text → semantic: color.text.on-primary → primitive: color.white
  - component: button.primary.radius → semantic: radius.button → primitive: radius.sm
  ...
```

这个映射表保存在 COMPONENTS.md 的组件 spec 中。

---

## 近似重复组件的识别与处理

### 近似重复的信号

发现以下任一情况，强制启动重复检查：

- [ ] 新组件的名称与已有组件编辑距离 ≤ 2（如 `Stat` vs `Stats`）
- [ ] 新组件的 props 列表与已有组件有 60% 以上重叠
- [ ] 新组件渲染出类似 DOM 结构
- [ ] 新组件使用了相同的 component token 集合

### 处理后，选择之一

1. **合并为新variant**：如果差异只是视觉表现，给已有组件加 variant
2. **合并为parent**：抽取共有部分为 base，variant 表达差异
3. **保留为新组件**：如果用途完全不同且无法合并（需要说明理由）

---

## 组件规格文档规范

每个组件必须填写以下规格，保存在 COMPONENTS.md 中：

### 组件规格模板

```
### Button

- 层级：Primitive
- 目的：触发一个用户行动
- 使用场景：页面中任何需要用户点击操作的入口
- Props：
  | 名 | 类型 | 是否可选 | 描述 |
  | variant | 'primary' / 'secondary' / 'danger' / 'ghost' | 是 | 视觉权重 |
  | size | 大小 | 可选 | |
  | disabled | boolean | 可选 | |
  | loading | boolean | 可选 | |
  | onClick | () => void | 是 | |
- Variants：primary / secondary / danger / ghost
- States：default / hover / focus / active / disabled / loading
- A11y要求：
  - focusable
  - aria-label 支持
  - role="button"
- Component Tokens：详见 TOKENS.md 的 button token 章节
- 禁止用法：
  - 不允许在页面中修改 Button 的 bg 颜色
  - 不允许 primary variant 用于删除操作
  - 不允许没有文字标签的纯图标按钮，除非是公认 icon（X、返回箭头）
- 平台兼容：weapp ✓ / RN ✓（如不兼容，说明差异和替代方案）
- 使用页面清单：（持续更新）
  - TimerPage
  - TaskListPage
  - ...
```
