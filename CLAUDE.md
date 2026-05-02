# CLAUDE.md — AI 操作上下文

## 产品
- 一句话定义：待填充（见 `openspec/specs/product/spec.md`）
- 非目标（永不做）：见 `spec/pages.yml` 中每个页面的 `non_goals` 字段
- 当前版本范围：见 `openspec/specs/product/spec.md`

## 技术栈
- 前端：Taro 4.x（React 18 + Vite），当前 weapp → 未来 RN
- 后端：go-zero（.api DSL + goctl 代码生成）
- 数据库：MySQL（DDL 驱动 + goctl model 生成）
- 类型共享：.api 文件为前后端类型的单一事实源
- 类型生成：`make types-gen`（`scripts/generate-types.js` 解析 .api → TS）
- 状态管理：React Context + 页面级 hooks（不引入额外库）
- 变更管理：OpenSpec（`/opsx:propose` → `/opsx:apply` → `/opsx:archive`）
- 设计 Token：`spec/tokens.json`（三层：primitive → semantic → component）
- Token 运行时：`frontend/src/tokens/index.ts`（展开 $ref 引用，组件消费入口）

## 7 条硬约束（pre-commit hook 阻断违规）

1. **零硬编码视觉值** — 颜色/间距/字号/圆角/阴影必须来自 token 体系
2. **零 HTML 元素** — 只用 `@tarojs/components`（View, Text, Image, Button, Input）
3. **零 CSS/SCSS import** — 所有样式通过 `import { tokens } from '@/tokens'` + inline style prop 表达
4. **零裸调平台 API** — `wx.*` 等平台 API 必须通过 `src/platforms/` 适配器调用
5. **零重复组件** — 创建新组件前必须查 `spec/components.yml`，遵循两击法则
6. **零内联类型** — 前端 API 类型全部从 `@/types/api`（由 .api 生成）
7. **页面只装配不发明** — 页面用 Section + Component 组合，不在页面内创造新视觉模式

## 每次改动前必须读

### 项目数据（spec/）
- `spec/tokens.json` — 可用的设计值
- `spec/components.yml` — 已有组件清单（检查是否能复用/扩展）
- `spec/pages.yml` — 目标页面（如果改页面）
- `backend/apis/*.api` — API 契约（如果涉及后端）

### 方法论规则（docs/）
- `docs/02-design/UI-RULES.md` — UI 可检查规则（排版/布局/颜色/按钮/交互状态）
- `docs/02-design/TOKENS.md` — Token 三层体系和命名规范
- `docs/03-frontend/CODING-RULES.md` — 前端编码约束和自检清单
- `docs/03-frontend/COMPONENTS.md` — 组件分层、Props 收敛、两击法则
- `docs/03-frontend/PAGE-BUILDING.md` — 页面开发固定顺序（6 步）
- `docs/04-backend/API-DESIGN.md` — .api 文件结构、路由命名、错误码（如果涉及后端）
- `docs/04-backend/CODING-RULES.md` — Handler/Logic/Model 三层铁律（如果涉及后端）
- `docs/05-workflow/CHANGE-WORKFLOW.md` — 变更流程和分诊（全栈/前端/后端/Fast-Track）

## 每次改动后必须跑
```bash
./scripts/lint.sh  # 全绿才能 commit
```

## 工作流
```
小改动（≤1 文件，无 token/API/组件变化）：
  直接改 → scripts/lint.sh → git commit

标准改动（新页面/组件，1-3 文件）：
  /opsx:propose "需求描述" → 审核 proposal → /opsx:apply → lint → commit

重大改动（API 变更/token 重命名/多页面）：
  /opsx:propose "需求描述" → 审核全部 artifacts → /opsx:apply → lint → commit → /opsx:archive
```
