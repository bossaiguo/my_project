# 全栈开发者最佳实践

一套为**独立开发者**设计的全栈项目工作流。核心理念：**让工具替你记住规则，让 AI 在你写的每行代码里自动遵守约束。**

---

## 解决什么问题？

独立开发者的典型困境：一个人负责产品、设计、前端、后端，迭代 5 轮后——

- 页面 A 最初"只做计时"，现在混入了统计、分享、打卡，目标模糊
- 组件库里同时存在 `StatCard`、`StatsCard`、`StatisticsPanel`，props 互不兼容
- 设计师给的主色是 `#3B82F6`，代码里有 12 种不同的蓝色
- 改了后端 API 字段，忘更前端类型，上线才炸

这套方法论的目标：**用工具防止这些事发生，而不是靠你的记忆力和自律。**

---

## 核心设计

```
你描述需求 → OpenSpec 生成变更计划
           → AI 写代码（自动读 token / 组件 / 页面约束）
           → pre-commit hook 扫描违规 → 不通过就阻断提交
```

三句话讲完整个体系：

1. **OpenSpec 管"做什么"** — 产品规格（Requirement + Scenario）、变更流程（propose → apply → archive）、spec delta 追踪需求变化
2. **spec/ 管"边界在哪"** — tokens.json（所有视觉值的唯一定义）、pages.yml（每个页面的 purpose + non_goals）、components.yml（组件注册表）
3. **scripts/ 管"不许越界"** — pre-commit hook 扫描硬编码色值、CSS import、HTML 元素，违规直接阻断提交

---

## 5 分钟上手

### 前置条件

```bash
node >= 18    # Taro 前端
go >= 1.21    # go-zero 后端
mysql >= 8.0  # 数据库
npm install -g @fission-ai/openspec@latest  # 变更管理 CLI
```

### 第一步：初始化项目

```bash
git clone <this-repo> my-app && cd my-app
npm install        # 安装前端依赖
openspec init      # 初始化 OpenSpec（已完成，确认即可）
```

### 第二步：定义你的产品

打开 `openspec/specs/product/spec.md`，把占位内容替换为你的产品定义：

```markdown
## Purpose
一个番茄钟应用，帮助需要深度工作的人在 25 分钟内保持专注。

## Requirements
### Requirement: 产品定位明确
产品 SHALL 允许用户启动一个 25 分钟的专注倒计时。
```

### 第三步：启动第一次变更

在 Claude Code 中输入：

```
/opsx:propose 创建首页，包含开始专注按钮和今日统计卡片
```

OpenSpec 会自动生成 proposal、design、tasks，你审核后输入：

```
/opsx:apply
```

AI 会按顺序实现：先检查 token、再复用已有组件、再装配页面。

### 第四步：提交前自动检查

```bash
./scripts/lint.sh   # 全绿才能放心
git commit -m "feat: 首页"   # pre-commit hook 自动跑检查，违规会阻断
```

---

## 项目结构一览

```
my-project/
│
├── CLAUDE.md                    # ← AI 启动时加载。你的项目规则就写在这里
│
├── spec/                        # ← "边界在哪" — 结构化约束定义
│   ├── tokens.json              #   所有视觉值的唯一定义（三层 token）
│   ├── pages.yml                #   每个页面的 purpose + non_goals + 依赖
│   └── components.yml           #   组件注册表（AI 创建新组件前必查）
│
├── openspec/                    # ← "做什么" — OpenSpec 变更管理
│   ├── config.yaml              #   项目上下文注入（AI 每次 propose 时生效）
│   ├── specs/                   #   产品规格（按 domain 编写 Requirement + Scenario）
│   └── changes/                 #   变更记录（propose → apply → archive）
│
├── scripts/                     # ← "不许越界" — pre-commit 自动化阻断
│   ├── lint.sh                  #   主入口（提交前跑，全绿才放行）
│   ├── check-tokens.sh          #   硬编码色值 / CSS import / HTML 元素 → 阻断
│   ├── check-types.sh           #   .api ↔ 前端类型不同步 → 阻断
│   ├── check-pages.sh           #   页面与 spec 不一致 → 告警
│   └── check-duplication.sh     #   近似重复组件 → 告警
│
├── docs/                        # ← "为什么这样做" — 方法论参考（按需查阅）
│   ├── 02-design/               #   Token 体系、UI 规则
│   ├── 03-frontend/             #   编码约束、组件分层、页面搭建
│   ├── 04-backend/              #   API 设计、三层铁律、数据建模
│   └── 05-workflow/             #   变更流程细节
│
├── frontend/                    # Taro 4.x（React 18 + Vite）
├── backend/                     # go-zero（.api DSL + goctl）
│   └── apis/                    #   .api 文件是前后端类型的单一事实源
└── shared/                      # 前后端共享脚本
```

---

## 日常工作流

### 日常开发（最常见）

```
/opsx:propose "需求" → 审核 proposal → /opsx:apply → ./scripts/lint.sh → git commit
```

### 只修一个 bug

```
直接改代码 → ./scripts/lint.sh → git commit
```

### 改了 API 契约

```
改 .api 文件 → make types-gen → 改前后端实现 → ./scripts/lint.sh → git commit
```

pre-commit hook 会自动校验 `api.ts` 是否与 `.api` 同步，不同步就阻断。

---

## 关键设计决策

**为什么 token 要放 `spec/tokens.json` 而不放 `docs/`？**
因为 docs 是给人读的参考书，tokens.json 是给**代码和 lint 脚本消费**的配置。前端 `import` 它，`check-tokens.sh` 以它为白名单扫描违规。改 token → lint 自动生效，不需要人重新读文档。

**为什么 pages.yml 里有 `non_goals`？**
防漂移。AI 每次改页面时自动读 pages.yml，发现你的需求在 non_goals 里，会提醒："这个页面不负责统计，要放独立页面还是更新页面目标？"不是禁止变化，是**让每次变化成为有意识的决策**。

**OpenSpec 管的和 spec/ 管的不冲突吗？**
不冲突。OpenSpec 管行为需求（"计时器应当能启动倒计时"），spec/ 管实现约束（"计时器页面用的组件是这些、色值来自 tokens.json"）。前者是产品层的 what，后者是编码层的 how。

---

## 常见问题

**Q: 我只做前端/后端，这套体系太重了？**
A: OpenSpec 的变更流程按需使用——改一个文案不需要 `/opsx:propose`，直接改完提交。lint.sh 也只检查你实际写的代码。体系的核心是"有工具替你守门"，不是"每步都要填表"。

**Q: 为什么禁止 CSS/SCSS？**
A: 因为 Taro 从 weapp 迁移到 React Native 时，CSS 文件无法编译。所有样式通过 token 变量 + inline style 表达，这是 weapp 和 RN 的唯一样式交集。如果你确定永远不迁 RN，可以在 `check-tokens.sh` 中移除 CSS import 检查。

**Q: 旧文档还有用吗？**
A: `docs/` 是方法论的详细参考（UI 规则、组件分层、API 设计规范），按需查阅即可。日常开发不需要读它们——`CLAUDE.md` 已经提取了所有硬约束，AI 会自动遵守。`docs-archive/` 中的 45 个旧文档已归档，仅供考古。
