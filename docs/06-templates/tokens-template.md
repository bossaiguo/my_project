# Token 体系模板

> 使用方法：先读 `docs/02-design/TOKENS.md` 的命名规范和分层规则。按 Primitive → Semantic → Component 的顺序建立。

---

## 视觉方向

- 关键词（3-5 个形容词）：
- 色彩方向：
- 字体策略：
- 间距密度：

---

## Primitive Token

### 颜色

```
color.gray.50     #<hex>
color.gray.900    #<hex>

color.<brand>.500 #<hex>      // 主色基准

color.green.500   #<hex>      // 成功
color.red.500     #<hex>      // 危险/错误
color.blue.500    #<hex>      // 信息/链接
```

### 间距

```
spacing.0    0px
spacing.4    8px
spacing.8    16px
spacing.16   32px
...
```

### 字号

```
font.size.12   12px
font.size.14   14px
font.size.16   16px
font.size.20   20px
font.size.30   30px
font.size.48   48px
```

### 圆角 / 阴影 / 字重

```
radius.sm / radius.md / radius.lg
shadow.sm / shadow.md / shadow.lg
font.weight.regular / .medium / .semibold / .bold
```

---

## Semantic Token

### 颜色

```
color.text.primary        → <primitive 引用>
color.text.secondary      → <primitive>
color.surface.default     → <primitive>
color.surface.card        → <primitive>
color.border.default      → <primitive>
color.action.primary      → <primitive>
color.action.primary.hover → <primitive>
color.action.danger       → <primitive>
color.action.disabled     → <primitive>
color.status.success      → <primitive>
```

### 间距

```
spacing.page.margin       → <primitive>
spacing.section.stack     → <primitive>
spacing.card.padding      → <primitive>
```

### 圆角

```
radius.button             → <primitive>
radius.card               → <primitive>
radius.input              → <primitive>
```

---

## Component Token（按组件填写）

```
<组件>.<变体>.<属性>  → <semantic token 引用>

button.primary.bg       →
button.primary.text     →
button.primary.radius   →
button.primary.padding  →

card.default.bg         →
card.default.padding    →
card.default.radius     →
```

