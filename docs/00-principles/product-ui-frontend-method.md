# 产品 / UI / 前端 / 后端 全栈方法总纲

## 目标

建立一套适合独立开发者的全栈工作流，使产品需求能够稳定映射到 UI、前端代码和后端 API，并支持长期版本迭代。

## 技术栈

- **前端**：Taro 4.x（React 18 + Vite），目标平台：微信小程序（当前）→ React Native（未来）
- **后端**：go-zero（.api DSL + goctl 代码生成）
- **数据库**：MySQL（DDL 驱动 + goctl model 生成）
- **类型共享**：.api 文件为前后端类型的单一事实源

## 总原则

1. 单一事实源：每类事实只在一个文档中定义。
2. 需求先于设计，设计先于代码。
3. Token 先于组件，组件先于页面。
4. **API 契约先于实现**：`.api` 文件是前后端之间的法律文件，先定契约再各自实现。
5. 布局原型先于组件编码：page spec + token 完成后，用 Pencil 画布局原型确认视觉方向，再进入组件 spec 和编码。
6. Story 是组件规格，不只是展示样例。
7. 页面必须能追溯到产品目标与页面目标。
8. 视觉变化必须可回归验证。
9. 变更必须留下 proposal、spec、design（含 .pen 文件）、review、changelog。
10. 小步迭代优先于大爆炸重写。
11. 能复用就不新增，能抽象就不复制，但禁止过早抽象。
12. AI 只能在规则内提速，不能替代产品判断与审美拍板。

## 全栈开发链路

```
idea → 产品定位 → 页面清单 → Token 定义 → 布局原型 → API 契约(.api) → 后端实现 → 组件编码 → 页面装配 → 前后端联调 → review
```

### 链路的四个阶段

**Phase 1: 产品定义层**
`PRODUCT.md → PAGES.md → ACCEPTANCE.md`

**Phase 2: 视觉与 API 定义层**
`TOKENS.md → design.pen（Pencil 布局）→ .api 文件（API 契约）`

**Phase 3: 实现层（前后端并行）**
`前端: 组件编码 → 页面装配（mock API）`
`后端: goctl 生成 → Logic 实现 → Model 层`

**Phase 4: 集成与验收**
`API 联调 → Story 验证 → Review → Archive`

## 单一事实源映射

| 层级 | 事实源 | 文件 |
|------|--------|------|
| 产品定位 | PRODUCT.md | `docs/01-product/PRODUCT.md` |
| 页面目标 | PAGES.md | `docs/01-product/PAGES.md` |
| 验收标准 | ACCEPTANCE.md | `docs/01-product/ACCEPTANCE.md` |
| 设计系统 | DESIGN-SYSTEM.md | `docs/02-design/DESIGN-SYSTEM.md` |
| Tokens | TOKENS.md | `docs/02-design/TOKENS.md` |
| 视觉规范 | UI-RULES.md | `docs/02-design/UI-RULES.md` |
| 前端组件 | COMPONENTS.md | `docs/03-frontend/COMPONENTS.md` |
| 前端编码 | CODING-RULES.md | `docs/03-frontend/CODING-RULES.md` |
| 页面搭建 | PAGE-BUILDING.md | `docs/03-frontend/PAGE-BUILDING.md` |
| 跨平台策略 | PLATFORM-STRATEGY.md | `docs/03-frontend/PLATFORM-STRATEGY.md` |
| Story 规范 | STORY-RULES.md | `docs/03-frontend/STORY-RULES.md` |
| API 设计 | API-DESIGN.md | `docs/04-backend/API-DESIGN.md` |
| 数据建模 | DATA-MODEL.md | `docs/04-backend/DATA-MODEL.md` |
| 服务搭建 | SERVICE-STRUCTURE.md | `docs/04-backend/SERVICE-STRUCTURE.md` |
| 后端编码 | CODING-RULES.md | `docs/04-backend/CODING-RULES.md` |
| Logic 搭建 | LOGIC-BUILDING.md | `docs/04-backend/LOGIC-BUILDING.md` |
| 类型共享 | TYPE-SHARING.md | `docs/04-backend/TYPE-SHARING.md` |
| 变更流程 | CHANGE-WORKFLOW.md | `docs/05-workflow/CHANGE-WORKFLOW.md` |
| Review 流程 | REVIEW-WORKFLOW.md | `docs/05-workflow/REVIEW-WORKFLOW.md` |
| 回归规范 | REGRESSION-WORKFLOW.md | `docs/05-workflow/REGRESSION-WORKFLOW.md` |
| 布局原型 | design.pen | `changes/<change-id>/design.pen` |
| 版本与决策 | CHANGELOG.md, DECISIONS.md | `docs/07-decisions/`
