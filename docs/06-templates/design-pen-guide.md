# Design.pen 布局原型指南

## 用途

在 change 的 design 步骤中，用 Pencil 画出每个受影响页面的布局原型。设计完成后对照 design.pen 编码，编码完成后对照 design.pen 验收。

## 最低要求

每个 change 的 design.pen 必须包含：

1. **每个受影响页面一个 frame**
2. **每个 frame 至少覆盖 Default + Empty 两个状态**
3. **Loading/Error 状态按页面类型添加**

## Frame 规范

### 命名格式

```
<pages> — <描述> (<状态>)
```

例：
- `page-home — 首页 (Default)`
- `page-home — 首页 (Empty)`

### 每个 Frame 的内容

- 使用已定义的 token 值作为颜色和间距参考
- 用矩形占位标注组件名称（如 `[Header]`、`[TaskCard]`）
- 标注主 CTA 位置
- 标注页面核心信息层级

### 各状态的关注点

| 状态 | 关注点 |
|------|--------|
| Default | 信息层级是否清晰、主 CTA 是否突出、空间节奏是否舒适 |
| Empty | 空态文案是否友好、是否有明确的下一步引导 |
| Loading | 骨架屏或 loading indicator 的位置 |
| Error | 错误信息的展示方式、重试入口 |

## Token 使用规则

- 不要在 design.pen 中硬编码颜色值
- 标注语义 token 名称而非具体颜色（如 `color.surface.card` 而非 `#F5F5F5`）
- 间距参考 spacing token 步进

## 确认标准

调到满意才进入 tasks 拆分和编码：

- [ ] 信息层级符合页面目标
- [ ] 主 CTA 在首屏可见且视觉突出
- [ ] 所有状态帧有方案
- [ ] 与已确认的 TOKENS.md 和 PAGES.md 一致
