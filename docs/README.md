# docs — 全栈方法论文档

本目录包含独立开发者全栈方法论。这些文档定义"怎么做"的规则，`spec/` 目录定义"是什么"的项目数据。两者互补。

## 目录导航

| 想看什么 | 去这里 |
|---------|--------|
| 产品定位方法 | `01-product/PRODUCT.md` |
| 页面目标与非目标 | `01-product/PAGES.md` |
| 验收标准 | `01-product/ACCEPTANCE.md` |
| 设计系统方法 | `02-design/DESIGN-SYSTEM.md` |
| Token 三层体系 | `02-design/TOKENS.md` |
| UI 可检查规则 | `02-design/UI-RULES.md` |
| 前端组件规范 | `03-frontend/COMPONENTS.md` |
| 前端编码规则 | `03-frontend/CODING-RULES.md` |
| 页面搭建流程 | `03-frontend/PAGE-BUILDING.md` |
| Story 规范 | `03-frontend/STORY-RULES.md` |
| 跨平台策略 | `03-frontend/PLATFORM-STRATEGY.md` |
| API 设计规范 | `04-backend/API-DESIGN.md` |
| 数据建模规范 | `04-backend/DATA-MODEL.md` |
| go-zero 服务搭建 | `04-backend/SERVICE-STRUCTURE.md` |
| 后端编码规则 | `04-backend/CODING-RULES.md` |
| Logic 层搭建 | `04-backend/LOGIC-BUILDING.md` |
| 前后端类型共享 | `04-backend/TYPE-SHARING.md` |
| 变更工作流 | `05-workflow/CHANGE-WORKFLOW.md` |
| Review 流程 | `05-workflow/REVIEW-WORKFLOW.md` |
| 回归规范 | `05-workflow/REGRESSION-WORKFLOW.md` |
| 发布说明规则 | `05-workflow/RELEASE-NOTES-RULES.md` |
| 版本判定模型 | `00-principles/versioning-model.md` |
| 全栈方法总纲 | `00-principles/product-ui-frontend-method.md` |
| 模板集合 | `06-templates/` |
| 决策记录 | `07-decisions/` |

## 与 spec/ 的关系

```
spec/   → 项目数据（tokens.json, pages.yml, components.yml）— AI 和脚本消费
docs/   → 方法论规则（本文档）— 人和 AI 理解"为什么"和"怎么做"
```

两者不应重复定义同一事实。规则在 docs/，数据在 spec/。
