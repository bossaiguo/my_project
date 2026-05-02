# TOKENS.md — Token 规则与约束

> 通用规则。不绑定任何具体项目。

## Token 的三层职责

| 层级 | 约束 | 消费方 |
|------|------|--------|
| Primitive | 纯值定义，无语义 | 仅可被 semantic token 引用 |
| Semantic | 表达用途，不直接编码 | 可被框架/主题系统和 component token 引用 |
| Component | 组件专属分配 | 仅供对应组件使用 |

这是一条**单向依赖链**。不允许：

```
❌ 页面样式直接引用 primitive
❌ 组件样式直接引用 primitive
❌ 组件样式直接引用 semantic（必须通过 component token 分配）
```

---

## Primitive Token 命名规范

### 通用格式

```
<类别>.<属性>.<步进/名称>
```

### 颜色

```
color.<色系>.<层级>

color.gray.50      最浅
color.gray.100
color.gray.200
color.gray.300
color.gray.400
color.gray.500     基准
color.gray.600
color.gray.700
color.gray.800
color.gray.900     最深
color.white
color.black

color.blue.50   ... 900
color.green.50  ... 900
color.red.50    ... 900
color.amber.50  ... 900

color.<色名>.alpha.<不透明度>     若需要透明度变体
  color.black.alpha.10
  color.black.alpha.50
```

**规则：** 每个色系至少提供 50 / 500 / 900 三个层级。完整色系提供 9-11 个层级。

### 间距

```
spacing.<数值>

spacing.0    0px
spacing.1    2px
spacing.2    4px
spacing.3    6px
spacing.4    8px
spacing.5    10px
spacing.6    12px
spacing.8    16px
spacing.10   20px
spacing.12   24px
spacing.16   32px
spacing.20   40px
spacing.24   48px
spacing.32   64px
```

**规则：** 间距使用 2px 或 4px 为基数的等比步进。不允许在页面中出现不在上表中的间距值。

### 字号

```
font.size.<数值>

font.size.10   10px
font.size.12   12px
font.size.14   14px
font.size.16   16px
font.size.18   18px
font.size.20   20px
font.size.24   24px
font.size.30   30px
font.size.36   36px
font.size.48   48px
```

**规则：** 字号不是自由浮动的。一个项目通常只需要 6-8 个字号层级。

### 字重

```
font.weight.<名称>

font.weight.regular     400
font.weight.medium      500
font.weight.semibold    600
font.weight.bold        700
font.weight.extrabold   800
```

### 圆角

```
radius.<大小>

radius.none   0px
radius.sm     4px
radius.md     8px
radius.lg     12px
radius.xl     16px
radius.full   9999px  （胶囊/药丸形状）
```

### 阴影

```
shadow.<尺寸>

shadow.none    none
shadow.sm      0 1px 2px rgba(0,0,0,0.05)
shadow.md      0 4px 6px rgba(0,0,0,0.07)
shadow.lg      0 10px 15px rgba(0,0,0,0.10)
shadow.xl      0 20px 25px rgba(0,0,0,0.15)
```

---

## Semantic Token 命名规范

### 通用格式

```
<类别>.<语义角色>.<变体?>
```

### 颜色

```
color.text.<层级>
  color.text.primary        内容主体
  color.text.secondary      辅助说明文字
  color.text.tertiary       禁用/占位文字
  color.text.disabled       不可用文字
  color.text.inverse        深色/浅色反转
  color.text.link           链接

color.surface.<用途>
  color.surface.default     页面背景
  color.surface.card        卡片/面板
  color.surface.hover       hover 态卡片
  color.surface.overlay     遮罩层
  color.surface.input       输入框填充

color.border.<强度>
  color.border.default      默认边界
  color.border.subtle       弱边界（分隔线）
  color.border.focus        聚焦轮廓

color.action.<语义>
  color.action.primary      主行动
  color.action.primary.hover
  color.action.primary.active
  color.action.secondary    次要行动
  color.action.secondary.hover
  color.action.danger       危险/删除
  color.action.danger.hover
  color.action.disabled     禁用状态

color.status.<状态>
  color.status.success      成功
  color.status.warning      警告
  color.status.error        错误
  color.status.info         信息
```

