# 版本模型

> 通用规则。不绑定任何具体项目。

## 版本语义

版本号采用 `major.minor.patch`（如 `1.2.3`）。

五个维度的独立判定：
- **Token 维度** — 按 token 文件中的变更
- **组件维度** — 按组件 API（props / variants）的变更
- **页面结构维度** — 按页面布局和组织方式的变化
- **API 契约维度** — 按 .api 文件和 API 行为的变更
- **数据库 Schema 维度** — 按 SQL DDL 的变更

综合版本取这五个维度中最严重的一个。例：token minor + 组件 patch + API minor → 整体 minor。

---

## Token 版本的 patch / minor / major

### Patch — 不影响任何视觉决策的变更

1. **修正错误映射。** `button.primary.bg` 从 `color.gray.400` 改为 `color.action.primary`（本来就应该如此，只是写错了）
2. **微调 primitive 值但视觉差异肉眼不可见。** `color.blue.500` 从 `#3B82F6` 变为 `#3B83F7`，差异在 1% 以内
3. **新增不被任何组件引用的 token（留作未来使用）。** 新增 `color.purple.500`，但无组件引用

### Minor — 新增能力且向后兼容

1. **新增一个 semantic token。** 新增 `color.status.info`，不影响已有 token
2. **新增一个 component variant 的 token。** 新增 `button.large.*` token 系列，已有 `button.primary` 用户不受影响
3. **给已有 component token 加关联属性。** 给 `button.primary` 加 `active.bg`，但不影响已有属性
4. **修改某 token 值到另一个已有 primitive，效果上视觉接近。** `color.text.secondary` 从 `color.gray.600` 改为 `color.gray.700`，加深但非破坏性

### Major — 需要改现有引用或造成语义改变

1. **重命名 token 名。** `color.action.primary` → `color.brand.primary`。所有引用该 token 的组件都需要更新 import
2. **删除正在被组件引用的 token。** 删除 `button.primary.bg`，所有使用该组件的页面需要更新
3. **修改 token 语义而不仅是值。** `color.text.primary` 从最高对比度变更为中等对比度，所有文本层次被打乱
4. **将 token 从 semantic 改为 component 或反之。** `color.text.primary` 被降级为 primitive，失去了语义层的消费保护

---

## 组件版本的 patch / minor / major

### Patch — 视觉修正，不改行为

1. **修正按钮文本对齐。** Button 内部 padding 微调，外部行为无变化，props 无变化
2. **修 bug：disabled 按钮仍可点击。** 行为变化，但这是修复不是设计意图改变
3. **修改组件的内部 token 引用（不改 props 和视觉）。** 重构组件内部但外显行为不变

### Minor — 新增 variant 或 prop，向后兼容

1. **新增 variant。** Button 增加 `large` size variant，已有调用不受影响
2. **新增可选 prop。** Card 新增 `onClick` prop（原来不接收），不影响现有用法
3. **扩展已有 prop 的合法值。** `variant` 从 `'primary' | 'secondary'` 扩展为 `'primary' | 'secondary' | 'ghost'`。已有代码两个 variant 都合法，新 variant 是新增能力
4. **改变组件默认值但不影响语义。** Button 的默认 `size` 从 `'md'` 改为 `'lg'`，所有未指定 size 的 Button 会变大。但这是视觉调整不是行为破坏（需要人工确认）

### Major — 破坏已有用法

1. **删除 prop。** 删除 Button 的 `isLoading` prop，改用 `loading`
2. **修改 prop 类型。** `variant` 从 `string` 改为 `'primary' | 'secondary'`（原来是自由字符串，现在限制）。现有代码如果传了非标准值会报错
3. **修改默认行为。** Card 从静态展示变为默认可点击，onClick 变为 required prop，现有代码如果不传 onClick 会报错
4. **组件拆分或合并。** 原 `<HeroSection>` 拆为 `<Hero>` + `<HeroAction>`。所有现有用法需要重写

---

## 页面结构版本的 patch / minor / major

### Patch — 修正而不改变信息架构

1. **修正页面标题拼写错误。**
2. **微调 Section 的间距（视觉变化小到不可见）。**
3. **给页面增加一个空态文案（之前是空白）。**

