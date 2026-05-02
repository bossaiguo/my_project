# 组件清单模板

> 使用方法：先读 `docs/03-frontend/COMPONENTS.md` 的判定逻辑。按分层列出所有候选组件，再为每个组件填写下方规格。

---

## 组件分层总览

### Primitive（基础组件）

| 组件 | 用途 | 来源（复用现有 / 自建） |

### Composite（复合组件）

| 组件 | 用途 | 来源 |

### Section（页面区块）

| Section | 用途 | 装配页面 |

---

## 组件详述

### <组件名>

- 层级：Primitive / Composite / Section
- 目的：
- 使用场景：
- Props：

| prop | 类型 | 可选 | 描述 |
|------|------|------|------|

- Variants：
- States：
- Tokens：
- A11y 要求：
- 禁止用法：

---

## 组件依赖关系

```
page-xxx
 └─ SectionXxx
      ├─ CompositeYyy
      │    └─ PrimitiveZzz × N
      └─ CompositeWww
```

## 实现优先级

**Phase 1 — 核心闭环：** （列表）

**Phase 2 — 增强：** （列表）

**Phase 3 — 辅助：** （列表）

