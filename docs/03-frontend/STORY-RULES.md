# STORY-RULES.md — Story 规范与回归基线

> 通用规则。不绑定任何具体项目。

## Story 的角色（不只是展示）

Story 承担三重角色：

| 角色 | 含义 |
|------|------|
| **组件规格** | Story 定义了一个组件在给定状态下应该长什么样、怎么交互，是规格的视觉表达 |
| **回归基线** | Story 截图是视觉回归的不可变快照。非预期变化在 CI/PR 阶段被检出 |
| **实现边界** | Story 覆盖多少状态，组件就完成多少状态。Story 未覆盖的状态 = 组件未完成 |

---

## 最小 Story 覆盖标准

### 必须覆盖（缺少则组件不可 merge）

- **Default**：组件的正常、有效、常规状态的完整渲染
- **Disabled**：如果组件有 disabled 态，必须覆盖
- **Loading**：如果组件有异步行为（等待数据、操作进行中），必须覆盖 loading 态
- **Error**：如果组件可能因为用户操作或网络产生错误，必须覆盖错误态
- **Empty / No Data**：如果组件渲染数据且数据可能为空，必须覆盖空态

### 应该覆盖（缺少则建议加，但不能替代 above 必须态）

- **Hover**：任何可点击元素应有 hover 态的 story
- **Focus**：任何可获得焦点的元素应有 focus 态的 story
- **Long Content / Overflow**：可能接收超长文本的组件
- **Mobile 视图**：在有不同布局的断点上

### 可选覆盖

- **不同屏幕尺寸的极端情况**
- **不同语言 / 地域的溢出情况**
- **并发交互场景**

---

## Story 与回归基线的关系

### 基线是什么

回归基线是 Story 中存储的组件当前视觉状态。当以下条件成立时，Story 的视觉输出被记录为基准：

1. 组件代码生成 Story 的视觉渲染
2. 人工确认视觉正确（至少一次）
3. 该 Story 的渲染结果被保存为基线

### 什么时候必须更新回归基线

| 情况 | 处理方式 |
|------|----------|
| 改 token 值，影响组件视觉 | 更新受影响 Story 的基线（只更新视觉变化的 Story） |
| 改组件 variant 的表现 | 更新该 variant 所有状态的基线 |
| 新增 variant | 创建新基线，不修改已有基线 |
| 改布局（不改变组件视觉） | 仅更新使用该布局的页面 Story/基线 |
| bug fix | 更新修正后的基线 |
| 重构（视觉效果不变） | 可接受旧基线（视觉 diff 应为空） |

### 什么时候不允许自动接受 diff

以下情况出现 visual diff 时，不允许自动接受，必须人工确认：

- [ ] Token major 变更导致大面积颜色变化
- [ ] 主按钮样式变化
- [ ] 文本层级或 font size 分布变化
- [ ] 布局或栅格变化
- [ ] 涉及 2 个以上页面的组件视觉变化
- [ ] Story 的截图 diff 比例 > 5%（大面积颜色变化）

---

## Story 缺失 = 组件未完成的强约束

### 实现约束

- Story 未覆盖的状态，组件代码可以写，但**该状态的代码被视为未测试**
- 代码 review 中如果发现组件有某状态但无对应 Story，必须拒绝 merge
- 倒过来也成立：Story 中定义的 variant，组件代码必须实现，否则 Story 是空的

### 约束的工程含义

```
✅ 组件完成 = 代码存在 + Story 覆盖所有必须态 + Story 视觉基线已确认

❌ 代码存在 =/= 组件完成
   代码存在 + Story 只覆盖 Default =/= 组件完成
   代码存在 + Story 覆盖但基线未确认 =/= 组件完成
```

---

## 页面级 Story

每个页面必须有至少一个 page-level story 覆盖：

- **Default（Loaded）**：页面在正确数据下的完整渲染
- **Empty（首次使用）**：无数据时的空态

页面 story 不追求每个状态都必须有独立的 story 文件（因为页面状态通常由组件持有），但页面中每个组件的关键状态都要在该组件的 story 中独立覆盖。

---

## Story 编写规则

### 命名规范

```
<组件名>/<Variant>/<State>

正确：
  Button/Primary/Default
  Button/Primary/Hover
  Button/Primary/Loading
  Button/Danger/Disabled
  TaskCard/Compact/Default
  TaskCard/Compact/WithLongTitle

错误：
  BPDef      （不含组件信息，当 Story 多了看不出是谁）
  Button1     （用数字区分 variant 不允许）
  ButtonRed   （用视觉描述区分 variant 不允许）
```

### Story 内容要求

每个 Story 必须包含：

1. 组件渲染（核心）
2. 交互参数（onClick 等 handler，如果组件有交互）
3. 数据参数（如果组件接收数据）
4. 视觉参数（theme 等 token 注入）

不允许的做法：

- 在 story 中用 `overflow: hidden` 隐藏溢出问题
- 在 story 中用 maxHeight / minHeight 硬编码尺寸（应真实渲染）
- 在 story 中提供不是真实用例的数据

---

## Story 与组件同步的检查清单

每次改组件后：

- [ ] 新增的状态/变体有对应 story
- [ ] 修改的视觉表现已更新所有受影响 story 的基线
- [ ] 删除的故事/变体已从代码中移除
- [ ] 所有 story 视觉 diff 在预期范围内
- [ ] 文档（COMPONENTS.md）中的组件 spec 与 story 保持一致

**不通过的 item 数 > 0 的组件不能声称"已完成"。**

---

## API Mocking 策略

Story 中如果组件依赖 API 数据，必须 mock API 响应。推荐使用 `msw`（Mock Service Worker）或 Storybook 的 `parameters.mockData`：

```typescript
// Button.stories.tsx — 不需要 mock（纯 UI 组件）
export const Primary = () => <Button variant="primary">提交</Button>

// UserProfile.stories.tsx — 需要 mock API 数据
export const Default = () => {
  // 组件内 useUser() 返回 mock 数据
  return <UserProfile userId={1} />
}
Default.parameters = {
  mockData: {
    '/api/v1/user/1': { code: 0, data: { id: 1, username: 'test' } },
  },
}

export const Loading = () => {
  return <UserProfile userId={1} />
}
Loading.parameters = {
  mockData: {
    '/api/v1/user/1': null,  // 延迟返回，模拟 loading
  },
}

export const Error = () => {
  return <UserProfile userId={1} />
}
Error.parameters = {
  mockData: {
    '/api/v1/user/1': { code: 50001, message: 'Internal error' },
  },
}
```

规则：
1. Story 中不允许真实的网络请求
2. 数据相关的 Story 必须覆盖 loading / error / empty 三种 API 状态
3. Mock 数据使用真实用例（不是 "test" / "123" 这种占位符）

---

## 跨平台 Story

关键组件需同时在 weapp 和 RN 两个平台验证：

- [ ] 使用 `@tarojs/components` 的组件需在 weapp Story 中验证
- [ ] 未来 RN 阶段：同一 Story 在 RN 环境下渲染验证
- [ ] Story 不依赖 CSS 文件（inline style + token 验证）