### Minor — 修改页面模块或布局，但页面目标不变

1. **新增一个 Section。** TimerPage 新增"今日进度条"Section，不影响已有 Section
2. **重排已有 Section 的顺序。** 把设置列表项重新排序，不增减
3. **将嵌入功能提取为独立组件。** 移出页面内的内联实现，改为引用组件（功能不变）
4. **响应式调整。** 桌面端布局从单列变为双列，移动端不变

### Major — 改变页面目标或信息架构

1. **页面目标变化。** 从"创建任务"变为"管理项目"——页面目标变了，所有规格需要重写
2. **页面合并或拆分。** 原 TimerPage 的统计功能拆出为独立 StatisticsPage。导航、路由、用户路径都变了
3. **主 CTA 变化。** 页面主 CTA 从"启动专注"变为"查看统计"——用户意图变了
4. **布局模式根本改变。** 从单栏变为标签式多视图，破坏原有导航习惯

---

## API 契约版本的 patch / minor / major

### Patch — 不影响已有调用方

1. 新增一个可选字段（`json:"field,optional"`）
2. 修正 Response 的 json tag 拼写错误
3. 调整错误消息文本（不改错误码）

### Minor — 新增能力且向后兼容

1. 新增一个 endpoint（不修改已有 endpoint）
2. 给已有 Response 新增可选字段（不影响已有调用方）
3. 新增一个错误码（不影响已有错误码）

### Major — 破坏已有调用方

1. 删除一个 endpoint
2. 删除已有 Response 的字段（前端可能依赖该字段）
3. 修改已有字段的类型（`int` → `string`）
4. 修改已有字段从 required 变为 optional（或反之）
5. 修改 endpoint URL 路径或 HTTP 方法
6. 重命名 type（组件使用的 .api type 引用会失效）

---

## 数据库 Schema 版本的 patch / minor / major

### Patch

1. 新增不影响已有查询的索引
2. 修改列 COMMENT

### Minor — 新增且向后兼容

1. 新增表（不影响已有表）
2. 新增列（有 DEFAULT 值，不影响已有 INSERT）
3. 新增索引

### Major — 破坏已有查询

1. 删除表
2. 删除列
3. 修改列类型
4. 重命名表或列
5. 删除索引（已有查询可能依赖该索引）

---

## 跨维度综合判定

真实的 change 通常涉及多个维度。综合判定的逻辑：

```
if 任一维度是 major → 整体 major
elif 任一维度是 minor → 整体 minor
else → 整体 patch
```

**特殊规则：** 如果某维度的 major 是"有序的"（如 token major 但已有全部 change 记录且修改了所有引用），整体可以判为 minor。但这种情况需要在 review.md 中写明判定理由。

---

## Breaking Change 判断方法

### 简单判断

一个问题：**"不知道这个 change，正常业务代码是否会坏掉？"**

- 会坏掉 → breaking change → 至少 minor
- 不会坏 → 非 breaking → patch 或 minor

### 精确判断

| 情况 | 是否 breaking |
|------|--------------|
| 改组件 prop 名，旧名未保留 | yes |
| 改组件 prop 默认值，未传该 prop 的页面效果变 | yes |
| 删组件，未提供替代 | yes |
| 删 token，页面/组件引用该 token | yes |
| 删 API endpoint | yes |
| 删 API Response 字段 | yes |
| 改 API Response 字段类型 | yes |
| 删数据库表/列 | yes |
| 新增组件，不影响既有页面 | no |
| 新增 prop（可选），不影响既有用法 | no |
| 新增 token，不影响既有 token | no |
| 新增 API endpoint | no |
| 新增 API 可选字段 | no |
| 新增数据库表 | no |
| 修改组件内部实现，不改变对外 props 和视觉 | no |

### Breaking change 的处理

当判定为 breaking change 时，必须：

1. 在 change proposal 中明确标注
2. 在 design.md 中列出每个受影响文件或引用
3. 在 CHANGELOG 中写 migration 说明
4. 如果是 major，版本号升级，并且 review 中要记录"这个版本有什么不再向后兼容"
