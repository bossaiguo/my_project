# DESIGN-SYSTEM.md — 设计系统方法

> 通用规则。不绑定任何具体项目。

## 设计系统解决的三个核心问题

| 问题 | 没有设计系统的表现 | 设计系统的解法 |
|------|------------------|---------------|
| 视觉决策成本高 | 每次写页面都要决定颜色、间距、圆角 | 决策提前做，页面只做选择题 |
| 多页面积累视觉债务 | 第 1 页和 10 页风格不一致，越做越乱 | 单一事实源，所有页面引用同一套值 |
| 迭代不可控 | 改一个按钮颜色，不知道会影响哪里 | 通过 token 链 → 组件 → 页面追踪影响面 |

设计系统不是"让 UI 更好看"的（虽然通常会），而是**让 UI 的维护成本从 O(n) 降到 O(1)**。

---

## 分层模型详解

### 第 1 层：Primitive Tokens（基础变量）

**定义：** 不可被进一步拆解的设计原子值。

**包含：**
- 颜色值（`#10B981` / `rgb(16,185,129)`）
- 间距基数（`4px` / `8px` / `16px`）
- 字号（`14px` / `16px`）
- 圆角值（`4px` / `8px`）
- 阴影参数
- 字体名称

**解决什么问题：** 让所有视觉数值"只有一个来源"。需要改品牌色时，改一个 primitive 值，波及所有使用它的 token。

**缺少这一层会发生：** 视觉数值散落在代码各处，改颜色要全文搜索替换，漏一个就出 bug。

**命名规则：** 仅描述属性数值，不表达用途。

```
color.gray.50      ✓  描述灰度的深浅层级
color.primary      ✗  "primary"是语义，不是描述
spacing.4          ✓  间距步进值
spacing.small      ✗  多小才算 small？
```

### 第 2 层：Semantic Tokens（语义变量）

**定义：** 表达视觉元素的"用途"而非"数值"。

**包含：**
- `color.text.primary`（不是 `color.gray.900`）
- `color.surface.card`（不是 `color.white`）
- `color.border.subtle`（不是 `color.gray.200`）

**解决什么问题：** 解耦意图与实现。深色模式下，`color.text.primary` 映射到 `color.gray.50`，但语义不变。

**缺少这一层会发生：** 每个组件直接引用 primitive，换主题/深色模式要改每个组件。

**核心规则：**
页面和组件中不允许直接引用 primitive token。任何视觉值都必须通过 semantic token 访问。

### 第 3 层：Component Tokens（组件变量）

**定义：** 组件内部消费的 token，将 semantic token 分配给具体组件的具体角色。

**包含：**
- `button.primary.bg` = `color.action.primary`
- `button.primary.text` = `color.text.on-primary`
- `card.default.padding` = `spacing.24`
- `input.focus.border` = `color.action.primary`

**解决什么问题：** 给组件一个"物料清单"。一个组件用到哪些视觉资源，一目了然。

**缺少这一层会发生：** 组件的视觉分配掺杂在代码中，改起来要读组件内部逻辑。

**核心规则：**
组件不允许直接引用 semantic token。必须通过 component token 分配。

### 第 4 层：Pattern / Section Rules（模式规则）

**定义：** 多个组件组合形成可复用区块时的规则。

**包含：**
- Section 的布局模式（左右 / 上下 / 网格）
- Section 内组件的间距关系
- Section 的响应式行为

**解决什么问题：** 避免每次组合组件时"重新考虑布局"。

**缺少这一层会发生：** 相同的组件组合出现在不同页面时，间距和对齐不一致。

### 第 5 层：Page Composition Rules（页面装配规则）

**定义：** 页面级布局与视觉节奏规则。

**包含：**
- 页面内容区域的最大宽度
- Section 之间默认间距
- 页面标题层级规范
- 主内容区与侧边栏的关系

**解决什么问题：** 让不同页面的"骨架"一致，用户在不同页面间不会感觉换了套系统。

**缺少这一层会发生：** 每个页面的布局框架各自为政。

---

## 设计系统搭建顺序

不要一次性搭完五层。按以下顺序渐进搭建：

```
第一轮（MVP 设计系统）：
  第 1 层（primitive）— 颜色、间距、字号、圆角 → 够 1 个页面用的量
  第 2 层（semantic）— 够覆盖第 1 页面的语义

第二轮（扩展到组件）：
  第 3 层（component）— 第 1 页的组件覆盖齐

第三轮（扩展到页面模式）：
  第 4 层（pattern）+ 第 5 层（page）

所有后续迭代：
  先更新 token，再第 3 层，再页面
```

**规则：** 页面数量 ≤ 3 时，不需要完整的 3-5 层。但如果已经有 5+ 个页面还没建立 token 体系，视觉债务开始累积。

---

## Token 分层示例（非项目实例）

### Primitive

```
color.gray.50     #F9FAFB
color.gray.100    #F3F4F6
color.gray.200    #E5E7EB
color.gray.700    #374151
color.gray.900    #111827
color.blue.500    #3B82F6
color.green.500   #10B981
color.red.500     #EF4444
color.amber.500   #F59E0B

spacing.2    4px
spacing.4    8px
spacing.6    12px
spacing.8    16px
spacing.12   24px
spacing.16   32px
spacing.24   48px
spacing.32   64px

font.size.12   12px
font.size.14   14px
font.size.16   16px
font.size.20   20px
font.size.24   24px
font.size.30   30px

radius.sm    4px
radius.md    8px
radius.lg    12px

shadow.sm    0 1px 2px rgba(0,0,0,0.05)
shadow.md    0 4px 6px rgba(0,0,0,0.07)
```

### Semantic

```
color.text.primary         = color.gray.900
color.text.secondary       = color.gray.700
color.text.tertiary        = color.gray.200
color.text.on-primary      = color.white  （主色按钮上的文字）
color.text.link            = color.blue.500

color.surface.default      = color.white
color.surface.card         = color.gray.50
color.surface.hover        = color.gray.100
color.surface.overlay      = rgba(0,0,0,0.5)

color.border.default       = color.gray.200
color.border.subtle        = color.gray.100
color.border.focus         = color.blue.500

color.action.primary       = color.blue.500
color.action.primary.hover = color.blue.500（darken 5%）
color.action.secondary     = color.gray.100
color.action.danger        = color.red.500
color.action.disabled      = color.gray.200

spacing.text.gap           = spacing.2
spacing.section.stack      = spacing.8
spacing.card.padding       = spacing.8

radius.card                = radius.md
radius.button              = radius.sm
```

### Component

```
button.primary.bg           = color.action.primary
button.primary.text         = color.text.on-primary
button.primary.radius       = radius.button
button.primary.padding.x    = spacing.8
button.primary.padding.y    = spacing.4
button.primary.font.size    = font.size.14
button.primary.font.weight  = 600
button.primary.hover.bg     = color.action.primary.hover
button.primary.disabled.bg  = color.action.disabled

card.default.bg             = color.surface.card
card.default.padding        = spacing.card.padding
card.default.radius         = radius.card
card.default.shadow         = shadow.sm
```

---

## Token 变更对版本的影响

Token 变更的版本判定规则见 `docs/00-principles/versioning-model.md` → "Token 版本的 patch / minor / major" 章节。本文件不重复列出。
