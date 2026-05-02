# CHANGE-WORKFLOW.md — 变更流程

> 通用规则。不绑定任何具体项目。

## Change 是什么

Change 是记录一次有边界的、可追溯的软件变更的完整文档。**每一次改动都必须是某个 change 的一部分**，不允许游离的改动。

## Change 类型分诊（Triage）

在启动 change 前，先判定影响范围：

```
是否涉及前端代码？
  ├─ 是 → 是否涉及后端代码？
  │     ├─ 是 → 全栈 Change（走完整 7 步流程）
  │     └─ 否 → 纯前端 Change（后端步骤可跳过）
  └─ 否 → 是否涉及后端代码？
        ├─ 是 → 纯后端 Change（前端步骤可跳过）
        └─ 否 → 纯文档/配置 Change

低风险变更可选 Solo Fast-Track（见下方）
```

### 按类型选择流程

| Change 类型 | 流程 |
|-------------|------|
| 全栈 | proposal → spec → design → tasks → implement → review → archive |
| 纯前端 | proposal → spec → design(3b skip 后端) → tasks → implement → review → archive |
| 纯后端 | proposal → spec(含 .api diff) → design(3a only) → tasks → implement → review → archive |
| Solo Fast-Track | proposal+spec 合并 → implement → self-review → archive（4 步，仅低风险变更） |

---

## Change 命名与目录结构

### 目录结构

```
changes/<change-id>/
  proposal.md   # 为什么改
  spec.md       # 改什么，不改什么
  design.md     # UI 与 token 影响面
  design.pen    # Pencil 布局原型（每个受影响页面一个 frame）
  tasks.md      # 可执行的任务拆解
  review.md     # 结果记录与回归
```

### Change ID 格式

```
YYYY-MM-<kebab-case-summary>

例：
  2026-04-timer-core-loop
  2026-05-task-list-mvp
  2026-05-statistics-charts
```

---

## 流程总览

**标准流程（全栈 Change）：**

```
proposal → spec → design → tasks → implement → review → archive
```

每个步骤覆盖前端和后端：

| 步骤 | 前端内容 | 后端内容 |
|------|---------|---------|
| spec | 页面目标、组件、状态 | API endpoint、.api 变更 |
| design | token 影响面、Pencil 布局 | API 路由 review、数据模型 review |
| tasks | 组件、页面编码 | .api → goctl → logic → migration |
| review | 前端自检、Story 基线 | API 契约检查、三层铁律检查 |

布局原型（design.pen）在 design 步骤中产出。必须先完成 token 影响面评估、画完布局原型并确认视觉方向，才能进入 tasks 拆分和编码。

每个步骤的输入、输出、完成标准如下。

---

## Step 1: Proposal

### 目的
以最少的文字回答"为什么要做这个 change"。不写实现细节，不设计 UI。

### 输出要求

```markdown
# Proposal

## Change ID
YYYY-MM-<summary>

## 为什么要改
- 现状的问题是什么
- 用户的什么任务无法完成
- 如果这个 change 不做，影响是什么

## 改动范围（概要）
- 影响哪些页面
- 影响哪些组件
- 是否影响 token

## 不改动范围（明确排除）
- 不在本 change 范围内的相关事项

## 预期收益
- 改完后用户能做什么之前不能做的
- 或者什么质量问题被修复

## 风险
- 什么可能出问题
- 如果有风险，是否需要先建决策（ADR）
```

### 输出给谁
- 你自己（未来回顾为什么做了改动）
- 如果你想和他人协作（快速对齐期望）

### 完成标准
- [ ] 为什么要改不需要额外解释
- [ ] 改动范围可以在 30 秒内被理解
- [ ] 不改动范围有明确原因
- [ ] 任何风险被标注

---

## Step 2: Spec

### 目的
以精确的方式定义改什么、不改什么。Spec 是实施的合约。

### 输出要求

```markdown
# Spec

## 目标
精确表达这个 change 要达成的效果

## 范围（前端）
- 具体功能/视觉变动项目
- 哪些页面/组件受影响

## 范围（后端，若适用）
- API endpoint 变更（新增/修改/删除）
- 数据模型变更（新增表/列/索引）
- 错误码变更

## 不在范围内
- 明确排除的事项

## 验收标准
每项必须可检查：
- [ ] 用户能完成 <具体任务>
- [ ] <页面> 在 <状态> 下有 <具体表现>
- [ ] <API> 接受 <请求> 返回 <响应>
```

