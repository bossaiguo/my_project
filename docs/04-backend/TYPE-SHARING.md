# TYPE-SHARING.md — 前后端类型共享机制

> 通用规则。不绑定任何具体项目。

## 核心原则

**.api 文件是前后端类型的单一事实源。** 后端通过 goctl 生成 Go 类型，前端通过脚本生成 TypeScript 类型。双方的类型定义都从同一个 `.api` 文件派生，不靠人工同步。

---

## 类型生成链路

```
backend/api/user.api                      ← 你手动编辑（单一事实源）
       │
       ├── goctl api go ────────────────→ backend/api/internal/types/types.go
       │                                  （Go 类型，后端消费）
       │
       └── node shared/scripts/generate-types.js ──→ frontend/src/types/api.ts
                                                      （TS 类型，前端消费）
```

### 为什么不用 OpenAPI

go-zero 支持导出 OpenAPI spec，再用 openapi-typescript 生成 TS 类型。但这条链路：

1. 引入更多工具依赖（go-zero-openapi 插件 + openapi-typescript）
2. 每次 .api 变更要走 3 步（.api → openapi.json → api.ts），每步都可能出错
3. 生成的 TS 类型通常很臃肿（大量的 additionalProperties、嵌套 wrapper）

**直接从 .api 文件解析生成 TS 类型**更简洁，因为 go-zero 的 .api DSL 语法有限且稳定，一个不到 200 行的 JS 脚本就能覆盖全部语法。

---

## generate-types.js 的工作方式

### 输入

`backend/api/*.api`（所有 .api 文件）

### 输出

`frontend/src/types/api.ts`（单文件，包含所有类型）

### 解析规则

脚本逐行解析 .api 文件的 `type` 块，将 go-zero 类型定义翻译为 TypeScript interface：

```
// .api 中输入:
type UserInfo {
    Id       int64  `json:"id"`
    Username string `json:"username"`
    Email    string `json:"email,optional"`
    Status   int    `json:"status"`
    Profile  Profile `json:"profile"`
}

// 生成 TypeScript:
export interface UserInfo {
  id: number
  username: string
  email?: string
  status: number
  profile: Profile
}
```

### 类型映射表

| go-zero 类型 | TypeScript 类型 | 说明 |
|-------------|----------------|------|
| `string` | `string` | |
| `int` | `number` | |
| `int64` | `number` | JS number 可安全表示 ±2^53 |
| `float64` | `number` | |
| `bool` | `boolean` | |
| `[]Type` | `Type[]` | 数组 |
| `*Type` | `Type \| null` | 指针 = 可选 |
| `map[string]Type` | `Record<string, Type>` | map |
| `json:"...,optional"` | `field?: Type` | optional tag |
| `json:"...,default=X"` | `field?: Type` | 有默认值 = 可选 |

### 特殊处理

**分页 Response 生成泛型：**

```api
// .api
type ListUsersData {
    Total int64      `json:"total"`
    Items []UserInfo `json:"items"`
}

// → TS
export interface ListUsersData {
  total: number
  items: UserInfo[]
}
```

**BaseResp 提取为通用类型：**

```api
// .api（每个服务都定义一次）
type BaseResp {
    Code    int    `json:"code"`
    Message string `json:"message"`
}

// → TS（只生成一次，其他引用它）
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}
```

---

## 前端消费示例

```typescript
// frontend/src/utils/request.ts
import Taro from '@tarojs/taro'
import type { ApiResponse } from '@/types/api'

const API_BASE = 'http://localhost:8888/api/v1'

export async function request<T>(
  url: string,
  options?: { method?: string; data?: unknown }
): Promise<ApiResponse<T>> {
  const res = await Taro.request({
    url: `${API_BASE}${url}`,
    method: options?.method || 'GET',
    data: options?.data,
    header: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
    },
  })
  return res.data as ApiResponse<T>
}
```

```typescript
// frontend/src/pages/user/user.service.ts
import { request } from '@/utils/request'
import type { GetUserResp, ListUsersResp } from '@/types/api'

export async function getUser(id: number) {
  return request<GetUserResp['data']>(`/user/${id}`)
}

export async function listUsers(page: number) {
  return request<ListUsersResp['data']>(`/users?page=${page}`)
}
```

---

## CI 校验

### 检查脚本

```bash
# 在 CI / git hook 中运行
node shared/scripts/generate-types.js
git diff --exit-code frontend/src/types/api.ts

# 如果 exit code != 0 → CI 失败 → 类型不同步
```

### 什么时候运行

- 每次 PR 修改 `.api` 文件后自动运行
- 每次本地修改 `.api` 后手动运行 `make types:gen`
- 禁止手动编辑 `frontend/src/types/api.ts`（它的来源是 .api，不是人工操作）

---

## 类型变更的 Change 流程

当 Change 涉及 API 类型变更时：

```
1. 修改 backend/api/*.api
2. 运行 goctl api go 重新生成 Go 类型
3. 运行 make types:gen 重新生成 TS 类型
4. 检查前后端类型是否编译通过
5. 将 .api 变更 + 两份生成的类型文件 + 实现代码一起提交
```

所有生成的类型文件（`types.go` + `api.ts`）必须检入版本控制，否则 CI 无法做对比检查。

---

## 限制与边界

### 不支持的情况

1. **泛型** — go-zero .api 不支持泛型，TS 侧也不会有
2. **Union 类型** — .api 没有 `string | number` 的概念，status 等字段在 TS 侧生成 `number`，前端需要自己维护常量映射
3. **复杂的嵌套条件** — .api 的 optional 只到字段级别，不能表达"如果 A 字段为 X 则 B 字段必填"

这些限制可以接受，因为 API 契约本身不应该有过于复杂的类型逻辑。

### 扩展方式

如果某个 Response 类型在生成后需要在 TS 侧补充（如 status 枚举），在**独立的文件**中扩展：

```typescript
// frontend/src/types/api-ext.ts（手动维护，不自动生成）
import type { UserInfo } from './api'

export const UserStatus = {
  Active: 1,
  Disabled: 0,
} as const

export type UserStatusValue = (typeof UserStatus)[keyof typeof UserStatus]

// 扩展 UserInfo
export type UserInfoExt = UserInfo & {
  statusLabel: string  // 由前端计算
}
```

---

## 检查清单

```
[ ] 所有 .api 文件在 backend/api/ 下
[ ] 每次 .api 变更后运行了 make types:gen
[ ] 生成的 api.ts 已检入版本控制
[ ] 没有手动修改 api.ts（检查 git diff 确认变更全部来自脚本）
[ ] CI / git hook 配置了类型同步检查
[ ] 前端的 API 调用都使用生成的 TS 类型
```
