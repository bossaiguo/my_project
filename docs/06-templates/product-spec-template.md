# Product Specification Template

此模板用于编写 `openspec/specs/product/spec.md`。定义产品的核心定位、目标用户和成功标准。

## Purpose
定义产品的核心定位、目标用户和成功标准。此 spec 是产品决策的最高参照系。

## Requirements

### Requirement: 产品定位明确
产品 SHALL 有一句话定义，清晰表达它是什么、为谁服务、解决什么核心问题。

#### Scenario: 新成员理解产品
- GIVEN 一个不熟悉项目的人
- WHEN 阅读产品一句话定义
- THEN 能在 30 秒内理解产品做什么

### Requirement: 非目标约束
产品 SHALL 明确定义"不做什么"，每项非目标必须有理由。

#### Scenario: 需求超出范围
- GIVEN 一个请求的功能在非目标列表中
- WHEN 开发者在 OpenSpec proposal 阶段对照非目标
- THEN 该需求被标记为"重新评估"或被拒绝

### Requirement: 成功标准可验证
产品 SHALL 有 3-5 条可观察或可测量的成功标准。

#### Scenario: 版本回顾
- GIVEN 一个版本已上线
- WHEN 对照成功标准逐条检查
- THEN 每条标准可以明确判断"达成"或"未达成"

### Requirement: 版本边界明确
产品 SHALL 定义当前版本的包含和不包含范围。