### 输出给谁
- 你自己（准确理解要实现什么）
- Claude Code（据此生成计划）

### 完成标准
- [ ] 验收标准都是可检查的，不是"看起来不错"类
- [ ] 范围与不在范围之间没有重叠或遗漏
- [ ] 能直接回答"做完了吗"（对照验收标准逐项检查）
- [ ] 若涉及后端：API 变更有 .api diff 说明

---

## Step 3: Design

### 目的
评估 UI、token、组件层面和 API 层面的影响，画出布局原型确认视觉方向，确保 change 不破坏现有系统。

### 步骤 3a：Token 与组件影响面

输出 `design.md`：

```markdown
# Design

## Token 影响
- 需要新增的 token：
- 需要修改的 token：
- 需要删除的 token：
- 每个 token 变更的版本级别（patch / minor / major）

## 组件影响
- 需要新增的组件及理由：
- 需要修改的组件及修改点：
- 是否影响现有使用该组件的页面：

## API 影响（若适用）
- .api 文件变更：
- 是否需要 migration：
- API 版本级别（patch / minor / major）：

## 影响面交叉验证
- 受影响 token 的使用页面清单（通过 token → component → page 追溯）
- 受影响组件的使用页面清单
- 受影响 API 的调用方（前端页面 + 后端 logic）
```

### 步骤 3b：Pencil 布局原型

输出 `design.pen`。**这是 design 步骤的核心产出，不是可选项。**

为每个受影响页面画一个 frame，每个 frame 包含该页面的关键状态：
- Default（正常数据）
- Empty（首次使用或空数据）
- 其他受影响状态（Loading / Error 等）

原型要求（详见 PAGE-BUILDING.md Step 2）：
- 使用已定义的 token 值
- 矩形占位标注组件名称
- 一帧一个状态
- **调到满意才进入 tasks 拆分和编码**

### 输出给谁
- Claude Code（据此生成具体的技术方案，design.pen 是编码的视觉蓝图）
- Review 步骤（对比 design.pen 和实际渲染）

### 完成标准
- [ ] token 影响的版本级别已判断
- [ ] 所有受影响的页面已列出
- [ ] design.pen 包含所有受影响页面的关键状态
- [ ] 布局原型已人工确认满意（信息层级、间距、CTA 位置）
- [ ] 没有"可能有影响但不确定"的项（不确定 = 需要确认）

---

## Step 4: Tasks

### 目的
把 spec 和 design 翻译成可执行、可追踪的任务列表。

### 输出要求

```markdown
# Tasks

每项 [ ] 勾选框，按依赖排序。以 design.pen 为视觉蓝图。

## 准备工作
- [ ] 更新 TOKENS.md（如需新增/修改 token）
- [ ] 修改 .api 文件（若涉及后端）

## 后端（若适用）
- [ ] 运行 goctl api go 生成 handler/logic/types
- [ ] 编写 SQL migration
- [ ] 运行 goctl model mysql ddl 生成 model
- [ ] 实现 Logic 层
- [ ] 编写 Logic 测试
- [ ] 运行 make types:gen 更新前端类型

## 前端
- [ ] 更新/创建 component spec（参照 design.pen 的组件标注）
- [ ] 新增/修改组件代码（token-based inline style）
- [ ] 新增/修改 Story（覆盖 API loading/error/empty 状态）
- [ ] 装配页面（参照 design.pen 的布局）
- [ ] 更新 COMPONENTS.md（使用页面清单）

## 验收
- [ ] 对照 design.pen 检查页面渲染是否与原型一致
- [ ] 运行回归检查
- [ ] 更新 CHANGELOG.md
```

### 输出给谁
- 你自己或 Claude Code（按清单逐项推进）

### 完成标准
- [ ] 每个任务有一个可完成的粒度（不超过 2 小时的工程工作量）
- [ ] 任务顺序体现了依赖关系（token → component → page → review）

---

## Step 5: Implement

### 目的
执行 tasks.md 中的所有任务，产出可工作的代码。

### 规则

1. 按顺序执行，不跳步
2. 每完成一个任务，标记 [x]
3. 遇到与 design 不符的需要回头更新 design 或 spec
4. 不改 tasks.md 之外的内容