### 间距语义

```
spacing.text.gap            文字间最小间距
spacing.item.gap            列表项间距
spacing.section.stack       分区垂直间距
spacing.card.padding        卡片内边距
spacing.input.padding.y     输入框垂直内边距
spacing.input.padding.x     输入框横向内边距
spacing.page.margin         页面外边距
```

### 圆角语义

```
radius.button              按钮圆角
radius.card                卡片圆角
radius.input               输入框圆角
radius.badge               标签/徽章圆角
```

### 阴影语义

```
shadow.card                卡片阴影
shadow.button.hover        按钮 hover 阴影
shadow.modal               弹窗阴影
```

---

## Component Token 命名规范

### 通用格式

```
<组件类型>.<变体>.<属性>
```

### 完整示例

```
button.primary.bg
button.primary.text
button.primary.radius
button.primary.padding.x
button.primary.padding.y
button.primary.font.size
button.primary.font.weight
button.primary.hover.bg
button.primary.hover.shadow
button.primary.active.bg
button.primary.disabled.bg
button.primary.disabled.text
button.primary.focus.ring

button.secondary.bg
button.secondary.text
button.secondary.radius
...

button.danger.bg
button.danger.text
...

button.ghost.bg
...

input.default.bg
input.default.border
input.default.text
input.default.placeholder
input.default.radius
input.default.padding.x
input.default.padding.y
input.default.focus.border
input.default.focus.ring
input.default.error.border
input.default.disabled.bg
input.default.disabled.text

card.default.bg
card.default.padding
card.default.radius
card.default.shadow
card.default.border

card.compact.bg
card.compact.padding
card.compact.radius
...
```

---

## Token 使用约束与工程含义

### 核心禁令

**"页面和组件里不允许写散落样式值"的工程含义：**

| 禁止 | 换成 |
|------|------|
| `color: #3B82F6` | `color: tokens.color.action.primary` |
| `margin-top: 16px` | `margin-top: tokens.spacing.8` |
| `border-radius: 8px` | `border-radius: tokens.radius.button` |
| `font-size: 14px` | `font-size: tokens.font.size.14` |
| `box-shadow: 0 4px 6px...` | `box-shadow: tokens.shadow.md` |
| `font-weight: 600` | `font-weight: tokens.font.weight.semibold` |

### 为什么这个约束是强制性的

如果你在一个页面里写了 `color: #3B82F6`，而 token 定义中 `color.action.primary = #3B82F6`，则：

1. 看似一致，但未来改主色时，系统只改 token = `#EF4444`，而这个硬编码值仍是蓝色
2. 视觉不一致以点积面，最终没人敢改 token，"因为不知道会不会漏掉什么"
3. 维护成本从 O(1) 重回 O(n)

### AI 生成代码检查规则

Claude Code 或其他 AI 生成页面代码后，必须执行以下检查：

```
1. grep 搜索 # + 6位十六进制颜色值 — 只允许在 token 定义文件中出现
2. grep 搜索 rgb( / rgba( / hsl( — 同上
3. grep 搜索 margin:  / padding: 后面跟数字 — 只允许引用 token 变量
4. grep 搜索 font-size:  / font-weight: — 只允许引用 token 变量
5. grep 搜索 border-radius: — 只允许引用 token 变量
6. grep 搜索 box-shadow: — 只允许引用 token 变量
```

任何一个结果返回页面的文件路径 = 违规，必须修复。

---

## Token 变更的版本判定

Token 变更的 patch/minor/major 判定规则见 `docs/00-principles/versioning-model.md` → "Token 版本的 patch / minor / major" 章节。本文件不重复列出。
