# 新项目启动检查清单

> 使用方法：当你有一个新 idea，准备用这套系统推进时，先逐项打勾。任何一项未完成前不开始写代码。

---

## 第 0 步：工具链就绪

四个互补系统，一次性安装配置：

- [ ] **这套方案（spec-ui-frontend-kit）** — 复制 `docs/` 骨架到新项目，替换项目实例文件
- [ ] **openspec** — `npm install -g @fission-ai/openspec@latest`，确认 `/opsx:propose` 可用
- [ ] **openspec 模板替换** — 将 openspec 默认模板替换为本项目 `docs/06-templates/` 的内容
- [ ] **superpowers** — 从 Claude Code 插件市场安装（作者 obra），确认 `systematic-debugging`、`test-driven-development`、`verification-before-completion` 三个 skill 可用
- [ ] **gstack** — `git clone https://github.com/garrytan/gstack ~/.claude/skills/gstack/`，确认 `/g:review`、`/g:ship`、`/g:deploy` 可用
- [ ] **Pencil MCP** — 确认 `mcp__pencil__*` 工具可用（布局原型）

---

## 第 1 步：产品定位

- [ ] 走过 `docs/01-product/PRODUCT.md` 的 5 步推理链
- [ ] 填写 `docs/01-product/PRODUCT.md` 模板（或创建 `PRODUCT-<项目名>.md`）
- [ ] 一句话能被外行在 10 秒内理解
- [ ] 非目标有约束力（不是"暂不实现"，而是"在可预见的未来也不会做"）

## 第 2 步：页面推导

- [ ] 画出核心任务链（≥ 3 步且 ≤ 5 步）
- [ ] 从任务链推导出页面清单
- [ ] 为每个页面写 page spec（页面目标 + 状态 + 组件清单）
- [ ] 验证：页面目标不重叠、主 CTA 唯一

## 第 3 步：Token 体系

- [ ] 确定视觉方向关键词（3-5 个形容词）
- [ ] 确定色彩方向（推荐一个品牌色 + 灰度 9 级）
- [ ] 建立 primitive token
- [ ] 建立 semantic token（覆盖此次 MVP 需要的语义）
- [ ] 检查：没有"好看蓝""高级灰"类动词，命名使用语义角色

## 第 4 步：Pencil 布局原型（增强链路）

- [ ] 为核心页面画 Pencil 布局原型（每个页面 Default + Empty 两帧起）
- [ ] 使用已定义的 token 值（颜色、间距、圆角）
- [ ] 确认信息层级正确、主 CTA 位置突出
- [ ] 确认所有状态帧都有设计方案
- [ ] 调到满意，保存为 `designs/<项目名>.pen`

## 第 5 步：组件候选

- [ ] 列出 Primitive 组件清单（如 Button、Card、Input）
- [ ] 列出 Composite 组件清单（如 SearchBar、StatCard）
- [ ] 列出 Section 组件清单（如 HeroSection、FeatureGrid）
- [ ] 填写每个组件的 Props / Variants / States
- [ ] 检查：没有功能重叠的近似重复组件

## 第 6 步：首轮 Change Roadmap

- [ ] MVP 拆成 3-5 个 sequentially-dependent change
- [ ] 每个 change 有明确的名称、目标、影响范围
- [ ] 验证：每个 change 独立交付一个价值增量

## 第 7 步：仓库就绪

- [ ] `CLAUDE.md` 已确认（工作约定）
- [ ] `docs/` 下所有通用规则文件存在且已阅读
- [ ] 项目实例文件已配好（标注本项目名称）
- [ ] `docs/07-decisions/DECISIONS.md` 已备好
- [ ] `changes/` 目录已备好

---

## 完成示例

完整的新项目启动示例见 `examples/pomodoro/`，包含：产品定位、页面清单、Token 体系、组件清单。
