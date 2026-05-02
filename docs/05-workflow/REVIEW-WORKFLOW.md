# REVIEW-WORKFLOW.md — 审查清单与流程

> 通用规则。不绑定任何具体项目。

## Review 的目的

Review 不是为了"挑错误"，而是检查三件事：

1. **意图一致性**：实际产出是否仍然符合原始产品意图
2. **系统合规性**：UI 是否遵守规范，组件是否复用，token 是否被绕过
3. **变更有序性**：change 是否按流程推进，影响面是否被控制

---

## Part A：快速判定（3 分钟）

开始 review 前，先回答：

1. 这个 change 是什么？（一句话）
2. 这个 change 的边界在哪里？（什么不在范围内）
3. 做完后用户能做什么之前不能做的？（或什么问题被修复）

如果 3 个问题答不出来 → change spec 不清楚 → review 暂停，先补 spec。

---

## Part B：意图一致性检查

### B1 产品目标对比

```
[ ] 打开 changes/<id>/proposal.md，读出原始目标
[ ] 打开实际实现（页面/story），对照验收标准
[ ] 目标没有被降级：用户能做 claim 中的事情
[ ] 目标没有被扩大：没有超出范围的附加功能
```

### B2 页面目标追踪

针对每个受影响页面：

```
[ ] 打开 PAGES.md 的页面 spec
[ ] 检查变更后的页面是否仍能完成页面目标
[ ] 页面目标没有被改变（如改变了，这是一个新 change，需要更新 spec）
[ ] 页面主 CTA 没有被弱化
```

### B3 用户路径不退化

```
[ ] 核心任务链步骤数没有增加（加步骤 = 退步）
[ ] 操作路径没有因为新功能被分散
[ ] 没有引入让用户困惑的视觉噪音
```

---

## Part C：系统合规性检查

### C1 Token 合规

```
[ ] 搜索页面文件 — 没有硬编码颜色值（# + 6位十六进制）
[ ] 搜索页面文件 — 没有硬编码间距值（px margin/padding）
[ ] 搜索页面文件 — 没有硬编码字号/字重
[ ] 搜索页面文件 — 没有硬编码圆角/阴影
[ ] 新增/修改的 token 在 TOKENS.md 中有定义
[ ] Token 变更类型正确标注（patch / minor / major）
[ ] Token 命名遵循规范（<类别>.<属性>.<层级>）
```

### C2 组件合规

```
[ ] 页面中没有内联组件定义（const MyX = ...）
[ ] 没有复制粘贴的重复代码段
[ ] 没有近似重复组件（已检查编辑距离 ≤ 2 的组件名）
[ ] 新增组件在 COMPONENTS.md 中有注册
[ ] 组件 props 在限制内（primitive ≤8, composite ≤12, section ≤10）
[ ] 组件不直接引用 primitive token
[ ] 页面中没有引用原始 UI 库组件 + 硬编码样式伪装成自定义组件
```

### C3 Story 合规

```
[ ] 新增/修改组件有 story 覆盖
[ ] Story 覆盖必须态（Default + Loading/Error/Empty/Disabled 若适用）
[ ] Story 名称遵循规范（<Component>/<Variant>/<State>）
[ ] Story 视觉基线已与变更后的组件一致
[ ] 页面 story 覆盖 Default + Empty
```

### C4 UI 规则合规

```
[ ] 执行 UI-RULES.md 的各项检查
[ ] 排版层级在限制内（≤3 级标题）
[ ] 主区域占比 ≥ 60%
[ ] 主 CTA 清晰唯一
[ ] 所有交互组件状态有定义
[ ] 空态/错态有设计
```

---

### C5 后端合规（若适用）

```
[ ] .api 文件符合命名规范（type 名以 Req/Resp 结尾，URL 小写复数）
[ ] 所有 Resp 包含 Code / Message / Data（BaseResp 模式）
[ ] 错误码有分类且不重复
[ ] Handler 不包含业务逻辑（Parse → Logic → Response）
[ ] Logic 无 net/http import
[ ] 参数校验在 Logic 层完成
[ ] Migration 文件存在且版本号连续
[ ] 前后端类型已同步（api.ts 与 .api 一致）
```

### C6 跨平台合规

```
[ ] 页面/组件中无 .scss/.css import
[ ] 页面/组件中无 HTML 元素（div, span, img 等）
[ ] 平台 API 通过 src/platforms/ 适配器调用
[ ] 样式全部来自 token 变量
```

---

## Part D：变更有序性检查

### D1 变更文档完整

```
[ ] proposal.md — 回答了"为什么改"
[ ] spec.md — 回答了"改什么"（含 API 变更，若适用）
[ ] design.md — 回答了"token/组件/API 影响面"
[ ] tasks.md — 所有任务标记完成（含后端任务，若适用）
[ ] review.md — 填写了结果和风险
```

### D2 影响面未超出

```
[ ] 实际改动范围与 proposal/spec 中的范围一致
[ ] 没有意外的 token 变更
[ ] 没有意外的组件修改
[ ] 修改的页面数量未超出 spec 声明
[ ] API 变更未超出 spec 声明
```

### D3 回归无意外

```
[ ] 受影响页面视觉回归通过
[ ] 未受影响页面无意外变化
[ ] 视觉变化在预期范围内（对照 design.pen 检查）
[ ] API 契约无意外 breaking change
```

---

## Part E：必问问题

1. **这次改动是否改变了用户对页面主目标的理解？**
   - 如果没有，视觉变化不影响用户的任务完成
   - 如果有，需要评估产品层面是否需要更新 PAGES.md

2. **这次改动是否引入了新的视觉模式？**
   - 如果有，是否已在 COMPONENTS.md 中注册
   - 如果只是修改已有模式，是否通过 variant 扩展

3. **是否本该改 token / 组件，却直接改了页面？**
   - 如果改了，必须修复
   - 在 review 中记录违规

4. **是否有 breaking change？**
   - 如果有，是否按 versioning-model.md 标注
   - 影响面是否已全部列出
   - CHANGELOG 中是否记录了 migration 需要

5. **如果这个 change 下周被 rollback，哪些东西会坏？**
   - 组件 props 不兼容
   - 页面依赖新增的 token
   - 此 change 的 story 与旧实现不一致

---

## Review 结论

### 结论类型

| 结论 | 含义 |
|------|------|
| 通过 | 所有 A/B/C/D 检查通过，E 部分无未解决的问题 |
| 条件通过 | 有 minor 违规但已在 review 中记录，下次迭代必须修复 |
| 不通过 | 有 token 或样式违规（不可发）、breaking change 未标注、或 spec 与实现不一致 |

### 结论记录格式

```
### Review 结论

- 结论：通过 / 条件通过 / 不通过
- 违规记录：<违规项> — <处理方式>
- 下次迭代必须修复的事项：
  - <项目 1>
  - <项目 2>
- 版本影响：patch / minor / major
```