### 完成标准
- [ ] 所有 tasks 标记完成
- [ ] 代码通过自检清单（见 CODING-RULES.md）
- [ ] Story 覆盖所有必须状态
- [ ] 视觉回归无意外 diff

---

## Step 6: Review

### 目的
在 change 完成后，对照 proposal/spec/design 检查实际产出。

### 输出要求

```markdown
# Review

## 产出一致性
- 实际实现与 spec 对照
- 实际 token/component 变更与 design 对照

## 回归检查
- 受影响页面：逐一确认无意外变化
- 视觉效果在预期范围内

## 违规记录
- 是否有 token 或样式违规
- 是否有散落样式值
- 是否有未记录的 breaking change

## 版本影响
- 按 versioning-model.md 的标准判断 change 的版本级别

## 文档更新
- [ ] TOKENS.md 已更新
- [ ] COMPONENTS.md 已更新
- [ ] CHANGELOG.md 已更新
- [ ] 受影响页面的 PAGES.md 已更新

## 风险
- 是否有已知限制或未实现的边缘情况
```

### 完成标准
- [ ] 回答 REVIEW-WORKFLOW.md 的所有必问问题
- [ ] 没有未解决的违规
- [ ] 版本判定有依据

---

## Step 7: Archive

### 目的
将已完成的 change 目录移至 archive，保留历史记录。

### 操作
```
mv changes/<change-id> changes/archive/<change-id>
```

### 完成标准
- [ ] Review 已填写
- [ ] CHANGELOG.md 已更新
- [ ] 相关长期文档（PAGES.md 等）已同步

---

## 跳过或合并步骤的规则

### 可跳过的情况

| 步骤 | 可跳过的条件 |
|------|-------------|
| Design（3a token 影响面） | 纯产品文档变更（不改代码或 token） |
| Design（3b Pencil 布局原型） | 纯 token 值修正 / bug fix，无页面布局变化 |
| Tasks | 只有 1 个可一步完成的任务（如修改 typo） |

跳过任何步骤前，必须在 proposal 中说明原因。

### 可合并的情况

对于很小的 change（如修复一个文本内容或颜色 token 值），proposal + spec 可以合并到一个文件。但 design.md + tasks + review 不可合并和跳过。

---

## Solo Fast-Track 模式

独立开发者对低风险变更可以使用 Fast-Track，将 7 步压缩为 4 步：

```
提案+规格(合并) → 实现 → 自检 → 归档
```

### 适用条件（必须全部满足）

- [ ] 变更不涉及数据模型（无 SQL migration）
- [ ] 变更不涉及 API 契约变更（无 .api 修改）
- [ ] 变更仅影响 1 个页面或 1 个组件
- [ ] 无 breaking change（不改 token 名、不改 props 类型、不删 endpoint）

### Fast-Track 输出

```
changes/<change-id>/
  fast-track.md     # 合并 proposal + spec + design（一页纸）
  review.md         # 自检结果
```

`fast-track.md` 模板：

```markdown
# Fast-Track: <change-id>

## 为什么要改
<一句话>

## 改什么
- <具体的改动项>

## 不改什么
- <边界>

## 影响面
- 受影响页面/组件：<清单>
- Token 变更：无 / 有（<列出>）
- API 变更：无

## 完成标准
- [ ] <可检查的标准>
```

### Fast-Track 限制

- Fast-Track 不能连续使用超过 3 次。第 4 次必须走标准流程，迫使回顾前几次是否引入了技术债务。
- Fast-Track 变更中发现违规（散落样式、跳过 token），自动升级为标准流程。

---

## Change 颗粒度指导

### 太小：应该合并

- 改一个文字、改一个颜色 token 值（非语义变化）
- 修一个明显的 bug

→ 合并为一个 change：`2026-04-bugfix-roundup`

### 太大：应该拆分

- 一个 change 包含 3 个以上页面
- 一个 change 涉及 5 个以上组件的修改
- 一个 change 同时做 product spec + design system 大改 + page rebuild

→ 拆分为多个 change，每个 change 完成一个独立的价值交付

### 拆分大 change 的方法

1. 按页面拆分：一个 change 完成一个或两个页面的完整闭环
2. 按层级拆分：先做一个 change 补 token，再做 change 做组件，再做 change 做页面
3. 按任务链拆分：先做核心任务链的最小闭环，再做辅助功能
